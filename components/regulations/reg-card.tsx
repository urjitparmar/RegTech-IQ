import { format } from "date-fns";
import { RiskBadge } from "@/components/dashboard/risk-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Regulation } from "@/lib/types";

const jurisdictionNames: Record<string, string> = {
  US: "United States",
  UK: "United Kingdom",
  EU: "European Union",
  SG: "Singapore",
  AU: "Australia",
};

const jurisdictionFlags: Record<string, string> = {
  US: "🇺🇸",
  UK: "🇬🇧",
  EU: "🇪🇺",
  SG: "🇸🇬",
  AU: "🇦🇺",
};

export function RegCard({
  regulation,
  onViewDetails,
  onCreateTask,
}: {
  regulation: Regulation;
  onViewDetails: (regulation: Regulation) => void;
  onCreateTask: (regulation: Regulation) => void;
}) {
  const jurisdictionName = jurisdictionNames[regulation.jurisdiction] ?? regulation.jurisdiction;
  const jurisdictionFlag = jurisdictionFlags[regulation.jurisdiction] ?? "🏳️";

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
            <span className="text-base">{jurisdictionFlag}</span>
            <span>{jurisdictionName}</span>
          </div>
          <RiskBadge risk={regulation.riskLevel} />
        </div>
        <CardTitle className="mt-4 text-2xl text-foreground">
          {regulation.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-7 text-muted">{regulation.summary}</p>
        <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.2em] text-muted">
          <span>{regulation.regulator}</span>
          <span>{regulation.category}</span>
          <span>{format(new Date(regulation.effectiveDate), "dd MMM yyyy")}</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => onViewDetails(regulation)} variant="secondary">
            View Details
          </Button>
          <Button onClick={() => onCreateTask(regulation)} variant="ghost">
            Create Task
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
