import { NextResponse } from "next/server";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase";

const fallbackAuditLogs = [
  {
    id: "audit-001",
    organization_id: "demo-org",
    user_id: "user-001",
    action: "task_completed",
    entity_type: "task",
    entity_id: "task-001",
    metadata: { user_email: "alice.chen@regtechiq.demo", description: "Completed DORA vendor review task." },
    ip_address: "client",
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: "audit-002",
    organization_id: "demo-org",
    user_id: "user-002",
    action: "alert_dismissed",
    entity_type: "alert",
    entity_id: "alert-002",
    metadata: { user_email: "bob.kumar@regtechiq.demo", description: "Dismissed duplicate SEC alert." },
    ip_address: "client",
    created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "audit-003",
    organization_id: "demo-org",
    user_id: "user-003",
    action: "regulation_viewed",
    entity_type: "regulation",
    entity_id: "reg-sec-10c-1a",
    metadata: { user_email: "sarah.mills@regtechiq.demo", description: "Viewed securities lending regulation detail panel." },
    ip_address: "client",
    created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
];

export async function GET() {
  if (!hasSupabaseServerEnv()) {
    return NextResponse.json({ items: fallbackAuditLogs, source: "mock" });
  }

  try {
    const supabase = createSupabaseServerClient() as any;
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(250);

    if (error) {
      throw error;
    }

    return NextResponse.json({ items: data ?? [], source: "supabase" });
  } catch {
    return NextResponse.json({ items: fallbackAuditLogs, source: "mock" });
  }
}
