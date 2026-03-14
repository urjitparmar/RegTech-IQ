import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function TaskForm() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Create compliance task</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input placeholder="Task title" />
        <Textarea placeholder="Describe the remediation or review work required" />
        <div className="grid gap-4 md:grid-cols-2">
          <Input placeholder="Assign to" />
          <Input placeholder="Due date" />
        </div>
        <Button variant="secondary">Save draft task</Button>
      </CardContent>
    </Card>
  );
}
