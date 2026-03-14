import { NextResponse } from "next/server";
import { listReportsData } from "@/lib/server/backend";

export async function GET() {
  const data = await listReportsData();
  return NextResponse.json(data);
}
