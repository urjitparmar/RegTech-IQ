import { formatDistanceToNowStrict } from "date-fns";
import { AlertTriangle } from "lucide-react";
import { JurisdictionTag } from "@/components/regulations/jurisdiction-tag";
import { Badge } from "@/components/ui/badge";
import type { Alert, RiskLevel } from "@/lib/types";

type AlertRowProps = {
  alert: Alert;
  jurisdiction: string;
};

const riskVariant = (risk: RiskLevel) =>
  risk === "HIGH" ? "danger" : risk === "MEDIUM" ? "warning" : "success";

export function AlertRow({ alert, jurisdiction }: AlertRowProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/5 bg-[#111827] p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-danger/15 p-2 text-danger">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={riskVariant(alert.severity)}>{alert.severity}</Badge>
            <JurisdictionTag jurisdiction={jurisdiction as any} />
          </div>
          <p className="font-semibold text-foreground">{alert.title}</p>
          <p className="text-sm text-muted">{alert.message}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted">
          {formatDistanceToNowStrict(new Date(alert.createdAt), { addSuffix: true })}
        </span>
      </div>
    </div>
  );
}
