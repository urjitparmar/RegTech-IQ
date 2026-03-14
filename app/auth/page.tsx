import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AuthLandingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle className="text-4xl">RegTech IQ access</CardTitle>
          <CardDescription>
            Choose a demo entry point for the auth flow scaffold.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Link href="/auth/login">
            <Button>Login</Button>
          </Link>
          <Link href="/auth/signup">
            <Button variant="secondary">Sign up</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
