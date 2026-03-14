import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ImpactScoringPage() {
  return (
    <AppShell
      title="Impact Scoring"
      description="Estimate the operational and policy impact of new regulatory change before assigning remediation work."
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Impact scoring engine</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted">
          This placeholder section is ready for weighted scoring, control dependency mapping, and business-impact assessment.
        </CardContent>
      </Card>
    </AppShell>
  );
}
