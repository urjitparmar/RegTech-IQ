import { NextResponse } from "next/server";
import { Resend } from "resend";

const defaultFrom = process.env.RESEND_FROM_EMAIL || "RegTech IQ <no-reply@regtechiq.com>";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }
  return new Resend(apiKey);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const invites: Array<{ email: string; role: string }> = body.invites ?? [];
  const organizationName = body.organizationName ?? "RegTech IQ";

  if (!invites.length) {
    return NextResponse.json({ error: "No invites provided" }, { status: 400 });
  }

  try {
    const resend = getResendClient();
    const results = [];

    for (const invite of invites) {
      if (!invite.email) continue;
      const html = `
        <div style="font-family: Arial, sans-serif; background: #0a0f1e; color: #e2e8f0; padding: 24px;">
          <h2 style="color:#ffffff;">You're invited to ${organizationName}</h2>
          <p>You have been invited to RegTech IQ as ${invite.role}.</p>
          <p>Use the signup link to get started:</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/auth/signup" style="display:inline-block;background:#00e5b0;color:#0a0f1e;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:600;">Accept Invite</a>
        </div>
      `;
      const response = await resend.emails.send({
        from: defaultFrom,
        to: invite.email,
        subject: "You're invited to RegTech IQ",
        html,
      });
      results.push(response);
    }

    return NextResponse.json({ sent: results.length });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invite delivery failed" },
      { status: 500 },
    );
  }
}
