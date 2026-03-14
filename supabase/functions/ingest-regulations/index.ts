// @ts-nocheck
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type FeedConfig = {
  name: string;
  jurisdiction: string;
  regulator: string;
  url: string;
};

type FeedItem = {
  title: string;
  url: string;
  publishedDate: string;
  description: string;
  jurisdiction: string;
  regulator: string;
  sourceName: string;
};

type ClassificationResult = {
  risk_level: "HIGH" | "MEDIUM" | "LOW";
  category: string;
  summary: string;
  obligations: Array<{
    text: string;
    type: "must" | "shall" | "required" | "prohibited";
    affected_functions: string[];
  }>;
  jurisdiction_confirmed: string;
  regulator_confirmed: string;
};

const FEEDS: FeedConfig[] = [
  {
    name: "SEC EDGAR",
    jurisdiction: "US",
    regulator: "SEC",
    url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcurrent&type=&dateb=&owner=include&count=40&search_text=&output=atom",
  },
  {
    name: "FCA News",
    jurisdiction: "UK",
    regulator: "FCA",
    url: "https://www.fca.org.uk/news/rss.xml",
  },
  {
    name: "ECB Press",
    jurisdiction: "EU",
    regulator: "ECB",
    url: "https://www.ecb.europa.eu/rss/press.html",
  },
  {
    name: "ESMA News",
    jurisdiction: "EU",
    regulator: "ESMA",
    url: "https://www.esma.europa.eu/press-news/esma-news/rss",
  },
  {
    name: "CFTC Press Releases",
    jurisdiction: "US",
    regulator: "CFTC",
    url: "https://www.cftc.gov/rss/pressreleases.xml",
  },
  {
    name: "FINRA Rules and Guidance",
    jurisdiction: "US",
    regulator: "FINRA",
    url: "https://www.finra.org/rules-guidance/rss",
  },
];

const ANTHROPIC_SYSTEM =
  "You are a regulatory classification expert. Analyze this regulatory document and return ONLY valid JSON.";

function textContent(node: Element | null | undefined, selectors: string[]) {
  for (const selector of selectors) {
    const match = node?.querySelector(selector);
    if (match?.textContent?.trim()) {
      return match.textContent.trim();
    }
  }
  return "";
}

function parseFeed(xml: string, config: FeedConfig): FeedItem[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "application/xml");

  const atomEntries = Array.from(doc.querySelectorAll("entry"));
  if (atomEntries.length > 0) {
    return atomEntries.map((entry) => ({
      title: textContent(entry, ["title"]),
      url: entry.querySelector("link")?.getAttribute("href") ?? "",
      publishedDate: textContent(entry, ["updated", "published"]),
      description: textContent(entry, ["summary", "content"]),
      jurisdiction: config.jurisdiction,
      regulator: config.regulator,
      sourceName: config.name,
    }));
  }

  return Array.from(doc.querySelectorAll("item")).map((item) => ({
    title: textContent(item, ["title"]),
    url: textContent(item, ["link"]),
    publishedDate: textContent(item, ["pubDate", "dc|date"]),
    description: textContent(item, ["description", "content"]),
    jurisdiction: config.jurisdiction,
    regulator: config.regulator,
    sourceName: config.name,
  }));
}

async function classifyRegulation(apiKey: string, item: FeedItem): Promise<ClassificationResult> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 700,
      system: ANTHROPIC_SYSTEM,
      messages: [
        {
          role: "user",
          content: `Classify this regulation: ${item.title}\n\n${item.description}\n\nReturn JSON: {risk_level: 'HIGH'|'MEDIUM'|'LOW', category: string, summary: string (2 sentences max), obligations: [{text: string, type: 'must'|'shall'|'required'|'prohibited', affected_functions: string[]}], jurisdiction_confirmed: string, regulator_confirmed: string}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Anthropic request failed with status ${response.status}`);
  }

  const payload = await response.json();
  const rawText = payload?.content?.find((entry: { type: string; text?: string }) => entry.type === "text")?.text ?? "{}";
  return JSON.parse(rawText) as ClassificationResult;
}

function fallbackClassification(item: FeedItem): ClassificationResult {
  return {
    risk_level: "MEDIUM",
    category: "Banking",
    summary: item.description.slice(0, 240) || `${item.title} requires manual compliance review.`,
    obligations: [],
    jurisdiction_confirmed: item.jurisdiction,
    regulator_confirmed: item.regulator,
  };
}

serve(async () => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY") ?? "";
  const defaultOrganizationId = Deno.env.get("DEFAULT_ORGANIZATION_ID") ?? null;

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: "Supabase environment variables are missing." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const results: Array<{ source: string; processed: number; skipped: number; errors: string[] }> = [];
  let processedTotal = 0;

  for (const feed of FEEDS) {
    const sourceResult = { source: feed.name, processed: 0, skipped: 0, errors: [] as string[] };

    if (processedTotal >= 100) {
      results.push(sourceResult);
      continue;
    }

    try {
      const response = await fetch(feed.url, { headers: { Accept: "application/xml,text/xml,application/atom+xml" } });
      if (!response.ok) {
        throw new Error(`Feed request failed with status ${response.status}`);
      }

      const xml = await response.text();
      const items = parseFeed(xml, feed).filter((item) => item.title && item.url).slice(0, 100 - processedTotal);

      for (const item of items) {
        const { data: existing } = await supabase
          .from("regulations")
          .select("id")
          .eq("source_url", item.url)
          .maybeSingle();

        if (existing) {
          sourceResult.skipped += 1;
          continue;
        }

        let classification = fallbackClassification(item);
        let manualReviewRequired = false;

        if (anthropicKey) {
          try {
            classification = await classifyRegulation(anthropicKey, item);
          } catch (error) {
            manualReviewRequired = true;
            sourceResult.errors.push(`${item.title}: ${error instanceof Error ? error.message : "classification failed"}`);
          }
        } else {
          manualReviewRequired = true;
        }

        const { data: sourceRow } = await supabase
          .from("data_sources")
          .select("id, items_fetched_total")
          .eq("url", feed.url)
          .maybeSingle();

        const insertPayload = {
          title: item.title,
          summary: classification.summary,
          jurisdiction: classification.jurisdiction_confirmed || item.jurisdiction,
          regulator: classification.regulator_confirmed || item.regulator,
          risk_level: classification.risk_level,
          category: classification.category,
          effective_date: null,
          published_date: item.publishedDate ? new Date(item.publishedDate).toISOString() : new Date().toISOString(),
          source_url: item.url,
          is_read: false,
          organization_id: defaultOrganizationId,
          data_source_id: sourceRow?.id ?? null,
          manual_review_required: manualReviewRequired,
          ingested_at: new Date().toISOString(),
        };

        const { data: insertedRegulation, error: insertError } = await supabase
          .from("regulations")
          .insert(insertPayload)
          .select("id")
          .maybeSingle();

        if (insertError || !insertedRegulation) {
          sourceResult.errors.push(`${item.title}: ${insertError?.message ?? "insert failed"}`);
          continue;
        }

        if (classification.obligations.length > 0) {
          await supabase.from("regulatory_obligations").insert(
            classification.obligations.map((obligation) => ({
              regulation_id: insertedRegulation.id,
              obligation_text: obligation.text,
              obligation_type: obligation.type,
              deadline_type: "ongoing",
              affected_functions: obligation.affected_functions,
              extracted_by_ai: !manualReviewRequired,
            })),
          );
        }

        if (classification.risk_level === "HIGH") {
          await supabase.from("alerts").insert({
            regulation_id: insertedRegulation.id,
            organization_id: defaultOrganizationId,
            title: `High-risk update: ${item.title}`,
            message: classification.summary,
            is_read: false,
            severity: "HIGH",
          });

          if (appUrl) {
            const headers = webhookSecret
              ? { "Content-Type": "application/json", "x-webhook-secret": webhookSecret }
              : { "Content-Type": "application/json" };

            await fetch(`${appUrl}/api/notifications/urgent-alert`, {
              method: "POST",
              headers,
              body: JSON.stringify({
                regulationId: insertedRegulation.id,
                organizationId: defaultOrganizationId,
              }),
            });

            await fetch(`${appUrl}/api/notifications/slack`, {
              method: "POST",
              headers,
              body: JSON.stringify({
                regulationId: insertedRegulation.id,
                organizationId: defaultOrganizationId,
              }),
            });
          }
        }

        if (sourceRow?.id) {
          await supabase
            .from("data_sources")
            .update({
              last_fetched_at: new Date().toISOString(),
              items_fetched_total: (sourceRow.items_fetched_total ?? 0) + 1,
            })
            .eq("id", sourceRow.id);
        }

        processedTotal += 1;
        sourceResult.processed += 1;
      }
    } catch (error) {
      sourceResult.errors.push(error instanceof Error ? error.message : "feed ingestion failed");
    }

    results.push(sourceResult);
  }

  return new Response(
    JSON.stringify({
      processedTotal,
      results,
    }),
    {
      headers: { "Content-Type": "application/json" },
    },
  );
});



