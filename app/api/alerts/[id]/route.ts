import { NextResponse } from "next/server";
import { auditLog } from "@/lib/audit";
import { dismissAlert, updateAlertRead } from "@/lib/server/backend";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  const body = (await request.json()) as { isRead?: boolean };
  if (typeof body.isRead !== "boolean") {
    return NextResponse.json({ message: "isRead must be provided." }, { status: 400 });
  }
  const alert = await updateAlertRead(params.id, body.isRead);
  if (!alert) {
    return NextResponse.json({ message: "Alert not found." }, { status: 404 });
  }
  return NextResponse.json(alert);
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } },
) {
  await dismissAlert(params.id);
  await auditLog("alert_dismissed", "alert", params.id);
  return NextResponse.json({ success: true });
}
