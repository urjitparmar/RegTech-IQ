import { NextResponse } from "next/server";
import { createTasksFromAlerts, markAlertsRead } from "@/lib/server/backend";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    ids?: string[];
    action?: "mark-read" | "create-tasks";
  };

  if (!Array.isArray(body.ids) || body.ids.length === 0) {
    return NextResponse.json({ message: "ids must be a non-empty array." }, { status: 400 });
  }

  if (body.action === "mark-read") {
    const alerts = await markAlertsRead(body.ids);
    return NextResponse.json({ alerts });
  }

  if (body.action === "create-tasks") {
    const tasks = await createTasksFromAlerts(body.ids);
    return NextResponse.json({ tasks });
  }

  return NextResponse.json({ message: "Unsupported action." }, { status: 400 });
}
