"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fetchJson } from "@/lib/api";

const steps = [
  "Organization Setup",
  "Jurisdiction Selection",
  "Business Units",
  "Invite Team",
  "Integrations",
];

const jurisdictions = ["US", "UK", "EU", "SG", "AU", "HK", "CH", "CA"] as const;

const jurisdictionRegulators: Record<string, string[]> = {
  US: ["SEC", "CFTC", "FINRA"],
  UK: ["FCA", "PRA"],
  EU: ["ECB", "EBA", "ESMA"],
  SG: ["MAS"],
  AU: ["APRA", "ASIC"],
  HK: ["SFC"],
  CH: ["FINMA"],
  CA: ["OSFI"],
};

const sectorUnits: Record<string, string[]> = {
  Banking: ["Trading Desk", "Retail Banking", "Wealth", "Operations", "Legal", "IT"],
  Insurance: ["Underwriting", "Claims", "Operations", "Legal", "IT"],
  "Asset Management": ["Portfolio Mgmt", "Risk", "Operations", "Legal", "IT"],
  Crypto: ["Exchange Ops", "Custody", "Risk", "Legal", "IT"],
  Payments: ["Merchant Ops", "Risk", "Operations", "Legal", "IT"],
};

const roles = ["CCO", "Analyst", "Legal Counsel", "Risk Manager", "Viewer"] as const;

const storageKey = "regtech-onboarding";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    organizationName: "",
    sector: "Banking",
    employees: "1-50",
    primaryRegulator: "SEC",
    jurisdictions: [] as string[],
    businessUnits: [] as Array<{ name: string; headEmail: string }>,
    invites: [] as Array<{ email: string; role: string }>,
    slackWebhook: "",
  });

  useEffect(() => {
    const cached = localStorage.getItem(storageKey);
    if (cached) {
      setData(JSON.parse(cached));
    } else {
      setData((prev) => ({
        ...prev,
        businessUnits: sectorUnits[prev.sector]!.map((name) => ({ name, headEmail: "" })),
      }));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data]);

  const recommended = ["US", "UK", "EU"];
  const regulatorsCount = useMemo(() => {
    const regs = new Set<string>();
    data.jurisdictions.forEach((jur) => jurisdictionRegulators[jur]?.forEach((r) => regs.add(r)));
    return regs.size;
  }, [data.jurisdictions]);

  const canProceed = () => {
    if (step === 0) return Boolean(data.organizationName.trim());
    if (step === 1) return data.jurisdictions.length > 0;
    return true;
  };

  const handleNext = () => {
    if (!canProceed()) {
      toast.error("Complete required fields before continuing.");
      return;
    }
    setStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const handleBack = () => setStep((prev) => Math.max(prev - 1, 0));

  const handleInvite = async () => {
    if (!data.invites.length) {
      toast.error("Add at least one invite.");
      return;
    }
    try {
      await fetchJson("/api/notifications/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invites: data.invites, organizationName: data.organizationName }),
      });
      toast.success("Invitations sent.");
    } catch {
      toast.error("Failed to send invitations.");
    }
  };

  const handleSlackTest = async () => {
    try {
      await fetchJson("/api/notifications/slack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "test", slackWebhookUrl: data.slackWebhook }),
      });
      toast.success("Slack test message sent.");
    } catch {
      toast.error("Slack test failed.");
    }
  };

  const handleFinish = async () => {
    try {
      if (data.slackWebhook) {
        await fetchJson("/api/notification-settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slackWebhookUrl: data.slackWebhook }),
        });
      }
      await fetchJson("/api/ingest", { method: "POST" });
    } catch {
      // best effort
    }
    localStorage.removeItem(storageKey);
    toast.success(`RegTech IQ is now monitoring ${regulatorsCount} regulators across ${data.jurisdictions.length} jurisdictions`);
    router.push("/dashboard");
  };

  const handleSkip = () => {
    if (step <= 1) return;
    setStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  return (
    <AppShell
      title="Onboarding"
      description="Set up your organization and start monitoring regulatory activity within minutes."
    >
      <Card className="border-white/5 bg-[#111827]">
        <CardHeader>
          <CardTitle className="text-2xl">{steps[step]}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-2">
            {steps.map((_, index) => (
              <div
                key={`step-dot-${index}`}
                className={`h-2 w-8 rounded-full ${index <= step ? "bg-accent-green" : "bg-white/10"}`}
              />
            ))}
          </div>

          {step === 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                placeholder="Organization name"
                value={data.organizationName}
                onChange={(event) => setData((prev) => ({ ...prev, organizationName: event.target.value }))}
              />
              <select
                value={data.sector}
                onChange={(event) => setData((prev) => ({
                  ...prev,
                  sector: event.target.value,
                  businessUnits: sectorUnits[event.target.value]?.map((name) => ({ name, headEmail: "" })) ?? prev.businessUnits,
                }))}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
              >
                {Object.keys(sectorUnits).map((sector) => (
                  <option key={sector} value={sector} className="text-black">{sector}</option>
                ))}
              </select>
              <select
                value={data.employees}
                onChange={(event) => setData((prev) => ({ ...prev, employees: event.target.value }))}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
              >
                {["1-50", "51-200", "201-1000", "1000+"].map((option) => (
                  <option key={option} value={option} className="text-black">{option}</option>
                ))}
              </select>
              <select
                value={data.primaryRegulator}
                onChange={(event) => setData((prev) => ({ ...prev, primaryRegulator: event.target.value }))}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
              >
                {["SEC", "FCA", "ECB", "MAS", "APRA"].map((option) => (
                  <option key={option} value={option} className="text-black">{option}</option>
                ))}
              </select>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="grid gap-3 md:grid-cols-4">
              {jurisdictions.map((jur) => {
                const selected = data.jurisdictions.includes(jur);
                return (
                  <button
                    key={jur}
                    className={`rounded-2xl border px-4 py-4 text-left ${
                      selected ? "border-accent-green bg-accent-green/10" : "border-white/10 bg-white/5"
                    }`}
                    onClick={() =>
                      setData((prev) => ({
                        ...prev,
                        jurisdictions: selected
                          ? prev.jurisdictions.filter((item) => item !== jur)
                          : [...prev.jurisdictions, jur],
                      }))
                    }
                  >
                    <p className="text-sm font-semibold text-foreground">{jur}</p>
                    <p className="text-xs text-muted">{jurisdictionRegulators[jur].join(", ")}</p>
                    {recommended.includes(jur) ? (
                      <span className="mt-2 inline-flex rounded-full bg-accent-green/20 px-2 py-0.5 text-[10px] text-accent-green">
                        Recommended
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-3">
              {data.businessUnits.map((unit, index) => (
                <div key={`${unit.name}-${index}`} className="grid gap-3 md:grid-cols-2">
                  <Input
                    value={unit.name}
                    onChange={(event) =>
                      setData((prev) => ({
                        ...prev,
                        businessUnits: prev.businessUnits.map((item, idx) =>
                          idx === index ? { ...item, name: event.target.value } : item,
                        ),
                      }))
                    }
                  />
                  <Input
                    placeholder="Head email"
                    value={unit.headEmail}
                    onChange={(event) =>
                      setData((prev) => ({
                        ...prev,
                        businessUnits: prev.businessUnits.map((item, idx) =>
                          idx === index ? { ...item, headEmail: event.target.value } : item,
                        ),
                      }))
                    }
                  />
                </div>
              ))}
              <Button
                variant="secondary"
                onClick={() =>
                  setData((prev) => ({
                    ...prev,
                    businessUnits: [...prev.businessUnits, { name: "", headEmail: "" }],
                  }))
                }
              >
                Add Business Unit
              </Button>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-3">
              {data.invites.map((invite, index) => (
                <div key={`${invite.email}-${index}`} className="grid gap-3 md:grid-cols-2">
                  <Input
                    placeholder="Email"
                    value={invite.email}
                    onChange={(event) =>
                      setData((prev) => ({
                        ...prev,
                        invites: prev.invites.map((item, idx) =>
                          idx === index ? { ...item, email: event.target.value } : item,
                        ),
                      }))
                    }
                  />
                  <select
                    value={invite.role}
                    onChange={(event) =>
                      setData((prev) => ({
                        ...prev,
                        invites: prev.invites.map((item, idx) =>
                          idx === index ? { ...item, role: event.target.value } : item,
                        ),
                      }))
                    }
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
                  >
                    {roles.map((role) => (
                      <option key={role} value={role} className="text-black">{role}</option>
                    ))}
                  </select>
                </div>
              ))}
              <Button
                variant="secondary"
                onClick={() => setData((prev) => ({ ...prev, invites: [...prev.invites, { email: "", role: "CCO" }] }))}
              >
                Add Invite
              </Button>
              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={handleInvite}>Send Invitations</Button>
                <Button variant="ghost" onClick={handleSkip}>Skip for now</Button>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-foreground">Slack</p>
                <p className="text-xs text-muted">Paste webhook URL and test.</p>
                <div className="mt-3 flex flex-col gap-3 md:flex-row">
                  <Input
                    placeholder="Slack webhook URL"
                    value={data.slackWebhook}
                    onChange={(event) => setData((prev) => ({ ...prev, slackWebhook: event.target.value }))}
                  />
                  <Button variant="secondary" onClick={handleSlackTest}>Test Slack</Button>
                </div>
              </div>
              {["Microsoft Teams", "ServiceNow", "JIRA"].map((name) => (
                <div key={name} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold text-foreground">{name}</p>
                  <span className="mt-2 inline-flex rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-muted">Coming soon</span>
                </div>
              ))}
              <Button variant="ghost" onClick={handleSkip}>Set up later in Settings</Button>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="flex items-center justify-between">
              <Button variant="secondary" onClick={handleBack}>Back</Button>
              <Button onClick={handleFinish}>Finish Setup</Button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <Button variant="secondary" onClick={handleBack} disabled={step === 0}>Back</Button>
              <div className="flex gap-2">
                {step > 1 ? <Button variant="ghost" onClick={handleSkip}>Skip</Button> : null}
                <Button onClick={handleNext}>Continue</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}



