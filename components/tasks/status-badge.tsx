import { Badge } from "@/components/ui/badge";
import type { ComplianceTaskStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: ComplianceTaskStatus }) {
  const variant =
    status === "DONE"
      ? "success"
      : status === "IN_PROGRESS"
        ? "info"
        : status === "OVERDUE"
          ? "danger"
          : "warning";

  return <Badge variant={variant}>{status.replace("_", " ")}</Badge>;
}
