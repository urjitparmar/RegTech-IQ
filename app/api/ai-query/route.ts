import { auditLog } from "@/lib/audit";

const SYSTEM_PROMPT =
  "You are a regulatory compliance expert assistant. You have access to a database of financial regulations. Answer the user's compliance questions based on the provided regulations data. Always cite which specific regulations you're referencing. Be concise but thorough. Format your response clearly.";

export async function POST(request: Request) {
  const { query, regulations, history } = (await request.json()) as {
    query?: string;
    regulations?: unknown[];
    history?: { role: "user" | "assistant"; content: string }[];
  };

  await auditLog("ai_query_made", "regulation", "ai-query", {
    query_preview: (query ?? "").slice(0, 200),
  });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    const fallback = `Claude is not configured. Provide ANTHROPIC_API_KEY to enable AI responses.\n\nBased on the available mock regulations, key topics include: ${Array.isArray(regulations) ? regulations.slice(0, 3).map((item: any) => item.title).join(", ") : "Regulatory updates"}.`;
    return new Response(fallback, { headers: { "Content-Type": "text/plain" } });
  }

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 800,
      system: SYSTEM_PROMPT,
      messages: [
        ...(history ?? []),
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `User query: ${query ?? ""}\n\nRegulations dataset:\n${JSON.stringify(regulations ?? [], null, 2)}`,
            },
          ],
        },
      ],
      stream: true,
    }),
  });

  if (!response.body) {
    return new Response("No response from Claude.", { status: 500 });
  }

  const reader = response.body.getReader();
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
