"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchJson } from "@/lib/api";

type AuditEntry = {
  id: string;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: {
    user_email?: string;
    description?: string;
  };
  created_at: string;
};

type AuditResponse = {
  items: AuditEntry[];
  source: "mock" | "supabase";
};

const pageSize = 50;

function entityHref(entityType: string | null) {
  if (entityType === "regulation") return "/regulations";
  if (entityType === "task") return "/tasks";
  if (entityType === "alert") return "/alerts";
  if (entityType === "policy") return "/policies";
  return "/audit";
}

function initialsFromUser(value: string) {
  return value
    .split("@")[0]
    .split(/[._-]/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "NA";
}

export default function AuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [userFilter, setUserFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [entityFilter, setEntityFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const data = await fetchJson<AuditResponse>("/api/audit");
        setEntries(data.items);
      } catch {
        setEntries([]);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const userValue = entry.metadata?.user_email ?? "unknown@regtechiq.local";
      if (userFilter && !userValue.toLowerCase().includes(userFilter.toLowerCase())) {
        return false;
      }
      if (actionFilter !== "all" && entry.action !== actionFilter) {
        return false;
      }
      if (entityFilter !== "all" && entry.entity_type !== entityFilter) {
        return false;
      }
      if (dateFrom && new Date(entry.created_at) < new Date(dateFrom)) {
        return false;
      }
      if (dateTo) {
        const upperBound = new Date(dateTo);
        upperBound.setHours(23, 59, 59, 999);
        if (new Date(entry.created_at) > upperBound) {
          return false;
        }
      }
      return true;
    });
  }, [actionFilter, dateFrom, dateTo, entries, entityFilter, userFilter]);

  const pagedEntries = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredEntries.slice(start, start + pageSize);
  }, [filteredEntries, page]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / pageSize));

  const handleExportCsv = () => {
    const headers = ["timestamp", "user", "action", "entity_type", "entity_id", "description"];
    const rows = filteredEntries.map((entry) => [
      entry.created_at,
      entry.metadata?.user_email ?? "unknown@regtechiq.local",
      entry.action,
      entry.entity_type ?? "",
      entry.entity_id ?? "",
      entry.metadata?.description ?? "",
    ]);
    const csv = [headers.join(","), ...rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "regtech-iq-audit-log.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    setPage(1);
  }, [actionFilter, dateFrom, dateTo, entityFilter, userFilter]);

  return (
    <AppShell
      title="Audit Trail"
      description="Immutable activity history for compliance operations, reviews, and examiner-ready exports."
    >
      <Card className="border-white/5 bg-[#111827]">
        <CardHeader>
          <CardTitle className="text-2xl">Audit Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 lg:grid-cols-5">
            <Input
              placeholder="Filter by user"
              value={userFilter}
              onChange={(event) => setUserFilter(event.target.value)}
            />
            <select
              value={actionFilter}
              onChange={(event) => setActionFilter(event.target.value)}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
            >
              <option value="all" className="text-black">All actions</option>
              <option value="regulation_viewed" className="text-black">Regulation viewed</option>
              <option value="task_created" className="text-black">Task created</option>
              <option value="task_completed" className="text-black">Task completed</option>
              <option value="alert_dismissed" className="text-black">Alert dismissed</option>
              <option value="policy_updated" className="text-black">Policy updated</option>
              <option value="attestation_signed" className="text-black">Attestation signed</option>
              <option value="ai_query_made" className="text-black">AI query made</option>
            </select>
            <select
              value={entityFilter}
              onChange={(event) => setEntityFilter(event.target.value)}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
            >
              <option value="all" className="text-black">All entities</option>
              <option value="regulation" className="text-black">Regulation</option>
              <option value="task" className="text-black">Task</option>
              <option value="alert" className="text-black">Alert</option>
              <option value="policy" className="text-black">Policy</option>
            </select>
            <Input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
            <Input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
          </div>
          <div className="flex justify-end">
            <Button onClick={handleExportCsv} variant="secondary">Export CSV</Button>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        {isLoading
          ? Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={`audit-skeleton-${index}`} className="h-20" />
            ))
          : pagedEntries.map((entry) => {
              const userLabel = entry.metadata?.user_email ?? "unknown@regtechiq.local";
              return (
                <Card key={entry.id} className="border-white/5 bg-[#111827]">
                  <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-green/15 text-sm font-semibold text-accent-green">
                        {initialsFromUser(userLabel)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{userLabel}</p>
                        <p className="text-sm text-muted">{entry.metadata?.description ?? entry.action}</p>
                        <p className="mt-1 text-xs text-muted">{entry.action.replace(/_/g, " ")}</p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 text-sm md:items-end">
                      <p className="text-muted">{format(new Date(entry.created_at), "PPpp")}</p>
                      <Link href={entityHref(entry.entity_type)} className="text-accent-blue">
                        {entry.entity_type ?? "entity"}: {entry.entity_id ?? "n/a"}
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
      </section>

      <section className="flex items-center justify-between text-sm text-muted">
        <span>
          Showing {pagedEntries.length === 0 ? 0 : (page - 1) * pageSize + 1}-
          {Math.min(page * pageSize, filteredEntries.length)} of {filteredEntries.length} entries
        </span>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setPage((prev) => Math.max(1, prev - 1))} disabled={page === 1}>
            Previous
          </Button>
          <span>Page {page} of {totalPages}</span>
          <Button variant="secondary" onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))} disabled={page === totalPages}>
            Next
          </Button>
        </div>
      </section>
    </AppShell>
  );
}
