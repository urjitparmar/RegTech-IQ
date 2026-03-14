import { NextResponse } from "next/server";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase";

const DEFAULT_SETTINGS = {
  dailyDigestEnabled: true,
  dailyDigestTime: "08:00",
  urgentAlertsEnabled: true,
  taskRemindersEnabled: true,
  taskReminderDays: 2,
  slackWebhookUrl: "",
  slackChannelScope: "HIGH",
  inAppEnabled: true,
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orgId = searchParams.get("organizationId") || process.env.DEMO_ORGANIZATION_ID || "";

  if (!hasSupabaseServerEnv() || !orgId) {
    return NextResponse.json(DEFAULT_SETTINGS);
  }

  const supabase = createSupabaseServerClient();
  const settingsTable = supabase.from("organization_notification_settings") as any;
  const { data } = await settingsTable
    .select("*")
    .eq("organization_id", orgId)
    .maybeSingle();

  if (!data) {
    return NextResponse.json(DEFAULT_SETTINGS);
  }

  return NextResponse.json({
    dailyDigestEnabled: data.daily_digest_enabled ?? true,
    dailyDigestTime: data.daily_digest_time ?? "08:00",
    urgentAlertsEnabled: data.urgent_alerts_enabled ?? true,
    taskRemindersEnabled: data.task_reminders_enabled ?? true,
    taskReminderDays: data.task_reminder_days ?? 2,
    slackWebhookUrl: data.slack_webhook_url ?? "",
    slackChannelScope: data.slack_channel_scope ?? "HIGH",
    inAppEnabled: data.in_app_enabled ?? true,
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const orgId = body.organizationId || process.env.DEMO_ORGANIZATION_ID || "";

  if (!hasSupabaseServerEnv() || !orgId) {
    return NextResponse.json({ saved: true, settings: { ...DEFAULT_SETTINGS, ...body } });
  }

  const supabase = createSupabaseServerClient();
  const settingsTable = supabase.from("organization_notification_settings") as any;
  const payload = {
    organization_id: orgId,
    daily_digest_enabled: body.dailyDigestEnabled ?? true,
    daily_digest_time: body.dailyDigestTime ?? "08:00",
    urgent_alerts_enabled: body.urgentAlertsEnabled ?? true,
    task_reminders_enabled: body.taskRemindersEnabled ?? true,
    task_reminder_days: body.taskReminderDays ?? 2,
    slack_webhook_url: body.slackWebhookUrl ?? "",
    slack_channel_scope: body.slackChannelScope ?? "HIGH",
    in_app_enabled: body.inAppEnabled ?? true,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await settingsTable
    .upsert(payload, { onConflict: "organization_id" })
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ saved: true, settings: data });
}
