import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RiskMatrixPage() {
  return (
    <AppShell
      title="Risk Matrix"
      description="Cross-map regulatory exposure against risk severity and operational readiness for rapid prioritization."
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Risk matrix workspace</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted">
          This placeholder section is ready for a future risk heatmap and cross-jurisdiction scoring model.
        </CardContent>
      </Card>
    </AppShell>
  );
}
