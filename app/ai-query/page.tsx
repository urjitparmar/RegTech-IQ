"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Bot, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppShellStore } from "@/lib/app-store";
import { regulations as mockRegulations } from "@/lib/mock-data";
import type { Regulation } from "@/lib/types";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Regulation[];
  riskLevel?: string;
  followUps?: string[];
};

const suggestedQueries = [
  "What are the most urgent compliance deadlines in the next 30 days?",
  "Summarize all HIGH risk regulations from the EU this month",
  "Which regulations require policy updates to our AML procedures?",
  "Compare SEC and FCA requirements for client disclosure",
  "What DORA requirements affect our ICT risk management?",
  "Show me all regulations related to crypto and digital assets",
];

export default function AIQueryPage() {
  const aiQueryInput = useAppShellStore((state) => state.aiQueryInput);
  const setAiQueryInput = useAppShellStore((state) => state.setAiQueryInput);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const regulationTitles = useMemo(
    () => mockRegulations.map((regulation) => regulation.title),
    [],
  );

  const detectSources = (text: string) =>
    mockRegulations.filter((regulation) => text.includes(regulation.title));

  const detectRisk = (text: string) => {
    if (text.includes("HIGH")) return "HIGH";
    if (text.includes("MEDIUM")) return "MEDIUM";
    if (text.includes("LOW")) return "LOW";
    return undefined;
  };

  const detectFollowUps = (text: string) => {
    const lines = text.split("\n").map((line) => line.trim());
    const followUps = lines.filter((line) => line.startsWith("Follow-up:"));
    if (followUps.length) {
      return followUps.map((line) => line.replace("Follow-up:", "").trim());
    }
    return [
      "Which regulations should we prioritize this week?",
      "Summarize the highest-risk requirements for our banking operations",
    ];
  };

  const sendQuery = async (query: string) => {
    if (!query.trim()) return;
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: query.trim(),
    };
    const assistantMessage: ChatMessage = {
      id: `assistant-${Date.now()}`,
      role: "assistant",
      content: "",
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setAiQueryInput("");
    setIsLoading(true);
    toast.success("Query sent to Claude.");

    try {
      const response = await fetch("/api/ai-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          regulations: mockRegulations,
          history: messages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        }),
      });

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let accumulated = "";

      while (!done) {
        const result = await reader.read();
        done = result.done;
        accumulated += decoder.decode(result.value || new Uint8Array(), { stream: true });
        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantMessage.id
              ? {
                  ...message,
                  content: accumulated,
                  sources: detectSources(accumulated),
                  riskLevel: detectRisk(accumulated),
                  followUps: detectFollowUps(accumulated),
                }
              : message,
          ),
        );
      }
    } catch (error) {
      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantMessage.id
            ? {
                ...message,
                content:
                  "Unable to reach Claude right now. Please try again or set ANTHROPIC_API_KEY.",
              }
            : message,
        ),
      );
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      }, 50);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && event.ctrlKey) {
      void sendQuery(aiQueryInput);
    }
  };

  const handleSuggestedClick = (text: string) => {
    setAiQueryInput(text);
    void sendQuery(text);
  };

  useEffect(() => {
    const id = window.setTimeout(() => setIsBooting(false), 400);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <AppShell
      title="AI Query"
      description="Natural language search across regulations with Claude-powered summaries and citations."
    >
      <div className="mx-auto w-full max-w-3xl space-y-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-green">
            RegTech IQ
          </p>
          <h2 className="mt-3 text-4xl font-semibold text-foreground">
            Ask anything about your regulations
          </h2>
          <p className="mt-2 text-sm text-muted">
            Powered by Claude AI  query your entire regulatory universe in plain English
          </p>
        </div>

        {messages.length === 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {isBooting
              ? Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={`ai-skeleton-${index}`} className="h-20" />
                ))
              : suggestedQueries.map((query) => (
                  <button
                    key={query}
                    onClick={() => handleSuggestedClick(query)}
                    className="rounded-2xl border border-white/5 bg-[#111827] p-4 text-left text-sm text-muted transition hover:border-accent-green/40 hover:text-foreground"
                  >
                    {query}
                  </button>
                ))}
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-7 ${
                    message.role === "user"
                      ? "bg-accent-green/90 text-black"
                      : "border border-white/5 bg-[#111827] text-foreground"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted">
                        <Sparkles className="h-4 w-4 text-accent-green" />
                        Claude response
                      </div>
                      <p className="text-sm text-muted">{message.content}</p>
                      {message.sources?.length ? (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                            Sources
                          </p>
                          <ul className="mt-2 space-y-1 text-xs text-accent-blue">
                            {message.sources.map((source) => (
                              <li key={source.id}>{source.title}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {message.riskLevel ? (
                        <div className="text-xs text-muted">
                          Risk level indicator:{" "}
                          <span className="font-semibold text-foreground">{message.riskLevel}</span>
                        </div>
                      ) : null}
                      {message.followUps?.length ? (
                        <div className="flex flex-wrap gap-2">
                          {message.followUps.map((followUp) => (
                            <button
                              key={followUp}
                              onClick={() => handleSuggestedClick(followUp)}
                              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted hover:text-foreground"
                            >
                              {followUp}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span>{message.content}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading ? (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-white/5 bg-[#111827] px-4 py-3 text-sm text-muted">
                  <Bot className="h-4 w-4 text-accent-green" />
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-accent-green" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-accent-green [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-accent-green [animation-delay:300ms]" />
                  </span>
                </div>
              </div>
            ) : null}
            <div ref={scrollRef} />
          </div>
        )}

        <div className="rounded-2xl border border-white/5 bg-[#111827] p-4">
          <div className="flex flex-col gap-3 md:flex-row">
            <Input
              placeholder="e.g. What SEC regulations affect our trading desk this quarter?"
              value={aiQueryInput}
              onChange={(event) => setAiQueryInput(event.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 border-white/10 bg-white/5"
            />
            <Button onClick={() => sendQuery(aiQueryInput)}>
              Send
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted">Shortcut: Ctrl+Enter to send</p>
        </div>
      </div>
    </AppShell>
  );
}
