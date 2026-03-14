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

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (payload?: { email: string; password: string }) => {
    const loginEmail = payload?.email ?? email;
    const loginPassword = payload?.password ?? password;
    if (!loginEmail || !loginPassword) {
      toast.error("Enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Welcome back to RegTech IQ.");
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0f1e] px-6">
      <Card className="w-full max-w-md border-white/10 bg-[#111827]">
        <CardContent className="space-y-6 p-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-2 text-foreground">
              <Shield className="h-6 w-6 text-accent-green" />
              <span className="font-serif text-2xl">RegTech IQ</span>
            </div>
            <p className="text-sm text-muted">Sign in to continue to your compliance hub.</p>
          </div>

          <div className="space-y-3">
            <Input
              placeholder="Email"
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
          </div>

          <div className="space-y-3">
            <Button className="w-full" onClick={() => handleLogin()} disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() =>
                handleLogin({ email: "steward@yopmail.com", password: "Password123!" })
              }
              disabled={loading}
            >
              Demo Access
            </Button>
          </div>

          <p className="text-center text-sm text-muted">
            Need an account?{" "}
            <Link href="/auth/signup" className="text-accent-blue">
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
