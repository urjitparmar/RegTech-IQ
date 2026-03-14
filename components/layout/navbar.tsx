"use client";

import { useRouter } from "next/navigation";
import { Bell, Menu, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAppShellStore } from "@/lib/app-store";

export function Navbar({ title }: { title: string }) {
  const router = useRouter();
  const unreadAlertsCount = useAppShellStore((state) => state.unreadAlertsCount);
  const toggleMobileSidebar = useAppShellStore((state) => state.toggleMobileSidebar);
  const aiQueryInput = useAppShellStore((state) => state.aiQueryInput);
  const setAiQueryInput = useAppShellStore((state) => state.setAiQueryInput);

  const handleSearchFocus = () => {
    router.push("/ai-query");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-[#0a0f1e]/90 backdrop-blur">
      <div className="flex items-center gap-4 px-4 py-4 md:px-6">
        <button
          onClick={toggleMobileSidebar}
          className="rounded-xl border border-white/10 bg-white/5 p-2 text-muted transition hover:text-foreground md:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <p className="truncate font-serif text-2xl text-foreground">{title}</p>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="relative hidden w-full max-w-sm md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              className="border-white/10 bg-white/5 pl-10"
              placeholder="Ask AI about regulations, risks, or tasks"
              value={aiQueryInput}
              onChange={(event) => setAiQueryInput(event.target.value)}
              onFocus={handleSearchFocus}
            />
          </div>

          <button
            onClick={() => router.push("/alerts")}
            className="relative rounded-xl border border-white/10 bg-white/5 p-2 text-muted transition hover:text-foreground"
            aria-label="Open alerts"
          >
            <Bell className="h-5 w-5" />
            {unreadAlertsCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
                {unreadAlertsCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </header>
  );
}
