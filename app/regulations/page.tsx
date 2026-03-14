"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { addDays, formatDistanceToNowStrict } from "date-fns";
import toast from "react-hot-toast";
import { AppShell } from "@/components/layout/app-shell";
import { RegCard } from "@/components/regulations/reg-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchJson } from "@/lib/api";
import { regulations as fallbackRegulations } from "@/lib/mock-data";
import type { Regulation, RegulationDetail, RegulationsResponse } from "@/lib/types";

type DateRangeKey = "7" | "30" | "90" | "all";

const jurisdictionOptions = ["All", "US", "UK", "EU", "SG", "AU"] as const;
const riskOptions = ["All", "HIGH", "MEDIUM", "LOW"] as const;
const categoryOptions = ["All", "Banking", "AML", "Capital", "Conduct", "Crypto"] as const;
const dateRangeOptions: { label: string; value: DateRangeKey }[] = [
  { label: "Last 7 days", value: "7" },
  { label: "Last 30 days", value: "30" },
  { label: "Last 90 days", value: "90" },
  { label: "All", value: "all" },
];

export default function RegulationsPage() {
  const [search, setSearch] = useState("");
  const [jurisdiction, setJurisdiction] = useState<(typeof jurisdictionOptions)[number]>("All");
  const [riskLevel, setRiskLevel] = useState<(typeof riskOptions)[number]>("All");
  const [category, setCategory] = useState<(typeof categoryOptions)[number]>("All");
  const [dateRange, setDateRange] = useState<DateRangeKey>("30");
  const [currentPage, setCurrentPage] = useState(1);
  const [regulations, setRegulations] = useState<Regulation[]>(fallbackRegulations);
  const [total, setTotal] = useState(fallbackRegulations.length);
  const [selectedRegulationId, setSelectedRegulationId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<RegulationDetail | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskOwner, setTaskOwner] = useState("");
  const [taskError, setTaskError] = useState("");
  const [aiSummary, setAiSummary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const pageSize = 10;

  const activeFilterCount = [
    search.trim() !== "",
    jurisdiction !== "All",
    riskLevel !== "All",
    category !== "All",
    dateRange !== "all" && dateRange !== "30",
  ].filter(Boolean).length;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const selectedRegulation = useMemo(
    () => selectedDetail ?? regulations.find((item) => item.id === selectedRegulationId) ?? null,
    [regulations, selectedDetail, selectedRegulationId],
  );

  const loadRegulations = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        pageSize: String(pageSize),
      });
      if (search.trim()) params.set("search", search.trim());
      if (jurisdiction !== "All") params.set("jurisdiction", jurisdiction);
      if (riskLevel !== "All") params.set("riskLevel", riskLevel);
      if (category !== "All") params.set("category", category);
      if (dateRange !== "all") params.set("dateRange", dateRange);

      const data = await fetchJson<RegulationsResponse>(`/api/regulations?${params.toString()}`);
      setRegulations(data.items);
      setTotal(data.total);
    } catch {
      let filtered = [...fallbackRegulations];
      if (search.trim()) {
        const value = search.toLowerCase();
        filtered = filtered.filter(
          (item) =>
            item.title.toLowerCase().includes(value) ||
            item.summary.toLowerCase().includes(value),
        );
      }
      if (jurisdiction !== "All") {
        filtered = filtered.filter((item) => item.jurisdiction === jurisdiction);
      }
      if (riskLevel !== "All") {
        filtered = filtered.filter((item) => item.riskLevel === riskLevel);
      }
      if (category !== "All") {
        filtered = filtered.filter((item) => item.category === category);
      }
      if (dateRange !== "all") {
        filtered = filtered.filter((item) => {
          const diffDays =
            (Date.now() - new Date(item.publishedDate).getTime()) / (1000 * 60 * 60 * 24);
          return diffDays <= Number(dateRange);
        });
      }
      setTotal(filtered.length);
      setRegulations(filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize));
    } finally {
      setIsLoading(false);
    }
  }, [category, currentPage, dateRange, jurisdiction, riskLevel, search]);

  const loadRegulationDetail = async (id: string) => {
    setSelectedRegulationId(id);
    setAiSummary("");
    try {
      const detail = await fetchJson<RegulationDetail>(`/api/regulations/${id}`);
      setSelectedDetail(detail);
    } catch {
      const fallback = fallbackRegulations.find((item) => item.id === id);
      setSelectedDetail(
        fallback
          ? {
              ...fallback,
              relatedTasks: [],
            }
          : null,
      );
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [search, jurisdiction, riskLevel, category, dateRange]);

  useEffect(() => {
    void loadRegulations();
  }, [loadRegulations]);

  useEffect(() => {
    if (!selectedRegulation) {
      setAiSummary("");
      setAiLoading(false);
      return;
    }

    const loadSummary = async () => {
      setAiLoading(true);
      try {
        const data = await fetchJson<{ summary: string }>("/api/ai-summary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: selectedRegulation.title,
            summary: selectedRegulation.summary,
          }),
        });
        setAiSummary(data.summary);
      } catch {
        setAiSummary(
          "AI summary is currently unavailable. Please review the regulation summary and metadata.",
        );
      } finally {
        setAiLoading(false);
      }
    };

    void loadSummary();
  }, [selectedRegulation]);

  const handleViewDetails = (regulation: Regulation) => {
    void loadRegulationDetail(regulation.id);
  };

  const handleCreateTask = (regulation: Regulation) => {
    void loadRegulationDetail(regulation.id);
    setShowTaskModal(true);
  };

  const handleTaskSubmit = async () => {
    if (!taskTitle.trim()) {
      setTaskError("Task title is required.");
      return;
    }
    if (!selectedRegulationId) {
      setTaskError("Select a regulation first.");
      return;
    }

    setTaskError("");
    try {
      await fetchJson("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: taskTitle.trim(),
          description: "",
          regulationId: selectedRegulationId,
          assignedTo: taskOwner.trim() || "Alice Chen",
          dueDate: addDays(new Date(), 7).toISOString().slice(0, 10),
          priority: "MEDIUM",
          status: "PENDING",
        }),
      });
      toast.success("Task created.");
      setShowTaskModal(false);
      setTaskTitle("");
      setTaskOwner("");
      if (selectedRegulationId) {
        await loadRegulationDetail(selectedRegulationId);
      }
    } catch (error) {
      setTaskError(error instanceof Error ? error.message : "Failed to create task.");
    }
  };

  const handleMarkAsRead = async (checked: boolean) => {
    if (!selectedRegulationId) return;
    try {
      const updated = await fetchJson<Regulation>(`/api/regulations/${selectedRegulationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: checked }),
      });
      setSelectedDetail((prev) => (prev ? { ...prev, isRead: updated.isRead } : prev));
      setRegulations((prev) =>
        prev.map((item) => (item.id === updated.id ? { ...item, isRead: updated.isRead } : item)),
      );
      toast.success(checked ? "Regulation marked as read." : "Marked as unread.");
    } catch {
      toast.error("Failed to update read state.");
    }
  };

  return (
    <AppShell
      title="Regulatory Feed"
      description="Track and triage regulatory updates across jurisdictions with real-time filters and AI summaries."
    >
      <Card className="border-white/5 bg-[#111827]">
        <CardHeader>
          <CardTitle className="text-2xl">Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 lg:grid-cols-6">
            <Input
              placeholder="Search by title or keyword"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="lg:col-span-2"
            />
            <select
              value={jurisdiction}
              onChange={(event) => setJurisdiction(event.target.value as (typeof jurisdictionOptions)[number])}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-foreground"
            >
              {jurisdictionOptions.map((option) => (
                <option key={option} value={option} className="text-black">
                  {option}
                </option>
              ))}
            </select>
            <select
              value={riskLevel}
              onChange={(event) => setRiskLevel(event.target.value as (typeof riskOptions)[number])}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-foreground"
            >
              {riskOptions.map((option) => (
                <option key={option} value={option} className="text-black">
                  {option}
                </option>
              ))}
            </select>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as (typeof categoryOptions)[number])}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-foreground"
            >
              {categoryOptions.map((option) => (
                <option key={option} value={option} className="text-black">
                  {option}
                </option>
              ))}
            </select>
            <select
              value={dateRange}
              onChange={(event) => setDateRange(event.target.value as DateRangeKey)}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-foreground"
            >
              {dateRangeOptions.map((option) => (
                <option key={option.value} value={option.value} className="text-black">
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted">
            <span>Active filters</span>
            <span className="rounded-full bg-accent-green/15 px-2 py-0.5 text-xs font-semibold text-accent-green">
              {activeFilterCount}
            </span>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-6 lg:grid-cols-2">
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={`reg-skeleton-${index}`} className="h-56" />
            ))
          : regulations.map((regulation) => (
              <RegCard
                key={regulation.id}
                regulation={regulation}
                onViewDetails={handleViewDetails}
                onCreateTask={handleCreateTask}
              />
            ))}
      </section>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">
          Showing {(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, total)} of {" "}
          {total} regulations
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="secondary"
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      </div>

      {selectedRegulation ? (
        <div className="fixed inset-0 z-50 flex">
          <button
            className="flex-1 bg-black/60"
            onClick={() => {
              setSelectedRegulationId(null);
              setSelectedDetail(null);
            }}
            aria-label="Close detail panel"
          />
          <aside className="w-full max-w-xl overflow-y-auto bg-[#0a0f1e] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-semibold text-foreground">
                {selectedRegulation.title}
              </h3>
              <Button
                variant="ghost"
                onClick={() => {
                  setSelectedRegulationId(null);
                  setSelectedDetail(null);
                }}
              >
                Close
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted">{selectedRegulation.summary}</p>
            <div className="mt-6 space-y-2 text-sm text-muted">
              <p>Jurisdiction: {selectedRegulation.jurisdiction}</p>
              <p>Regulator: {selectedRegulation.regulator}</p>
              <p>Risk: {selectedRegulation.riskLevel}</p>
              <p>Effective date: {selectedRegulation.effectiveDate}</p>
              <p>
                Published:{" "}
                {formatDistanceToNowStrict(new Date(selectedRegulation.publishedDate), {
                  addSuffix: true,
                })}
              </p>
              <p>Category: {selectedRegulation.category}</p>
            </div>

            <div className="mt-6 rounded-2xl border border-white/5 bg-white/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent-green">
                AI Summary
              </p>
              <p className="mt-2 text-sm text-muted">
                {aiLoading ? "Generating summary..." : aiSummary}
              </p>
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted">
                Related Tasks
              </p>
              <div className="mt-3 space-y-2">
                {selectedDetail?.relatedTasks?.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-xl border border-white/5 bg-white/5 p-3 text-sm text-muted"
                  >
                    <p className="text-foreground">{task.title}</p>
                    <p className="text-xs text-muted">Owner: {task.assignedTo}</p>
                  </div>
                ))}
                {!selectedDetail?.relatedTasks?.length ? (
                  <p className="text-sm text-muted">No tasks linked yet.</p>
                ) : null}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3">
              <span className="text-sm text-muted">Mark as read</span>
              <input
                type="checkbox"
                checked={selectedRegulation.isRead}
                onChange={(event) => void handleMarkAsRead(event.target.checked)}
              />
            </div>
          </aside>
        </div>
      ) : null}

      {showTaskModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-white/5 bg-[#111827] p-6">
            <h3 className="text-2xl font-semibold text-foreground">Create Task</h3>
            <p className="mt-2 text-sm text-muted">
              {selectedRegulation?.title ?? "New task"}
            </p>
            <div className="mt-4 space-y-3">
              <Input
                placeholder="Task title"
                value={taskTitle}
                onChange={(event) => setTaskTitle(event.target.value)}
              />
              <Input
                placeholder="Assign to"
                value={taskOwner}
                onChange={(event) => setTaskOwner(event.target.value)}
              />
              {taskError ? <p className="text-sm text-danger">{taskError}</p> : null}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowTaskModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => void handleTaskSubmit()}>Create Task</Button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
