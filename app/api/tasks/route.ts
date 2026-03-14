import { NextResponse } from "next/server";
import { auditLog } from "@/lib/audit";
import { createTask, listTasks } from "@/lib/server/backend";
import type { CreateTaskInput } from "@/lib/types";

export async function GET() {
  const data = await listTasks();
  await auditLog("task_viewed", "task", "tasks-board", {
    result_count: data.tasks.length,
  });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<CreateTaskInput>;

  if (!body.title || !body.regulationId || !body.assignedTo || !body.dueDate || !body.priority) {
    return NextResponse.json(
      { message: "title, regulationId, assignedTo, dueDate, and priority are required." },
      { status: 400 },
    );
  }

  const task = await createTask({
    title: body.title,
    description: body.description ?? "",
    regulationId: body.regulationId,
    assignedTo: body.assignedTo,
    dueDate: body.dueDate,
    priority: body.priority,
    status: body.status,
  });

  if (task?.id) {
    await auditLog("task_created", "task", task.id, {
      title: task.title,
      regulation_id: task.regulationId,
      status: task.status,
    });
  }

  return NextResponse.json(task, { status: 201 });
}
