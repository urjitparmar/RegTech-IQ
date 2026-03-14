import { NextResponse } from "next/server";
import { listAppShellCounts } from "@/lib/server/backend";

export async function GET() {
  const counts = await listAppShellCounts();
  return NextResponse.json(counts);
}
