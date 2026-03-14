import { useEffect, useState } from "react";

type ComplianceGaugeProps = {
  value: number;
  label?: string;
};

export function ComplianceGauge({ value, label = "Compliance Score" }: ComplianceGaugeProps) {
  const [progress, setProgress] = useState(0);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, value));
  const dashOffset = circumference - (progress / 100) * circumference;

  useEffect(() => {
    const id = window.setTimeout(() => setProgress(clamped), 120);
    return () => window.clearTimeout(id);
  }, [clamped]);

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/5 bg-[#111827] p-6 text-center">
      <div className="relative h-44 w-44">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
          <circle
            cx="100"
            cy="100"
            r={radius}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="14"
            fill="transparent"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            stroke="#00e5b0"
            strokeWidth="14"
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-4xl font-semibold text-foreground">{clamped}</p>
          <p className="text-xs uppercase tracking-[0.3em] text-muted">/ 100</p>
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="text-xs text-muted">Updated from regulatory signal model</p>
      </div>
    </div>
  );
}
