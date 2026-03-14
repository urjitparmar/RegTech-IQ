import { NextResponse } from "next/server";
import { auditLog } from "@/lib/audit";
import { getRegulationDetail, updateRegulationRead } from "@/lib/server/backend";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const regulation = await getRegulationDetail(params.id);
  if (!regulation) {
    return NextResponse.json({ message: "Regulation not found." }, { status: 404 });
  }

  await auditLog("regulation_viewed", "regulation", params.id, {
    title: regulation.title,
  });

  return NextResponse.json(regulation);
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  const body = (await request.json()) as { isRead?: boolean };
  if (typeof body.isRead !== "boolean") {
    return NextResponse.json({ message: "isRead must be provided." }, { status: 400 });
  }

  const regulation = await updateRegulationRead(params.id, body.isRead);
  if (!regulation) {
    return NextResponse.json({ message: "Regulation not found." }, { status: 404 });
  }

  await auditLog("regulation_viewed", "regulation", params.id, {
    read_state: body.isRead,
  });

  return NextResponse.json(regulation);
}
