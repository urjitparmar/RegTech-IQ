import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ComplianceTask, Regulation } from "@/lib/types";

type TaskCardProps = {
  task: ComplianceTask;
  regulation?: Regulation;
};

const priorityVariant = (priority: ComplianceTask["priority"]) =>
  priority === "HIGH" ? "danger" : priority === "MEDIUM" ? "warning" : "success";

export function TaskCard({ task, regulation }: TaskCardProps) {
  const dueDate = new Date(task.dueDate);
  const daysRemaining = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const dueClass =
    daysRemaining < 0
      ? "text-danger"
      : daysRemaining <= 7
        ? "text-warning"
        : "text-muted";

  const initials = task.assignedTo
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Card className="border-white/5 bg-[#111827]">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Badge variant={priorityVariant(task.priority)}>{task.priority}</Badge>
          <span className={`text-xs font-semibold ${dueClass}`}>
            Due {format(dueDate, "dd MMM")}
          </span>
        </div>
        <CardTitle className="text-lg text-foreground">{task.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">
          {regulation?.title ?? "Linked regulation"}
        </p>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-blue/20 text-xs font-semibold text-foreground">
            {initials}
          </div>
          <div>
            <p className="text-sm text-foreground">{task.assignedTo}</p>
            <p className={`text-xs ${dueClass}`}>
              {daysRemaining < 0
                ? `${Math.abs(daysRemaining)} days overdue`
                : `${daysRemaining} days remaining`}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
