import { NextResponse } from "next/server";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase";
import { complianceCosts as mockCosts, regulations as mockRegulations } from "@/lib/mock-data";
import type { ComplianceCost, ComplianceCostType, Regulation } from "@/lib/types";

function mapRegulation(row: any): Regulation {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary ?? "",
    jurisdiction: row.jurisdiction as Regulation["jurisdiction"],
    regulator: row.regulator as Regulation["regulator"],
    riskLevel: row.risk_level as Regulation["riskLevel"],
    category: (row.category ?? "Banking") as Regulation["category"],
    effectiveDate: row.effective_date ?? "",
    publishedDate: row.published_date,
    sourceUrl: row.source_url ?? "",
    isRead: row.is_read ?? false,
  };
}

function mapCost(row: any): ComplianceCost {
  return {
    id: row.id,
    regulationId: row.regulation_id ?? "",
    costType: (row.cost_type ?? "staff_time") as ComplianceCostType,
    amountUsd: Number(row.amount_usd ?? 0),
    hoursSpent: Number(row.hours_spent ?? 0),
    hourlyRate: Number(row.hourly_rate ?? 150),
    description: row.description ?? "",
    recordedAt: row.recorded_at ?? new Date().toISOString(),
  };
}

export async function GET() {
  if (!hasSupabaseServerEnv()) {
    return NextResponse.json({ costs: mockCosts, regulations: mockRegulations, source: "mock" });
  }

  const supabase = createSupabaseServerClient();
  const [costRes, regRes] = await Promise.all([
    (supabase.from("compliance_costs") as any).select("*").order("recorded_at", { ascending: false }),
    supabase.from("regulations").select("*"),
  ]);

  if (costRes.error || regRes.error) {
    return NextResponse.json({ costs: mockCosts, regulations: mockRegulations, source: "mock" });
  }

  return NextResponse.json({
    costs: ((costRes.data ?? []) as any[]).map(mapCost),
    regulations: ((regRes.data ?? []) as any[]).map(mapRegulation),
    source: "supabase",
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));

  if (!hasSupabaseServerEnv()) {
    const next: ComplianceCost = {
      id: `cost-${Date.now()}`,
      regulationId: body.regulationId,
      costType: body.costType,
      amountUsd: Number(body.amountUsd ?? 0),
      hoursSpent: Number(body.hoursSpent ?? 0),
      hourlyRate: Number(body.hourlyRate ?? 150),
      description: body.description ?? "",
      recordedAt: new Date().toISOString(),
    };
    return NextResponse.json(next);
  }

  const supabase = createSupabaseServerClient();
  const orgId = body.organizationId || process.env.DEMO_ORGANIZATION_ID || null;
  const costTable = supabase.from("compliance_costs") as any;
  const { data, error } = await costTable
    .insert({
      organization_id: orgId,
      regulation_id: body.regulationId,
      cost_type: body.costType,
      amount_usd: body.amountUsd,
      hours_spent: body.hoursSpent,
      hourly_rate: body.hourlyRate ?? 150,
      description: body.description,
    })
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(mapCost(data as any));
}
