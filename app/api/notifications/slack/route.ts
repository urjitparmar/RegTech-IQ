import { NextResponse } from "next/server";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase";
import { regulations as mockRegulations } from "@/lib/mock-data";
import type { Regulation } from "@/lib/types";

function requireSecret(request: Request) {
  const secret = process.env.NOTIFICATIONS_WEBHOOK_SECRET;
  if (!secret) return true;
  return request.headers.get("x-webhook-secret") === secret;
}

export async function POST(request: Request) {
  if (!requireSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const orgId = body.organizationId || process.env.DEMO_ORGANIZATION_ID || null;
  const regulationId = body.regulationId as string | undefined;
  const mode = body.mode as "test" | undefined;

  let regulation: Regulation | undefined;

  if (regulationId && hasSupabaseServerEnv()) {
    const supabase = createSupabaseServerClient();
    const { data } = await supabase
      .from("regulations")
      .select("*")
      .eq("id", regulationId)
      .maybeSingle();
    if (data) {
      regulation = {
        id: data.id,
        title: data.title,
        summary: data.summary ?? "",
        jurisdiction: data.jurisdiction as Regulation["jurisdiction"],
        regulator: data.regulator as Regulation["regulator"],
        riskLevel: data.risk_level as Regulation["riskLevel"],
        category: (data.category ?? "Banking") as Regulation["category"],
        effectiveDate: data.effective_date ?? "",
        publishedDate: data.published_date,
        sourceUrl: data.source_url ?? "",
        isRead: data.is_read ?? false,
      };
    }
  }

  if (!regulation && regulationId) {
    regulation = mockRegulations.find((item) => item.id === regulationId);
  }

  const supabase = hasSupabaseServerEnv() ? createSupabaseServerClient() : null;
  let webhookUrl = body.slackWebhookUrl || process.env.SLACK_WEBHOOK_URL || "";
  let channelScope = "HIGH";
  if (supabase && orgId) {
    const { data } = await supabase
      .from("organization_notification_settings")
      .select("slack_webhook_url, slack_channel_scope")
      .eq("organization_id", orgId)
      .maybeSingle();
    if (data?.slack_webhook_url) webhookUrl = data.slack_webhook_url;
    if (data?.slack_channel_scope) channelScope = data.slack_channel_scope;
  }

  if (!webhookUrl) {
    return NextResponse.json({ error: "Slack webhook not configured" }, { status: 400 });
  }

  const regulationPayload = regulation ?? {
    id: "test",
    title: "Slack Integration Test",
    summary: "This is a test message from RegTech IQ.",
    jurisdiction: "US" as const,
    regulator: "SEC" as const,
    riskLevel: "HIGH" as const,
    effectiveDate: "",
  };

  if (!mode && regulationPayload.riskLevel === "HIGH" && channelScope === "ALL") {
    // no-op, still send to same webhook
  }

  const payload = {
    blocks: [
      {
        type: "header",
        text: { type: "plain_text", text: "New HIGH Risk Regulation" },
      },
      {
        type: "section",
        fields: [
          { type: "mrkdwn", text: `*Regulation:*\n${regulationPayload.title}` },
          {
            type: "mrkdwn",
            text: `*Jurisdiction:*\n${regulationPayload.jurisdiction}  ${regulationPayload.regulator}`,
          },
          { type: "mrkdwn", text: `*Effective:*\n${regulationPayload.effectiveDate || "TBD"}` },
          { type: "mrkdwn", text: "*Risk:*\n\ud83d\udd34 HIGH" },
        ],
      },
      {
        type: "section",
        text: { type: "mrkdwn", text: `*Summary:*\n${regulationPayload.summary}` },
      },
      {
        type: "actions",
        elements: [
          {
            type: "button",
            text: { type: "plain_text", text: "View in RegTech IQ" },
            url: `${process.env.NEXT_PUBLIC_APP_URL}/regulations/${regulationPayload.id}`,
            style: "primary",
          },
        ],
      },
    ],
  };

  const response = await fetch(webhookUrl, {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Slack webhook failed" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

