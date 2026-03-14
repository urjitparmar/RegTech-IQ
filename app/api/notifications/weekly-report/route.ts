import { NextResponse } from "next/server";
import { format, getWeek } from "date-fns";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase";
import { alerts as mockAlerts, complianceTasks as mockTasks, regulations as mockRegulations } from "@/lib/mock-data";
import { sendWeeklyReport } from "@/lib/email";
import type { Alert, ComplianceTask, Regulation } from "@/lib/types";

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

async function generateSummary(regulations: Regulation[]) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return "Weekly summary is unavailable because the AI service is not configured.";
  }

  const prompt = `You are a regulatory intelligence analyst. Summarize this week's regulatory activity in 4-6 sentences. Mention key themes and why they matter for compliance leaders. Data: ${JSON.stringify(regulations.slice(0, 25))}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 400,
      temperature: 0.2,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    return "Weekly summary could not be generated.";
  }

  const data = await response.json();
  return data?.content?.[0]?.text || "Weekly summary could not be generated.";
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

  if (hasSupabaseServerEnv() && orgId) {
    const supabase = createSupabaseServerClient();
    const [regRes, alertRes, taskRes] = await Promise.all([
      supabase.from("regulations").select("*").eq("organization_id", orgId),
      supabase.from("alerts").select("*").eq("organization_id", orgId),
      supabase.from("compliance_tasks").select("*").eq("organization_id", orgId),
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
  }

  const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weeklyRegs = regulations.filter((reg) => new Date(reg.publishedDate).getTime() >= since);
  const riskOrder = { HIGH: 3, MEDIUM: 2, LOW: 1 } as const;
  const topRegs = [...weeklyRegs]
    .sort((a, b) => riskOrder[b.riskLevel] - riskOrder[a.riskLevel])
    .slice(0, 5)
    .map((reg) => ({ title: reg.title, riskLevel: reg.riskLevel, jurisdiction: reg.jurisdiction }));

  const summary = await generateSummary(weeklyRegs);
  const recipients = await listRecipients(orgId);
  if (!recipients.length) {
    return NextResponse.json({ error: "No recipients configured" }, { status: 400 });
  }

  await sendWeeklyReport(recipients, {
    weekLabel: String(getWeek(new Date())),
    summary,
    complianceScore: scoreFrom(alerts, tasks),
    topRegulations: topRegs,
  });

  return NextResponse.json({ success: true, recipients: recipients.length });
}

