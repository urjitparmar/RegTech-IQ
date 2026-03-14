"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { complianceTasks, regulations } from "@/lib/mock-data";

type PaletteItem = {
  id: string;
  label: string;
  subtitle: string;
  href: string;
};

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isCmdK) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const regs = regulations.map((reg) => ({
      id: reg.id,
      label: reg.title,
      subtitle: `${reg.jurisdiction} · ${reg.regulator} · ${reg.riskLevel}`,
      href: "/regulations",
    }));
    const tasks = complianceTasks.map((task) => ({
      id: task.id,
      label: task.title,
      subtitle: `${task.status} · ${task.priority} · ${task.assignedTo}`,
      href: "/tasks",
    }));
    return [...regs, ...tasks];
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return items.slice(0, 12);
    const lower = query.toLowerCase();
    return items.filter((item) => item.label.toLowerCase().includes(lower)).slice(0, 12);
  }, [items, query]);

  const handleSelect = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 px-4 py-24">
      <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0a0f1e] shadow-2xl">
        <Command className="rounded-2xl">
          <div className="border-b border-white/5 px-4 py-3">
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search regulations and tasks..."
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
            />
          </div>
          <Command.List className="max-h-[380px] overflow-y-auto p-2">
            <Command.Empty className="px-4 py-8 text-center text-sm text-muted">
              No matches found.
            </Command.Empty>
            {filtered.map((item) => (
              <Command.Item
                key={item.id}
                onSelect={() => handleSelect(item.href)}
                className="flex cursor-pointer flex-col gap-1 rounded-xl px-4 py-3 text-sm text-foreground transition hover:bg-white/5"
              >
                <span className="font-semibold">{item.label}</span>
                <span className="text-xs text-muted">{item.subtitle}</span>
              </Command.Item>
            ))}
          </Command.List>
        </Command>
        <div className="flex items-center justify-between border-t border-white/5 px-4 py-2 text-xs text-muted">
          <span>Cmd+K to search. Esc to close.</span>
          <span>{filtered.length} results</span>
        </div>
      </div>
    </div>
  );
}
