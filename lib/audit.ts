import { headers } from "next/headers";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase";

async function getCurrentActor() {
  const headerStore = headers();
  const userId = headerStore.get("x-user-id") ?? process.env.DEMO_USER_ID ?? null;
  const userEmail = headerStore.get("x-user-email") ?? process.env.DEMO_USER_EMAIL ?? "system@regtechiq.local";
  let organizationId = headerStore.get("x-organization-id") ?? process.env.DEMO_ORGANIZATION_ID ?? null;
  let role = headerStore.get("x-user-role") ?? process.env.DEMO_USER_ROLE ?? null;

  if (!organizationId && userId && hasSupabaseServerEnv()) {
    const supabase = createSupabaseServerClient() as any;
    const { data: membership } = await supabase
      .from("organization_members")
      .select("organization_id, role")
      .eq("user_id", userId)
      .maybeSingle();
    organizationId = membership?.organization_id ?? organizationId;
    role = membership?.role ?? role;
  }

  return {
    userId,
    userEmail,
    organizationId,
    role,
  };
}

export async function auditLog(
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown> = {},
) {
  if (!hasSupabaseServerEnv()) {
    return null;
  }

  const actor = await getCurrentActor();
  const headerStore = headers();
  const forwardedFor = headerStore.get("x-forwarded-for");
  const ipAddress = forwardedFor?.split(",")[0]?.trim() || headerStore.get("x-real-ip") || "client";

  const supabase = createSupabaseServerClient() as any;
  const { error } = await supabase.from("audit_logs").insert({
    organization_id: actor.organizationId,
    user_id: actor.userId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata: {
      ...metadata,
      user_email: actor.userEmail,
      user_role: actor.role,
    },
    ip_address: ipAddress,
  });

  if (error) {
    console.error("auditLog insert failed", error);
  }

  return { success: !error };
}
