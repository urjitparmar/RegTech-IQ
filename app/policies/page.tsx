import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { policies } from "@/lib/mock-data";

export default function PoliciesPage() {
  return (
    <AppShell
      title="Policies"
      description="Track policy lifecycle status, versioning, and readiness against incoming regulatory change."
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {policies.map((policy) => (
          <Card key={policy.id}>
            <CardHeader>
              <CardTitle className="text-xl">{policy.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted">
              <p>{policy.content}</p>
              <p>Status: {policy.status}</p>
              <p>Version: {policy.version}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
