import { NextResponse } from "next/server";
import { addDays, differenceInCalendarDays } from "date-fns";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase";
import { complianceTasks as mockTasks, regulations as mockRegulations } from "@/lib/mock-data";
import { sendTaskReminder } from "@/lib/email";
import type { ComplianceTask, Regulation } from "@/lib/types";

const DEFAULTS = {
  task_reminders_enabled: true,
  task_reminder_days: 2,
};

function requireSecret(request: Request) {
  const secret = process.env.NOTIFICATIONS_WEBHOOK_SECRET;
  if (!secret) return true;
  return request.headers.get("x-webhook-secret") === secret;
}

async function listRecipients(orgId: string | null) {
  const fallbackEmail = process.env.NOTIFICATIONS_TEST_EMAIL || process.env.DEMO_USER_EMAIL;
  if (!hasSupabaseServerEnv() || !orgId) {
    return fallbackEmail ? [fallbackEmail] : [];
  }

  const supabase = createSupabaseServerClient();
  const { data: members } = await supabase
    .from("organization_members")
    .select("user_id")
    .eq("organization_id", orgId);

  if (!members || members.length === 0) {
    return fallbackEmail ? [fallbackEmail] : [];
  }

  const emails: string[] = [];
  for (const member of members) {
    const userId = member.user_id;
    if (!userId) continue;
    const { data } = await supabase.auth.admin.getUserById(userId);
    if (data?.user?.email) emails.push(data.user.email);
  }

  return emails.length > 0 ? emails : fallbackEmail ? [fallbackEmail] : [];
}

export async function POST(request: Request) {
  if (!requireSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const orgId = body.organizationId || process.env.DEMO_ORGANIZATION_ID || null;

  let tasks: ComplianceTask[] = mockTasks;
  let regulations: Regulation[] = mockRegulations;
  let settings = DEFAULTS;

  if (hasSupabaseServerEnv() && orgId) {
    const supabase = createSupabaseServerClient();
    const [taskRes, regRes, settingsRes] = await Promise.all([
      supabase.from("compliance_tasks").select("*").eq("organization_id", orgId),
      supabase.from("regulations").select("*").eq("organization_id", orgId),
      (supabase.from("organization_notification_settings") as any).select("*").eq("organization_id", orgId).maybeSingle(),
    ]);

    if (taskRes.data) tasks = taskRes.data.map((row: any) => ({
      id: row.id,
      regulationId: row.regulation_id ?? "",
      title: row.title,
      description: row.description ?? "",
      assignedTo: row.assigned_to ?? "Unassigned",
      status: (row.status ?? "PENDING") as ComplianceTask["status"],
      dueDate: row.due_date ?? new Date().toISOString().slice(0, 10),
      priority: (row.priority ?? "MEDIUM") as ComplianceTask["priority"],
      createdAt: row.created_at ?? new Date().toISOString(),
    }));

    if (regRes.data) regulations = regRes.data.map((row: any) => ({
      id: row.id,
      title: row.title,
      summary: row.summary ?? "",
      jurisdiction: row.jurisdiction as Regulation["jurisdiction"],
      regulator: row.regulator as Regulation["regulator"],
      riskLevel: row.risk_level as Regulation["riskLevel"],
      category: (row.category ?? "Banking") as Regulation["category"],
      effectiveDate: row.effective_date ?? "",
      publishedDate: row.published_date,
      sourceUrl: row.source_url ?? "",
      isRead: row.is_read ?? false,
    }));

    if (settingsRes.data) {
      settings = {
        task_reminders_enabled: settingsRes.data.task_reminders_enabled ?? true,
        task_reminder_days: settingsRes.data.task_reminder_days ?? 2,
      };
    }
  }

  if (!settings.task_reminders_enabled) {
    return NextResponse.json({ skipped: true });
  }

  const targetDate = addDays(new Date(), settings.task_reminder_days);
  const dueSoon = tasks.filter((task) => {
    const daysRemaining = differenceInCalendarDays(new Date(task.dueDate), new Date());
    return daysRemaining === settings.task_reminder_days && task.status !== "DONE";
  });

  const recipients = await listRecipients(orgId);
  if (!recipients.length) {
    return NextResponse.json({ error: "No recipients configured" }, { status: 400 });
  }

  for (const task of dueSoon.slice(0, 50)) {
    const regulation = regulations.find((reg) => reg.id === task.regulationId);
    const daysRemaining = differenceInCalendarDays(new Date(task.dueDate), new Date());
    await sendTaskReminder(recipients, {
      title: task.title,
      description: task.description,
      regulationTitle: regulation?.title ?? "Regulation",
      regulationId: task.regulationId,
      dueDate: task.dueDate,
      daysRemaining,
    });
  }

  return NextResponse.json({ success: true, sent: dueSoon.length });
}


