import { NextResponse } from "next/server";
import { listAlerts } from "@/lib/server/backend";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 50;
  const data = await listAlerts(limit);
  return NextResponse.json(data);
}
