import { jurisdictions, riskLevels } from "@/lib/constants";

export function FilterBar() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">Feed filters</p>
          <p className="text-xs text-muted">
            Static demo controls for jurisdiction and risk segmentation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {jurisdictions.map((jurisdiction) => (
            <span
              key={jurisdiction}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted"
            >
              {jurisdiction}
            </span>
          ))}
          {riskLevels.map((risk) => (
            <span
              key={risk}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted"
            >
              {risk}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
