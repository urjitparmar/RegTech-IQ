"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import toast from "react-hot-toast";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { fetchJson } from "@/lib/api";
import type { ComplianceCost, ComplianceCostType, Regulation } from "@/lib/types";

const costTypes: ComplianceCostType[] = [
  "staff_time",
  "technology",
  "consulting",
  "training",
  "penalty_risk",
];

const costTypeLabels: Record<ComplianceCostType, string> = {
  staff_time: "Staff Time",
  technology: "Technology",
  consulting: "Consulting",
  training: "Training",
  penalty_risk: "Penalty Risk",
};

const fineByCategory: Record<string, number> = {
  Banking: 1500000,
  AML: 3000000,
  Capital: 1200000,
  Conduct: 2000000,
  Crypto: 2500000,
  Cybersecurity: 1800000,
  "Operational Risk": 1600000,
  ESG: 1100000,
  Markets: 1900000,
};

export default function CostsPage() {
  const [costs, setCosts] = useState<ComplianceCost[]>([]);
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    regulationId: "",
    costType: "staff_time" as ComplianceCostType,
    hoursSpent: 0,
    hourlyRate: 150,
    amountUsd: 0,
    description: "",
  });

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const data = await fetchJson<{ costs: ComplianceCost[]; regulations: Regulation[] }>("/api/costs");
        setCosts(data.costs);
        setRegulations(data.regulations);
      } catch {
        setCosts([]);
        setRegulations([]);
      } finally {
        setIsLoading(false);
      }
    };
    void load();
  }, []);

  const totals = useMemo(() => {
    const totalCost = costs.reduce(
      (acc, cost) => acc + cost.amountUsd + cost.hoursSpent * cost.hourlyRate,
      0,
    );
    const totalHours = costs.reduce((acc, cost) => acc + cost.hoursSpent, 0);
    const regs = new Set(costs.map((cost) => cost.regulationId)).size || 1;
    const avgCost = totalCost / regs;
    const projectedAnnual = totalCost * 4;
    return { totalCost, totalHours, avgCost, projectedAnnual };
  }, [costs]);

  const categoryChart = useMemo(() => {
    return costTypes.map((type) => {
      const total = costs
        .filter((cost) => cost.costType === type)
        .reduce((acc, cost) => acc + cost.amountUsd + cost.hoursSpent * cost.hourlyRate, 0);
      return { name: costTypeLabels[type], value: total };
    });
  }, [costs]);

  const costRows = useMemo(() => {
    return costs.map((cost) => {
      const regulation = regulations.find((reg) => reg.id === cost.regulationId);
      return {
        ...cost,
        regulationTitle: regulation?.title ?? "Regulation",
        jurisdiction: regulation?.jurisdiction ?? "-",
        businessUnit: regulation?.category ?? "Compliance",
        totalUsd: cost.amountUsd + cost.hoursSpent * cost.hourlyRate,
      };
    });
  }, [costs, regulations]);

  const roiMetrics = useMemo(() => {
    let penaltyAvoided = 0;
    for (const cost of costs) {
      const regulation = regulations.find((reg) => reg.id === cost.regulationId);
      if (!regulation) continue;
      const base = fineByCategory[regulation.category] ?? 1000000;
      const multiplier = regulation.riskLevel === "HIGH" ? 2 : regulation.riskLevel === "MEDIUM" ? 1.3 : 1;
      penaltyAvoided += base * multiplier;
    }
    const investment = totals.totalCost || 1;
    const ratio = penaltyAvoided / investment;
    return { penaltyAvoided, investment: totals.totalCost, ratio };
  }, [costs, regulations, totals.totalCost]);

  const handleAmountUpdate = (nextHours: number, nextRate: number) => {
    const amount = nextHours * nextRate;
    setForm((prev) => ({ ...prev, hoursSpent: nextHours, hourlyRate: nextRate, amountUsd: amount }));
  };

  const handleSave = async () => {
    if (!form.regulationId) {
      toast.error("Select a regulation.");
      return;
    }
    try {
      const newCost = await fetchJson<ComplianceCost>("/api/costs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setCosts((prev) => [newCost, ...prev]);
      setShowModal(false);
      setForm({ regulationId: "", costType: "staff_time", hoursSpent: 0, hourlyRate: 150, amountUsd: 0, description: "" });
      toast.success("Cost entry saved.");
    } catch {
      toast.error("Failed to save cost.");
    }
  };

  return (
    <AppShell
      title="Compliance Cost Tracker"
      description="Quantify compliance investment across regulations, teams, and control workstreams."
    >
      <section className="grid gap-4 lg:grid-cols-4">
        {["Total compliance spend YTD", "Hours spent this quarter", "Average cost per regulation", "Projected annual spend"].map((label, index) => (
          <Card key={label} className="border-white/5 bg-[#111827]">
            <CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">{label}</p>
              {isLoading ? (
                <Skeleton className="mt-3 h-8 w-32" />
              ) : (
                <p className="mt-3 text-2xl font-semibold text-foreground">
                  {index === 0 && `$${totals.totalCost.toLocaleString()}`}
                  {index === 1 && `${totals.totalHours.toLocaleString()} hrs`}
                  {index === 2 && `$${Math.round(totals.avgCost).toLocaleString()}`}
                  {index === 3 && `$${Math.round(totals.projectedAnnual).toLocaleString()}`}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="border-white/5 bg-[#111827]">
        <CardHeader>
          <CardTitle className="text-2xl">Cost by Regulation</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-muted">
              <tr className="border-b border-white/5 text-left">
                <th className="pb-3 font-medium">Regulation</th>
                <th className="pb-3 font-medium">Jurisdiction</th>
                <th className="pb-3 font-medium">Hours</th>
                <th className="pb-3 font-medium">Cost</th>
                <th className="pb-3 font-medium">Business Unit</th>
                <th className="pb-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, index) => (
                    <tr key={`cost-skeleton-${index}`} className="border-b border-white/5">
                      <td className="py-3" colSpan={6}>
                        <Skeleton className="h-8 w-full" />
                      </td>
                    </tr>
                  ))
                : costRows.map((cost) => (
                    <tr key={cost.id} className="border-b border-white/5 last:border-none">
                      <td className="py-3 text-foreground">{cost.regulationTitle}</td>
                      <td className="py-3 text-muted">{cost.jurisdiction}</td>
                      <td className="py-3 text-muted">{cost.hoursSpent}</td>
                      <td className="py-3 text-muted">${cost.totalUsd.toLocaleString()}</td>
                      <td className="py-3 text-muted">{cost.businessUnit}</td>
                      <td className="py-3">
                        <Button variant="secondary" onClick={() => setShowModal(true)}>
                          Add Cost
                        </Button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card className="border-white/5 bg-[#111827]">
        <CardHeader>
          <CardTitle className="text-2xl">Cost by Category</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          {isLoading ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChart}>
                <CartesianGrid stroke="rgba(148, 163, 184, 0.12)" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    background: "#0a0f1e",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="value" fill="#00e5b0" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card className="border-white/5 bg-[#111827]">
        <CardHeader>
          <CardTitle className="text-2xl">ROI Calculation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted">
          <p>Estimated penalty avoided: ${Math.round(roiMetrics.penaltyAvoided).toLocaleString()}</p>
          <p>Compliance investment: ${Math.round(roiMetrics.investment).toLocaleString()}</p>
          <p>ROI ratio: {roiMetrics.ratio.toFixed(1)}:1</p>
          <p>
            Benchmarked using typical SEC/FCA enforcement ranges by category and risk level.
          </p>
        </CardContent>
      </Card>

      {showModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-white/5 bg-[#111827] p-6">
            <h3 className="text-2xl font-semibold text-foreground">Add Cost Entry</h3>
            <div className="mt-4 space-y-3">
              <select
                value={form.regulationId}
                onChange={(event) => setForm((prev) => ({ ...prev, regulationId: event.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
              >
                <option value="" className="text-black">Select regulation</option>
                {regulations.map((reg) => (
                  <option key={reg.id} value={reg.id} className="text-black">{reg.title}</option>
                ))}
              </select>
              <select
                value={form.costType}
                onChange={(event) => setForm((prev) => ({ ...prev, costType: event.target.value as ComplianceCostType }))}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
              >
                {costTypes.map((type) => (
                  <option key={type} value={type} className="text-black">{costTypeLabels[type]}</option>
                ))}
              </select>
              <div className="grid gap-3 md:grid-cols-2">
                <Input
                  type="number"
                  placeholder="Hours spent"
                  value={form.hoursSpent}
                  onChange={(event) => handleAmountUpdate(Number(event.target.value), form.hourlyRate)}
                />
                <Input
                  type="number"
                  placeholder="Hourly rate"
                  value={form.hourlyRate}
                  onChange={(event) => handleAmountUpdate(form.hoursSpent, Number(event.target.value))}
                />
              </div>
              <Input
                type="number"
                placeholder="Amount (USD)"
                value={form.amountUsd}
                onChange={(event) => setForm((prev) => ({ ...prev, amountUsd: Number(event.target.value) }))}
              />
              <Textarea
                placeholder="Description"
                value={form.description}
                onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              />
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button onClick={handleSave}>Save Cost</Button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

