"use client";

import { useEffect, useState } from "react";
import { getModelsStatus } from "@/lib/api";
import type { ModelsStatus } from "@/types/magi";

function formatTokens(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function formatModelName(model: string): string {
  // "google/gemini-2.5-flash" → "gemini-2.5-flash"
  const parts = model.split("/");
  return parts[parts.length - 1];
}

interface StatusBarProps {
  hasResult?: boolean;
  durationMs?: number;
  totalTokens?: number | null;
  routingMode?: string;
  modelUsed?: string;
}

export default function StatusBar({ hasResult, durationMs, totalTokens, routingMode, modelUsed }: StatusBarProps) {
  const [status, setStatus] = useState<ModelsStatus | null>(null);

  useEffect(() => {
    const check = () =>
      getModelsStatus()
        .then(setStatus)
        .catch(() => setStatus(null));
    check();
    const interval = setInterval(check, 30_000); // re-check every 30s
    return () => clearInterval(interval);
  }, []);

  // Determine provider health
  const activeProvider = status?.providers.find((p) => {
    if (status.routing_mode === "openrouter") return p.name === "openrouter";
    return p.name.startsWith("ollama");
  });
  const healthy = activeProvider?.status === "healthy";
  const noKey = activeProvider?.status === "no_key";

  // Provider label
  const providerLabel = routingMode?.toUpperCase() || status?.routing_mode?.toUpperCase() || "—";

  return (
    <div className="flex items-center gap-3 px-4 py-1.5 bg-magi-surface border-b border-magi-border font-mono text-[10px] text-magi-dim/60 overflow-x-auto whitespace-nowrap">
      {/* Health dot */}
      <div className="flex items-center gap-1.5">
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            healthy ? "bg-magi-approve" : noKey ? "bg-magi-bal" : "bg-magi-cas"
          }`}
          style={healthy ? { boxShadow: "0 0 4px #23863680" } : undefined}
        />
        <span className={healthy ? "text-magi-dim/50" : noKey ? "text-magi-bal/60" : "text-magi-cas/80"}>
          {healthy ? "OPERATIONAL" : noKey ? "NO API KEY" : "DEGRADED"}
        </span>
      </div>

      {/* Provider */}
      <span className="text-magi-border/60">·</span>
      <span className="text-magi-dim/40">{providerLabel}</span>

      {/* Model — show when we know it */}
      {modelUsed && (
        <>
          <span className="text-magi-border/60">·</span>
          <span className="text-magi-accent/50">{formatModelName(modelUsed)}</span>
        </>
      )}

      {/* Last run duration + tokens */}
      {hasResult && durationMs !== undefined && (
        <>
          <span className="text-magi-border/60">·</span>
          <span className="text-magi-dim/40">
            {(durationMs / 1000).toFixed(1)}s
          </span>
          {totalTokens != null && totalTokens > 0 && (
            <>
              <span className="text-magi-border/60">·</span>
              <span className="text-magi-dim/40">
                {formatTokens(totalTokens)} tokens
              </span>
            </>
          )}
        </>
      )}
    </div>
  );
}
