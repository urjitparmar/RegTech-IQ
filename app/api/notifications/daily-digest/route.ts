import { NextResponse } from "next/server";
import { format } from "date-fns";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase";
import { alerts as mockAlerts, complianceTasks as mockTasks, regulations as mockRegulations } from "@/lib/mock-data";
import { sendDailyDigest } from "@/lib/email";
import type { Alert, ComplianceTask, Regulation } from "@/lib/types";

const DEFAULTS = {
  daily_digest_enabled: true,
  task_reminder_days: 2,
};

function requireSecret(request: Request) {
  const secret = process.env.NOTIFICATIONS_WEBHOOK_SECRET;
  if (!secret) return true;
  return request.headers.get("x-webhook-secret") === secret;
}

function scoreFrom(alerts: Alert[], tasks: ComplianceTask[]) {
  const unreadHighAlerts = alerts.filter((item) => !item.isRead && item.severity === "HIGH").length;
  const overdueTasks = tasks.filter((item) => item.status === "OVERDUE").length;
  const pendingTasks = tasks.filter((item) => item.status === "PENDING").length;
  const score = 100 - unreadHighAlerts * 4 - overdueTasks * 3 - pendingTasks;
  return Math.max(60, Math.min(97, score));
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

  let regulations: Regulation[] = mockRegulations;
  let alerts: Alert[] = mockAlerts;
  let tasks: ComplianceTask[] = mockTasks;
  let settings = DEFAULTS;

  if (hasSupabaseServerEnv() && orgId) {
    const supabase = createSupabaseServerClient();
    const [regRes, alertRes, taskRes, settingsRes] = await Promise.all([
      supabase.from("regulations").select("*").eq("organization_id", orgId),
      supabase.from("alerts").select("*").eq("organization_id", orgId),
      supabase.from("compliance_tasks").select("*").eq("organization_id", orgId),
      (supabase.from("organization_notification_settings") as any).select("*").eq("organization_id", orgId).maybeSingle(),
    ]);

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

    if (alertRes.data) alerts = alertRes.data.map((row: any) => ({
      id: row.id,
      regulationId: row.regulation_id ?? "",
      title: row.title,
      message: row.message ?? "",
      isRead: row.is_read ?? false,
      severity: (row.severity ?? "MEDIUM") as Alert["severity"],
      createdAt: row.created_at ?? new Date().toISOString(),
    }));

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

    if (settingsRes.data) {
      settings = {
        daily_digest_enabled: settingsRes.data.daily_digest_enabled ?? true,
        task_reminder_days: settingsRes.data.task_reminder_days ?? 2,
      };
    }
  }

  if (!settings.daily_digest_enabled) {
    return NextResponse.json({ skipped: true });
  }

  const since = Date.now() - 24 * 60 * 60 * 1000;
  const newRegs = regulations.filter((reg) => new Date(reg.publishedDate).getTime() >= since);
  const riskOrder = { HIGH: 3, MEDIUM: 2, LOW: 1 } as const;
  const topRegs = [...newRegs]
    .sort((a, b) => riskOrder[b.riskLevel] - riskOrder[a.riskLevel])
    .slice(0, 3)
    .map((reg) => ({ title: reg.title, riskLevel: reg.riskLevel, jurisdiction: reg.jurisdiction }));

  const highRiskUnread = alerts.filter((alert) => !alert.isRead && alert.severity === "HIGH");
  const dueThisWeek = tasks.filter((task) => {
    const dueAt = new Date(task.dueDate).getTime();
    const diffDays = (dueAt - Date.now()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 7;
  });
  const overdueCount = tasks.filter((task) => task.status === "OVERDUE").length;

  const currentScore = scoreFrom(alerts, tasks);
  const alertsYesterday = alerts.filter((alert) => new Date(alert.createdAt).getTime() < since);
  const tasksYesterday = tasks.filter((task) => new Date(task.createdAt).getTime() < since);
  const previousScore = scoreFrom(alertsYesterday, tasksYesterday);
  const delta = currentScore - previousScore;

  const recipients = await listRecipients(orgId);
  if (!recipients.length) {
    return NextResponse.json({ error: "No recipients configured" }, { status: 400 });
  }

  await sendDailyDigest(recipients, {
    dateLabel: format(new Date(), "PPPP"),
    newRegulationsCount: newRegs.length,
    topRegulations: topRegs,
    highRiskAlertsCount: highRiskUnread.length,
    tasksDueCount: dueThisWeek.length,
    overdueTasksCount: overdueCount,
    complianceTrend: delta === 0 ? "flat" : delta > 0 ? "up" : "down",
    complianceDelta: delta,
  });

  return NextResponse.json({ success: true, recipients: recipients.length });
}


