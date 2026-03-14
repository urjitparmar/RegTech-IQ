"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const riskData = [
  { name: "US", high: 3, medium: 2, low: 1 },
  { name: "UK", high: 1, medium: 2, low: 0 },
  { name: "EU", high: 1, medium: 2, low: 0 },
  { name: "SG", high: 0, medium: 1, low: 1 },
  { name: "AU", high: 1, medium: 1, low: 0 },
];

export function BarChart() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-72 w-full rounded-2xl bg-surface-muted" />;
  }

  return (
    <div className="h-72 min-w-0 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={riskData}>
          <XAxis dataKey="name" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip
            contentStyle={{
              background: "#111827",
              border: "1px solid #334155",
              borderRadius: "16px",
            }}
          />
          <Bar dataKey="high" stackId="a" fill="#ff4560" radius={[4, 4, 0, 0]} />
          <Bar dataKey="medium" stackId="a" fill="#ef9f27" radius={[4, 4, 0, 0]} />
          <Bar dataKey="low" stackId="a" fill="#00e5b0" radius={[4, 4, 0, 0]} />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}
