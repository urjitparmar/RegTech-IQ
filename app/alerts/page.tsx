"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AlertCard } from "@/components/alerts/alert-card";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchJson } from "@/lib/api";
import { useAppShellStore } from "@/lib/app-store";
import { alerts as mockAlerts, regulations as mockRegulations } from "@/lib/mock-data";
import { subscribeToAlerts, unsubscribeChannel } from "@/lib/realtime";
import type { Alert, AlertsResponse, Regulation } from "@/lib/types";

type TabKey = "all" | "unread" | "high" | "archived";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts.slice(0, 12));
  const [regulations, setRegulations] = useState<Regulation[]>(mockRegulations);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [isLoading, setIsLoading] = useState(true);
  const setUnreadAlertsCount = useAppShellStore((state) => state.setUnreadAlertsCount);

  const loadAlerts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchJson<AlertsResponse>("/api/alerts?limit=12");
      setAlerts(data.alerts);
      setRegulations(data.regulations.length > 0 ? data.regulations : mockRegulations);
      setUnreadAlertsCount(data.alerts.filter((alert) => !alert.isRead).length);
    } catch {
      setAlerts(mockAlerts.slice(0, 12));
      setRegulations(mockRegulations);
      setUnreadAlertsCount(mockAlerts.filter((alert) => !alert.isRead).length);
    } finally {
      setIsLoading(false);
    }
  }, [setUnreadAlertsCount]);

  const unreadCount = alerts.filter((alert) => !alert.isRead).length;
  const highRiskCount = alerts.filter((alert) => alert.severity === "HIGH").length;
  const thisWeekCount = alerts.filter((alert) => {
    const days = (Date.now() - new Date(alert.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    return days <= 7;
  }).length;

  const filteredAlerts = useMemo(() => {
    if (activeTab === "unread") {
      return alerts.filter((alert) => !alert.isRead);
    }
    if (activeTab === "high") {
      return alerts.filter((alert) => alert.severity === "HIGH");
    }
    if (activeTab === "archived") {
      return alerts.filter((alert) => alert.isRead);
    }
    return alerts;
  }, [alerts, activeTab]);

  const updateUnreadCount = (nextAlerts: Alert[]) => {
    setUnreadAlertsCount(nextAlerts.filter((alert) => !alert.isRead).length);
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredAlerts.length) {
      setSelectedIds([]);
      return;
    }
    setSelectedIds(filteredAlerts.map((alert) => alert.id));
  };

  const handleMarkRead = async (id: string) => {
    try {
      await fetchJson(`/api/alerts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      const next = alerts.map((alert) => (alert.id === id ? { ...alert, isRead: true } : alert));
      setAlerts(next);
      updateUnreadCount(next);
      toast.success("Alert marked as read.");
    } catch {
      toast.error("Failed to update alert.");
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      await fetchJson(`/api/alerts/${id}`, { method: "DELETE" });
      const next = alerts.filter((alert) => alert.id !== id);
      setAlerts(next);
      updateUnreadCount(next);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      toast.success("Alert dismissed.");
    } catch {
      toast.error("Failed to dismiss alert.");
    }
  };

  const handleCreateTask = async (id: string) => {
    try {
      await fetchJson("/api/alerts/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id], action: "create-tasks" }),
      });
      toast.success("Task created from alert.");
    } catch {
      toast.error("Failed to create task.");
    }
  };

  const handleBulkMarkRead = async () => {
    try {
      await fetchJson("/api/alerts/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds, action: "mark-read" }),
      });
      const next = alerts.map((alert) =>
        selectedIds.includes(alert.id) ? { ...alert, isRead: true } : alert,
      );
      setAlerts(next);
      updateUnreadCount(next);
      setSelectedIds([]);
      toast.success("Selected alerts marked as read.");
    } catch {
      toast.error("Bulk update failed.");
    }
  };

  const handleBulkCreateTasks = async () => {
    try {
      await fetchJson("/api/alerts/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds, action: "create-tasks" }),
      });
      setSelectedIds([]);
      toast.success("Tasks created for selected alerts.");
    } catch {
      toast.error("Bulk task creation failed.");
    }
  };

  const isBulkActive = selectedIds.length > 0;

  useEffect(() => {
    void loadAlerts();
  }, [loadAlerts]);

  useEffect(() => {
    const channel = subscribeToAlerts(() => {
      void loadAlerts();
    });

    return () => {
      unsubscribeChannel(channel);
    };
  }, [loadAlerts]);

  return (
    <AppShell
      title="Alerts Management"
      description="Triage emerging regulatory issues, coordinate remediation, and keep risk leaders informed."
    >
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/5 bg-[#111827] p-4 text-sm text-muted">
        <span>Total: {alerts.length}</span>
        <span>Unread: {unreadCount}</span>
        <span>High Risk: {highRiskCount}</span>
        <span>This Week: {thisWeekCount}</span>
      </section>

      <section className="flex flex-wrap items-center gap-2 border-b border-white/5 pb-3 text-sm font-semibold text-muted">
        <button className={activeTab === "all" ? "text-foreground" : ""} onClick={() => setActiveTab("all")}>All Alerts</button>
        <button className={activeTab === "unread" ? "text-foreground" : ""} onClick={() => setActiveTab("unread")}>
          Unread
          <span className="ml-2 rounded-full bg-accent-green/15 px-2 py-0.5 text-xs text-accent-green">{unreadCount}</span>
        </button>
        <button className={activeTab === "high" ? "text-foreground" : ""} onClick={() => setActiveTab("high")}>HIGH Risk</button>
        <button className={activeTab === "archived" ? "text-foreground" : ""} onClick={() => setActiveTab("archived")}>Archived</button>
      </section>

      {isBulkActive ? (
        <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/5 bg-[#111827] p-4">
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={selectedIds.length === filteredAlerts.length}
              onChange={handleSelectAll}
              className="h-4 w-4 rounded border-white/20 bg-white/5"
            />
            Select all
          </label>
          <Button variant="secondary" onClick={() => void handleBulkMarkRead()}>Mark Selected as Read</Button>
          <Button onClick={() => void handleBulkCreateTasks()}>Create Tasks for Selected</Button>
        </section>
      ) : null}

      <section className="space-y-4">
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={`alert-skeleton-${index}`} className="h-28 w-full" />
            ))
          : filteredAlerts.map((alert) => {
              const regulation = regulations.find((item) => item.id === alert.regulationId);
              return (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  regulation={regulation}
                  selected={selectedIds.includes(alert.id)}
                  onToggleSelect={handleToggleSelect}
                  onMarkRead={(nextId) => void handleMarkRead(nextId)}
                  onCreateTask={(nextId) => void handleCreateTask(nextId)}
                  onDismiss={(nextId) => void handleDismiss(nextId)}
                />
              );
            })}
      </section>
    </AppShell>
  );
}
