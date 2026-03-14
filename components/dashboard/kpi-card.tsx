import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardKpi } from "@/lib/types";

export function KpiCard({ kpi }: { kpi: DashboardKpi }) {
  const isUp = kpi.trendDirection === "up";
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight;
  const trendClass = isUp ? "text-accent-green" : "text-danger";

  return (
    <Card className="border-white/5 bg-[#111827]">
      <CardHeader>
        <p className="text-sm text-muted">{kpi.label}</p>
        <CardTitle className="mt-2 text-4xl text-foreground">{kpi.value}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className={`flex items-center gap-2 text-sm ${trendClass}`}>
          <TrendIcon className="h-4 w-4" />
          <span>{kpi.trend}</span>
        </div>
        <p className="text-xs text-muted">{kpi.helper}</p>
      </CardContent>
    </Card>
  );
}
