import { NextResponse } from "next/server";
import { auditLog } from "@/lib/audit";
import { updateTaskStatus } from "@/lib/server/backend";
import type { ComplianceTaskStatus } from "@/lib/types";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  const body = (await request.json()) as { status?: ComplianceTaskStatus };
  if (!body.status) {
    return NextResponse.json({ message: "status must be provided." }, { status: 400 });
  }

  const task = await updateTaskStatus(params.id, body.status);
  if (!task) {
    return NextResponse.json({ message: "Task not found." }, { status: 404 });
  }

  await auditLog(
    body.status === "DONE" ? "task_completed" : "task_status_changed",
    "task",
    params.id,
    { status: body.status },
  );

  return NextResponse.json(task);
}
