"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Link from "next/link";
import { AlertRow } from "@/components/dashboard/alert-row";
import { ComplianceGauge } from "@/components/dashboard/compliance-gauge";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchJson } from "@/lib/api";
import { useAppShellStore } from "@/lib/app-store";
import {
  alerts,
  complianceTrend,
  dashboardKpis,
  upcomingDeadlines,
  regulations,
  riskByJurisdiction,
} from "@/lib/mock-data";
import { subscribeToRegulations, unsubscribeChannel } from "@/lib/realtime";
import type { DashboardData } from "@/lib/types";

const fallbackDashboard: DashboardData = {
  kpis: dashboardKpis,
  recentAlerts: alerts.slice(0, 5),
  regulations,
  riskByJurisdiction,
  upcomingDeadlines,
  complianceTrend,
  complianceScore: 87,
  scoreDrivers: [
    { label: "High risk alerts", value: "6" },
    { label: "Tasks cleared", value: "18" },
    { label: "Policy coverage", value: "92%" },
  ],
  source: "mock",
};

export default function DashboardPage() {
  const refreshCountsFromSupabase = useAppShellStore(
    (state) => state.refreshCountsFromSupabase,
  );
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData>(fallbackDashboard);

  const recentAlerts = useMemo(() => dashboardData.recentAlerts.slice(0, 5), [dashboardData]);
  const deadlines = useMemo(() => dashboardData.upcomingDeadlines, [dashboardData]);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchJson<DashboardData>("/api/dashboard");
      setDashboardData(data);
    } catch {
      setDashboardData(fallbackDashboard);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleRefresh = () => {
    setLastUpdated(new Date());
    void refreshCountsFromSupabase();
    void loadDashboard();
  };

  useEffect(() => {
    setMounted(true);
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const channel = subscribeToRegulations(() => {
      setLastUpdated(new Date());
      void refreshCountsFromSupabase();
      void loadDashboard();
    });

    return () => {
      unsubscribeChannel(channel);
    };
  }, [loadDashboard, refreshCountsFromSupabase]);

  return (
    <AppShell
      title="Compliance Overview"
      description="Centralized view of current regulatory risks, pending remediation, and policy posture."
    >
      <section className="flex flex-col gap-4 rounded-2xl border border-white/5 bg-[#111827] p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Compliance Overview</h2>
          <p className="text-sm text-muted">
            Last updated: {format(lastUpdated, "PPpp")}
          </p>
        </div>
        <Button onClick={handleRefresh} variant="secondary">
          Refresh
        </Button>
      </section>

      <section className="grid gap-4 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={`kpi-skeleton-${index}`} className="h-36" />
            ))
          : dashboardData.kpis.map((kpi) => <KpiCard key={kpi.label} kpi={kpi} />)}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr,1.4fr]">
        <ComplianceGauge value={dashboardData.complianceScore} />
        <div className="rounded-2xl border border-white/5 bg-[#111827] p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-green">
            Score drivers
          </p>
          <h3 className="mt-3 text-2xl font-semibold text-foreground">
            Visibility across active regulatory obligations
          </h3>
          <p className="mt-3 text-sm text-muted">
            The score blends open alerts, remediation throughput, and policy readiness signals.
            This block now reads from the backend dashboard dataset and falls back cleanly to
            demo data when infrastructure is not configured.
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {dashboardData.scoreDrivers.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/5 bg-white/5 px-4 py-3"
              >
                <p className="text-xs text-muted">{item.label}</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr,0.9fr]">
        <Card className="border-white/5 bg-[#111827]">
          <CardHeader>
            <CardTitle className="text-2xl">Recent Regulatory Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading
              ? Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={`alert-row-${index}`} className="h-14" />
                ))
              : recentAlerts.map((alert) => {
                  const regulation = dashboardData.regulations.find(
                    (item) => item.id === alert.regulationId,
                  );
                  return (
                    <AlertRow
                      key={alert.id}
                      alert={alert}
                      jurisdiction={regulation?.jurisdiction ?? "US"}
                    />
                  );
                })}
            {!isLoading ? (
              <Link href="/alerts" className="text-sm font-semibold text-accent-blue">
                View All Alerts
              </Link>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border-white/5 bg-[#111827]">
          <CardHeader>
            <CardTitle className="text-2xl">Risk by Jurisdiction</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData.riskByJurisdiction} layout="vertical">
                  <CartesianGrid stroke="rgba(148, 163, 184, 0.12)" horizontal={false} />
                  <XAxis type="number" stroke="#94a3b8" />
                  <YAxis dataKey="jurisdiction" type="category" stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      background: "#0a0f1e",
                      border: "1px solid #334155",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar dataKey="high" stackId="a" fill="#ff4560" />
                  <Bar dataKey="medium" stackId="a" fill="#ef9f27" />
                  <Bar dataKey="low" stackId="a" fill="#00e5b0" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-2xl bg-black/20" />
            )}
          </CardContent>
        </Card>
      </section>

      <section className="rounded-2xl border border-white/5 bg-[#111827] p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-semibold text-foreground">Upcoming Deadlines</h3>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-muted">
              <tr className="border-b border-white/5 text-left">
                <th className="pb-3 font-medium">Regulation</th>
                <th className="pb-3 font-medium">Jurisdiction</th>
                <th className="pb-3 font-medium">Deadline</th>
                <th className="pb-3 font-medium">Days Remaining</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, index) => (
                    <tr key={`deadline-skeleton-${index}`} className="border-b border-white/5">
                      <td className="py-3" colSpan={5}>
                        <Skeleton className="h-8 w-full" />
                      </td>
                    </tr>
                  ))
                : deadlines.map((item) => {
                    const regulation = dashboardData.regulations.find(
                      (reg) => reg.id === item.regulationId,
                    );
                    const deadlineDate = new Date(item.deadline);
                    const daysRemaining = Math.ceil(
                      (deadlineDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
                    );
                    const daysClass =
                      daysRemaining < 7
                        ? "text-danger"
                        : daysRemaining < 30
                          ? "text-warning"
                          : "text-accent-green";

                    return (
                      <tr key={item.id} className="border-b border-white/5 last:border-none">
                        <td className="py-3">{regulation?.title ?? "Regulation"}</td>
                        <td className="py-3 text-muted">{regulation?.jurisdiction ?? "-"}</td>
                        <td className="py-3 text-muted">{format(deadlineDate, "PP")}</td>
                        <td className={`py-3 font-semibold ${daysClass}`}>{daysRemaining}</td>
                        <td className="py-3 text-muted">{item.status}</td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-white/5 bg-[#111827] p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-semibold text-foreground">Compliance Trend</h3>
        </div>
        <div className="mt-4 h-72">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dashboardData.complianceTrend}>
                <CartesianGrid stroke="rgba(148, 163, 184, 0.12)" />
                <XAxis dataKey="week" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" domain={[60, 100]} />
                <Tooltip
                  contentStyle={{
                    background: "#0a0f1e",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#00e5b0"
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-2xl bg-black/20" />
          )}
        </div>
      </section>
    </AppShell>
  );
}
