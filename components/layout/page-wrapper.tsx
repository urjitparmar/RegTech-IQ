"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Navbar } from "@/components/layout/navbar";
import { Sidebar } from "@/components/layout/sidebar";
import { useAppShellStore } from "@/lib/app-store";
import {
  subscribeToAlerts,
  subscribeToAttestations,
  subscribeToTasks,
  unsubscribeChannel,
} from "@/lib/realtime";

export function PageWrapper({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const {
    closeMobileSidebar,
    isMobileSidebarOpen,
    setActiveRoute,
    syncCounts,
    refreshCountsFromSupabase,
  } = useAppShellStore();

  useEffect(() => {
    setActiveRoute(pathname);
    syncCounts();
    void refreshCountsFromSupabase();
    closeMobileSidebar();
    const intervalId = window.setInterval(() => {
      void refreshCountsFromSupabase();
    }, 30_000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [pathname, closeMobileSidebar, refreshCountsFromSupabase, setActiveRoute, syncCounts]);

  useEffect(() => {
    const alertChannel = subscribeToAlerts(() => {
      void refreshCountsFromSupabase();
    });
    const taskChannel = subscribeToTasks(() => {
      void refreshCountsFromSupabase();
    });
    const attestationChannel = subscribeToAttestations(() => {
      void refreshCountsFromSupabase();
    });

    return () => {
      unsubscribeChannel(alertChannel);
      unsubscribeChannel(taskChannel);
      unsubscribeChannel(attestationChannel);
    };
  }, [refreshCountsFromSupabase]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar />
      <button
        className={`fixed inset-0 z-30 bg-black/60 transition-opacity duration-300 md:hidden ${
          isMobileSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={closeMobileSidebar}
        aria-label="Close navigation"
      />
      <div className="min-h-screen md:ml-[220px]">
        <Navbar title={title} />
        <main className="relative min-h-[calc(100vh-73px)] overflow-hidden bg-background px-6 py-6 md:px-6">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px), radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)",
              backgroundSize: "32px 32px, 32px 32px, 18px 18px",
            }}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="relative mx-auto max-w-7xl space-y-6"
            >
              <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-5 shadow-glow">
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-accent-green">
                  Operational context
                </p>
                <p className="mt-2 max-w-3xl text-sm leading-7 text-muted">{description}</p>
              </div>
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
