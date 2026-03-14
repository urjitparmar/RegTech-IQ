"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Shield, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const stats = [
  { label: "Events/year", value: "200K+" },
  { label: "Jurisdictions", value: "75+" },
  { label: "Signals/day", value: "550" },
  { label: "Accuracy", value: "98%" },
];

const features = [
  { title: "Real-time monitoring", text: "Track regulatory releases across 75+ jurisdictions." },
  { title: "AI classification", text: "Auto-tag risk, urgency, and business impact." },
  { title: "Natural language query", text: "Ask questions across your regulatory universe." },
  { title: "Task orchestration", text: "Route remediations to owners with deadlines." },
  { title: "Predictive impact", text: "Forecast upcoming rule changes and exposure." },
  { title: "Audit-ready trails", text: "Maintain evidence trails and regulator-ready reports." },
];

const pricing = [
  {
    name: "Starter",
    price: "$299/mo",
    description: "For emerging compliance teams and regional banks.",
    highlights: ["3 jurisdictions", "10 team members", "AI summaries"],
  },
  {
    name: "Professional",
    price: "$899/mo",
    description: "For multi-entity institutions managing complex obligations.",
    highlights: ["10 jurisdictions", "50 team members", "Workflow automation"],
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For global banks with bespoke integrations and SLAs.",
    highlights: ["Unlimited jurisdictions", "SSO + SCIM", "Dedicated support"],
  },
];

const jurisdictionGrid = [
  { flag: "🇺🇸", name: "United States", regulator: "SEC, FINRA, CFTC" },
  { flag: "🇬🇧", name: "United Kingdom", regulator: "FCA, PRA" },
  { flag: "🇪🇺", name: "European Union", regulator: "ECB, EBA" },
  { flag: "🇸🇬", name: "Singapore", regulator: "MAS" },
  { flag: "🇦🇺", name: "Australia", regulator: "APRA" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0f1e] text-foreground">
      <div className="mx-auto max-w-6xl px-6 pb-20 pt-8">
        <nav className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-foreground">
            <Shield className="h-6 w-6 text-accent-green" />
            <span className="font-serif text-xl">RegTech IQ</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
            <a href="#features" className="hover:text-foreground">
              Features
            </a>
            <a href="#pricing" className="hover:text-foreground">
              Pricing
            </a>
            <Link href="/auth/login" className="hover:text-foreground">
              Login
            </Link>
            <Link href="/auth/signup" className={buttonVariants({ variant: "default" })}>
              Get Started
            </Link>
          </div>
        </nav>

        <section className="mt-16 grid gap-10 lg:grid-cols-[1.2fr,0.8fr]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-accent-green/40 bg-accent-green/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-accent-green">
              <Sparkles className="h-4 w-4" />
              Live monitoring
            </div>
            <h1 className="mt-6 text-4xl font-semibold leading-tight text-foreground md:text-6xl">
              Navigate every regulation. Across every jurisdiction.
            </h1>
            <p className="mt-4 text-base text-muted md:text-lg">
              RegTech IQ continuously ingests over 30M pages of regulation, distills impact,
              and keeps your compliance team ahead of every supervisory update.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/auth/signup" className={buttonVariants({ variant: "default" })}>
              Start free trial
            </Link>
            <Link href="/dashboard" className={buttonVariants({ variant: "secondary" })}>
              View platform
            </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="rounded-3xl border border-white/10 bg-[#111827] p-8"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-accent-green">
              Signal intelligence
            </p>
            <h3 className="mt-3 text-2xl font-semibold text-foreground">
              Always-on compliance command center.
            </h3>
            <p className="mt-3 text-sm text-muted">
              Stream regulatory alerts, prioritize tasks, and surface AI-generated summaries
              across the jurisdictions that matter most to your institution.
            </p>
            <div className="mt-6 grid gap-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 px-4 py-3"
                >
                  <span className="text-sm text-muted">{stat.label}</span>
                  <span className="text-lg font-semibold text-foreground">{stat.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        <section id="features" className="mt-16">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-3xl font-semibold text-foreground">Features built for scale</h2>
            <p className="text-sm text-muted">
              Purpose-built for banking compliance, risk, and legal teams.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-white/5 bg-[#111827] p-5"
              >
                <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted">{feature.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-3xl border border-white/5 bg-[#111827] p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold text-foreground">Jurisdiction coverage</h2>
            <p className="text-sm text-muted">Flags and regulators tracked at launch.</p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jurisdictionGrid.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-4 rounded-2xl border border-white/5 bg-white/5 px-4 py-3"
              >
                <span className="text-2xl">{item.flag}</span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{item.name}</p>
                  <p className="text-xs text-muted">{item.regulator}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="pricing" className="mt-16">
          <h2 className="text-3xl font-semibold text-foreground">Pricing</h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {pricing.map((tier) => (
              <div
                key={tier.name}
                className="rounded-2xl border border-white/5 bg-[#111827] p-6"
              >
                <p className="text-sm uppercase tracking-[0.3em] text-muted">{tier.name}</p>
                <p className="mt-4 text-3xl font-semibold text-foreground">{tier.price}</p>
                <p className="mt-2 text-sm text-muted">{tier.description}</p>
                <ul className="mt-4 space-y-2 text-sm text-muted">
                  {tier.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
                <Link
                  href="/auth/signup"
                  className={`${buttonVariants({ variant: "default" })} mt-6 w-full`}
                >
                  Choose plan
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-3xl border border-white/10 bg-gradient-to-r from-[#111827] via-[#0a0f1e] to-[#111827] p-10 text-center">
          <h2 className="text-3xl font-semibold text-foreground">
            Start your free 14-day trial
          </h2>
          <p className="mt-3 text-sm text-muted">
            Bring your compliance team live in under an hour. No credit card required.
          </p>
          <Link
            href="/auth/signup"
            className={`${buttonVariants({ variant: "default" })} mt-6`}
          >
            Get started
          </Link>
        </section>

        <footer className="mt-16 border-t border-white/5 pt-6 text-xs text-muted">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span>RegTech IQ © 2026. All rights reserved.</span>
            <div className="flex gap-4">
              <Link href="/auth/login">Login</Link>
              <Link href="/dashboard">Platform</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
