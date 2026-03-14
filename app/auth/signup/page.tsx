"use client";

import Link from "next/link";
import { Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase";

const roles = [
  "Chief Compliance Officer",
  "Compliance Analyst",
  "Legal Counsel",
  "Risk Manager",
] as const;

const jurisdictions = ["US", "UK", "EU", "SG", "AU"] as const;

export default function SignupPage() {
  const router = useRouter();
  const [organization, setOrganization] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<(typeof roles)[number]>(roles[0]);
  const [selectedJurisdictions, setSelectedJurisdictions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleJurisdiction = (value: string) => {
    setSelectedJurisdictions((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
  };

  const handleSignup = async () => {
    if (!organization || !fullName || !email || !password) {
      toast.error("Complete all required fields.");
      return;
    }
    if (!selectedJurisdictions.length) {
      toast.error("Select at least one jurisdiction.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            organization,
            fullName,
            role,
            jurisdictions: selectedJurisdictions,
          },
        },
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Account created. Check your email to confirm.");
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0f1e] px-6">
      <Card className="w-full max-w-xl border-white/10 bg-[#111827]">
        <CardContent className="space-y-6 p-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-2 text-foreground">
              <Shield className="h-6 w-6 text-accent-green" />
              <span className="font-serif text-2xl">RegTech IQ</span>
            </div>
            <p className="text-sm text-muted">Create a new compliance workspace.</p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <Input
              placeholder="Organization name"
              value={organization}
              onChange={(event) => setOrganization(event.target.value)}
              className="border-white/10 bg-white/5"
            />
            <Input
              placeholder="Full name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="border-white/10 bg-white/5"
            />
          </div>
          <Input
            placeholder="Work email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="border-white/10 bg-white/5"
          />
          <Input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="border-white/10 bg-white/5"
          />
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as (typeof roles)[number])}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-foreground"
          >
            {roles.map((item) => (
              <option key={item} value={item} className="text-black">
                {item}
              </option>
            ))}
          </select>

          <div>
            <p className="text-sm font-semibold text-foreground">Jurisdiction interest</p>
            <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted">
              {jurisdictions.map((item) => (
                <label key={item} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedJurisdictions.includes(item)}
                    onChange={() => toggleJurisdiction(item)}
                    className="h-4 w-4 rounded border-white/20 bg-white/5"
                  />
                  {item}
                </label>
              ))}
            </div>
          </div>

          <Button className="w-full" onClick={handleSignup} disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </Button>

          <p className="text-center text-sm text-muted">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-accent-blue">
              Login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
