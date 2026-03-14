import { NextResponse } from "next/server";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase";
import { regulations as mockRegulations } from "@/lib/mock-data";
import { sendUrgentAlert } from "@/lib/email";
import type { Regulation } from "@/lib/types";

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
  const regulationId = body.regulationId as string | undefined;

  let regulation: Regulation | undefined;

  if (hasSupabaseServerEnv() && regulationId) {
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

  if (!regulation) {
    return NextResponse.json({ error: "Regulation not found" }, { status: 404 });
  }

  if (regulation.riskLevel !== "HIGH") {
    return NextResponse.json({ skipped: true });
  }

  if (hasSupabaseServerEnv() && orgId) {
    const supabase = createSupabaseServerClient();
    const settingsTable = supabase.from("organization_notification_settings") as any;
    const { data: settings } = await settingsTable
      .select("urgent_alerts_enabled")
      .eq("organization_id", orgId)
      .maybeSingle();

    if (settings && settings.urgent_alerts_enabled === false) {
      return NextResponse.json({ skipped: true });
    }
  }

  const recipients = await listRecipients(orgId);
  if (!recipients.length) {
    return NextResponse.json({ error: "No recipients configured" }, { status: 400 });
  }

  await sendUrgentAlert(recipients, {
    title: regulation.title,
    summary: regulation.summary,
    jurisdiction: regulation.jurisdiction,
    regulator: regulation.regulator,
    effectiveDate: regulation.effectiveDate,
    regulationId: regulation.id,
  });

  return NextResponse.json({ success: true, recipients: recipients.length });
}
