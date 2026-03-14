import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { title, summary } = (await request.json()) as {
    title?: string;
    summary?: string;
  };

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      summary:
        summary ??
        "Summary unavailable. Provide ANTHROPIC_API_KEY to enable AI-generated summaries.",
    });
  }

  const prompt = `Summarize this regulation in 2-3 sentences for a compliance team. Title: ${title ?? ""}. Summary: ${summary ?? ""}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 160,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    return NextResponse.json(
      { summary: "AI summary failed. Please try again later." },
      { status: 200 },
    );
  }

  const data = (await response.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text =
    data.content?.find((item) => item.type === "text")?.text ??
    "Summary unavailable.";

  return NextResponse.json({ summary: text });
}
