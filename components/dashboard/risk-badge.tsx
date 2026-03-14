import { Badge } from "@/components/ui/badge";
import type { RiskLevel } from "@/lib/types";

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const variant =
    risk === "HIGH" ? "danger" : risk === "MEDIUM" ? "warning" : "success";

  return <Badge variant={variant}>{risk}</Badge>;
}
