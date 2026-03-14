import { NextResponse } from "next/server";
import { auditLog } from "@/lib/audit";
import { listRegulations } from "@/lib/server/backend";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = await listRegulations({
    search: searchParams.get("search") ?? undefined,
    jurisdiction: searchParams.get("jurisdiction") ?? undefined,
    riskLevel: searchParams.get("riskLevel") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    dateRange: searchParams.get("dateRange") ?? undefined,
    page: searchParams.get("page") ? Number(searchParams.get("page")) : undefined,
    pageSize: searchParams.get("pageSize") ? Number(searchParams.get("pageSize")) : undefined,
  });

  await auditLog("regulation_viewed", "regulation", "regulations-feed", {
    filters: Object.fromEntries(searchParams.entries()),
    result_count: data.total,
  });

  return NextResponse.json(data);
}
