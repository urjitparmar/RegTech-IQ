"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BellRing,
  Bot,
  ClipboardCheck,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Scale,
  ScrollText,
  Shield,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useAppShellStore } from "@/lib/app-store";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: "alerts" | "tasks";
};

type NavSection = {
  label: string;
  items: NavItem[];
};

const navSections: NavSection[] = [
  {
    label: "MONITOR",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/regulations", label: "Reg Feed", icon: ScrollText },
      { href: "/alerts", label: "Alerts", icon: BellRing, badge: "alerts" },
    ],
  },
  {
    label: "ASSESS",
    items: [
      { href: "/risk-matrix", label: "Risk Matrix", icon: ShieldAlert },
      { href: "/impact-scoring", label: "Impact Scoring", icon: Sparkles },
    ],
  },
  {
    label: "MANAGE",
    items: [
      { href: "/tasks", label: "Tasks", icon: ClipboardCheck, badge: "tasks" },
      { href: "/policies", label: "Policies", icon: FileCheck2 },
      { href: "/audit-trail", label: "Audit Trail", icon: Scale },
    ],
  },
  {
    label: "ANALYSE",
    items: [
      { href: "/ai-query", label: "AI Query", icon: Bot },
      { href: "/reports", label: "Reports", icon: BarChart3 },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const {
    activeRoute,
    unreadAlertsCount,
    pendingTasksCount,
    isMobileSidebarOpen,
    setActiveRoute,
    closeMobileSidebar,
  } = useAppShellStore();

  useEffect(() => {
    setActiveRoute(pathname);
  }, [pathname, setActiveRoute]);

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex h-screen w-[220px] flex-col border-r border-white/5 bg-[#0a0f1e] shadow-2xl transition-transform duration-300 ease-in-out",
        isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full",
        "md:translate-x-0",
      )}
    >
      <div className="flex items-center gap-3 border-b border-white/5 px-5 py-5">
        <div className="rounded-2xl border border-accent-green/30 bg-accent-green/10 p-2 text-accent-green">
          <Shield className="h-5 w-5" />
        </div>
        <div>
          <p className="font-serif text-xl tracking-wide text-foreground">RegTech IQ</p>
          <p className="text-[11px] uppercase tracking-[0.28em] text-muted">Control tower</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {navSections.map((section) => (
          <div key={section.label} className="mb-6">
            <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.28em] text-muted/80">
              {section.label}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeRoute === item.href;
                const badgeValue =
                  item.badge === "alerts"
                    ? unreadAlertsCount
                    : item.badge === "tasks"
                      ? pendingTasksCount
                      : null;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileSidebar}
                    className={cn(
                      "flex items-center justify-between rounded-r-2xl border-l-2 px-3 py-2.5 text-sm transition",
                      isActive
                        ? "border-accent-green bg-accent-green/10 text-foreground"
                        : "border-transparent text-muted hover:bg-white/5 hover:text-foreground",
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                    {badgeValue ? (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-foreground">
                        {badgeValue}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-white/5 px-4 py-4">
        <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-blue/25 text-sm font-semibold text-foreground">
            AR
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">Ava Reynolds</p>
            <p className="truncate text-xs text-muted">Chief Compliance Officer</p>
          </div>
          <button className="rounded-xl p-2 text-muted transition hover:bg-white/10 hover:text-foreground">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
