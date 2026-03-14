"use client";

import { create } from "zustand";
import { alerts, complianceTasks } from "@/lib/mock-data";
import { fetchJson } from "@/lib/api";
import type { AppShellCounts } from "@/lib/types";

type AppShellState = {
  activeRoute: string;
  unreadAlertsCount: number;
  pendingTasksCount: number;
  isMobileSidebarOpen: boolean;
  aiQueryInput: string;
  setActiveRoute: (route: string) => void;
  syncCounts: () => void;
  refreshCountsFromSupabase: () => Promise<void>;
  setUnreadAlertsCount: (count: number) => void;
  setAiQueryInput: (value: string) => void;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
  toggleMobileSidebar: () => void;
};

const getUnreadAlertsCount = () => alerts.filter((alert) => !alert.isRead).length;
const getPendingTasksCount = () =>
  complianceTasks.filter((task) => task.status !== "DONE").length;

export const useAppShellStore = create<AppShellState>((set) => ({
  activeRoute: "/dashboard",
  unreadAlertsCount: getUnreadAlertsCount(),
  pendingTasksCount: getPendingTasksCount(),
  isMobileSidebarOpen: false,
  aiQueryInput: "",
  setActiveRoute: (route) => set({ activeRoute: route }),
  syncCounts: () =>
    set({
      unreadAlertsCount: getUnreadAlertsCount(),
      pendingTasksCount: getPendingTasksCount(),
    }),
  refreshCountsFromSupabase: async () => {
    try {
      const counts = await fetchJson<AppShellCounts>("/api/app-shell");
      set({
        unreadAlertsCount: counts.unreadAlertsCount,
        pendingTasksCount: counts.pendingTasksCount,
      });
    } catch {
      set({
        unreadAlertsCount: getUnreadAlertsCount(),
        pendingTasksCount: getPendingTasksCount(),
      });
    }
  },
  setUnreadAlertsCount: (count) => set({ unreadAlertsCount: count }),
  setAiQueryInput: (value) => set({ aiQueryInput: value }),
  openMobileSidebar: () => set({ isMobileSidebarOpen: true }),
  closeMobileSidebar: () => set({ isMobileSidebarOpen: false }),
  toggleMobileSidebar: () =>
    set((state) => ({ isMobileSidebarOpen: !state.isMobileSidebarOpen })),
}));
