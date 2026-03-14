import type { Jurisdiction } from "@/lib/types";

export function JurisdictionTag({ jurisdiction }: { jurisdiction: Jurisdiction }) {
  return (
    <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
      {jurisdiction}
    </span>
  );
}
