import { NextResponse } from "next/server";

export async function POST() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 400 });
  }

  const response = await fetch(`${supabaseUrl}/functions/v1/ingest-regulations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ source: "onboarding" }),
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Ingestion trigger failed" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
