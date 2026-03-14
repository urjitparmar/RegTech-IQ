"use client";

import { useMemo, useState, useEffect } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format } from "date-fns";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  complianceTrend,
  regulatoryActivityByWeek,
  riskDistribution,
  reportRegulationCount,
  taskCompletionRates,
  upcomingDeadlines,
  regulations,
} from "@/lib/mock-data";

type DeadlineEntry = {
  id: string;
  date: string;
  title: string;
  risk: string;
  jurisdiction: string;
};

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-[#0a0f1e] px-3 py-2 text-xs text-foreground">
      <p className="font-semibold text-foreground">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-muted">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }: { active?: boolean; payload?: any[] }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl border border-white/10 bg-[#0a0f1e] px-3 py-2 text-xs text-foreground">
      <p className="font-semibold">{item.name}</p>
      <p className="text-muted">{item.value}%</p>
    </div>
  );
}

const jurisdictions = ["US", "EU", "UK", "SG", "AU"];
const colors = ["#5B8CFF", "#7C5CFF", "#00e5b0", "#ef9f27", "#ff4560"];

export default function ReportsPage() {
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const deadlines = useMemo(() => {
    return upcomingDeadlines.map((deadline) => {
      const regulation = regulations.find((reg) => reg.id === deadline.regulationId);
      return {
        id: deadline.id,
        date: deadline.deadline,
        title: regulation?.title ?? "Regulation",
        risk: regulation?.riskLevel ?? "MEDIUM",
        jurisdiction: regulation?.jurisdiction ?? "US",
      };
    });
  }, []);

  const currentMonth = new Date();
  const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
  const startDay = monthStart.getDay();
  const daysInMonth = monthEnd.getDate();
  const calendarCells = Array.from({ length: startDay + daysInMonth }, (_, idx) =>
    idx < startDay ? null : idx - startDay + 1,
  );

  const deadlinesByDate = deadlines.reduce<Record<string, DeadlineEntry[]>>((acc, item) => {
    acc[item.date] = acc[item.date] ? [...acc[item.date], item] : [item];
    return acc;
  }, {});

  const selectedDeadlines = selectedDate ? deadlinesByDate[selectedDate] ?? [] : [];

  const handleExportCsv = () => {
    const headers = [
      "id",
      "title",
      "jurisdiction",
      "regulator",
      "riskLevel",
      "category",
      "effectiveDate",
      "publishedDate",
    ];
    const rows = regulations.map((reg) =>
      [
        reg.id,
        reg.title,
        reg.jurisdiction,
        reg.regulator,
        reg.riskLevel,
        reg.category,
        reg.effectiveDate,
        reg.publishedDate,
      ]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "regtech-iq-regulations.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    setMounted(true);
    const id = window.setTimeout(() => setIsLoading(false), 500);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <AppShell
      title="Reports & Analytics"
      description="Compliance intelligence across jurisdictions, risk distribution, and task execution."
    >
      <section className="flex flex-wrap items-center justify-end gap-3">
        <Button onClick={() => window.print()} variant="secondary">
          Export PDF Report
        </Button>
        <Button onClick={handleExportCsv} variant="secondary">
          Export CSV
        </Button>
        <Button onClick={() => setShowScheduleModal(true)}>Schedule Report</Button>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
        <Card className="border-white/5 bg-[#111827]">
          <CardHeader>
            <CardTitle className="text-2xl">Compliance Score Over Time</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={complianceTrend}>
                  <CartesianGrid stroke="rgba(148, 163, 184, 0.12)" />
                  <XAxis dataKey="week" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={[0, 100]} />
                  <Tooltip content={<ChartTooltip />} />
                  <Line type="monotone" dataKey="score" stroke="#00e5b0" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-2xl bg-black/20" />
            )}
          </CardContent>
        </Card>

        <Card className="border-white/5 bg-[#111827]">
          <CardHeader>
            <CardTitle className="text-2xl">Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent className="relative h-72">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<PieTooltip />} />
                  <Pie
                    data={riskDistribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={4}
                  >
                    {riskDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-2xl bg-black/20" />
            )}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-xs uppercase tracking-[0.3em] text-muted">Total</p>
              <p className="text-2xl font-semibold text-foreground">{reportRegulationCount}</p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr,0.6fr]">
        <Card className="border-white/5 bg-[#111827]">
          <CardHeader>
            <CardTitle className="text-2xl">Regulatory Activity by Jurisdiction</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regulatoryActivityByWeek}>
                  <CartesianGrid stroke="rgba(148, 163, 184, 0.12)" />
                  <XAxis dataKey="week" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip content={<ChartTooltip />} />
                  {jurisdictions.map((key, index) => (
                    <Bar key={key} dataKey={key} fill={colors[index]} radius={[6, 6, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-2xl bg-black/20" />
            )}
          </CardContent>
        </Card>

        <Card className="border-white/5 bg-[#111827]">
          <CardHeader>
            <CardTitle className="text-2xl">Task Completion Rate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading
              ? Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={`task-rate-${index}`} className="h-12 w-full" />
                ))
              : taskCompletionRates.map((item) => (
                  <div key={item.name}>
                    <div className="flex items-center justify-between text-sm text-muted">
                      <span>{item.name}</span>
                      <span>{item.value}%</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-white/5">
                      <div
                        className="h-2 rounded-full bg-accent-green"
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr,0.6fr]">
        <Card className="border-white/5 bg-[#111827]">
          <CardHeader>
            <CardTitle className="text-2xl">Upcoming Regulatory Deadlines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2 text-center text-xs text-muted">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day}>{day}</div>
              ))}
              {calendarCells.map((day, index) => {
                if (!day) return <div key={`empty-${index}`} />;
                const dateValue = format(
                  new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day),
                  "yyyy-MM-dd",
                );
                const items = deadlinesByDate[dateValue] ?? [];
                const riskColor =
                  items.some((item) => item.risk === "HIGH")
                    ? "bg-danger"
                    : items.some((item) => item.risk === "MEDIUM")
                      ? "bg-warning"
                      : items.length
                        ? "bg-accent-green"
                        : "bg-white/10";

                return (
                  <button
                    key={dateValue}
                    onClick={() => setSelectedDate(dateValue)}
                    className={`rounded-lg px-2 py-2 text-xs ${
                      items.length ? "text-foreground" : "text-muted"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1">
                      <span>{day}</span>
                      {items.length ? (
                        <span className={`h-1.5 w-6 rounded-full ${riskColor}`} />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-white/5 bg-[#111827]">
          <CardHeader>
            <CardTitle className="text-2xl">Deadlines on {selectedDate ?? "Select a date"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-14" />
                <Skeleton className="h-14" />
              </div>
            ) : selectedDeadlines.length ? (
              selectedDeadlines.map((item) => (
                <div key={item.id} className="rounded-xl border border-white/5 bg-white/5 p-3">
                  <p className="text-sm text-foreground">{item.title}</p>
                  <p className="text-xs text-muted">
                    {item.jurisdiction} - {item.risk}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted">Select a date to see deadlines due.</p>
            )}
          </CardContent>
        </Card>
      </section>

      {showScheduleModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/5 bg-[#111827] p-6">
            <h3 className="text-2xl font-semibold text-foreground">Schedule Report</h3>
            <p className="mt-2 text-sm text-muted">
              Scheduling is UI-only for now. Configure cadence and recipients later.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowScheduleModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => setShowScheduleModal(false)}>Save Schedule</Button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
