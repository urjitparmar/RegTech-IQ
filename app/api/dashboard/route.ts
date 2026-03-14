import { NextResponse } from "next/server";
import { listDashboardData } from "@/lib/server/backend";

export async function GET() {
  const data = await listDashboardData();
  return NextResponse.json(data);
}
