"use client";

import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { Check, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Alert, Regulation } from "@/lib/types";

type AlertCardProps = {
  alert: Alert;
  regulation: Regulation | undefined;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onMarkRead: (id: string) => void;
  onCreateTask: (id: string) => void;
  onDismiss: (id: string) => void;
};

const severityVariant = (severity: Alert["severity"]) =>
  severity === "HIGH" ? "danger" : severity === "MEDIUM" ? "warning" : "success";

const severityBar = (severity: Alert["severity"]) =>
  severity === "HIGH"
    ? "bg-danger"
    : severity === "MEDIUM"
      ? "bg-warning"
      : "bg-accent-green";

export function AlertCard({
  alert,
  regulation,
  selected,
  onToggleSelect,
  onMarkRead,
  onCreateTask,
  onDismiss,
}: AlertCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-white/5 bg-[#111827] p-4 md:flex-row md:items-start md:justify-between",
        !alert.isRead && "bg-[#1a2235]",
      )}
    >
      <div className="flex flex-1 gap-4">
        <div className={cn("h-full w-1 rounded-full", severityBar(alert.severity))} />
        <div className="flex flex-1 gap-4">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect(alert.id)}
            className="mt-1 h-4 w-4 rounded border-white/20 bg-white/5"
            aria-label="Select alert"
          />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={severityVariant(alert.severity)}>{alert.severity}</Badge>
              <span className="text-xs uppercase tracking-[0.2em] text-muted">
                {regulation?.jurisdiction ?? "US"}
              </span>
              <span className="text-xs uppercase tracking-[0.2em] text-muted">
                {regulation?.regulator ?? "Regulator"}
              </span>
            </div>
            <p className="text-lg font-semibold text-foreground">{alert.title}</p>
            <p className="text-sm text-muted line-clamp-2">{alert.message}</p>
            <Link
              href="/regulations"
              className="text-sm font-semibold text-accent-blue"
            >
              {regulation?.title ?? "View regulation"}
            </Link>
            <p className="text-xs text-muted">
              {formatDistanceToNowStrict(new Date(alert.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 md:flex-col md:items-end">
        <button
          onClick={() => onMarkRead(alert.id)}
          className="rounded-xl border border-white/10 bg-white/5 p-2 text-muted transition hover:text-foreground"
          aria-label="Mark as read"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          onClick={() => onCreateTask(alert.id)}
          className="rounded-xl border border-white/10 bg-white/5 p-2 text-muted transition hover:text-foreground"
          aria-label="Create task"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          onClick={() => onDismiss(alert.id)}
          className="rounded-xl border border-white/10 bg-white/5 p-2 text-muted transition hover:text-foreground"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
