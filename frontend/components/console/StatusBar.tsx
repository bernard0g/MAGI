"use client";

import { useEffect, useState } from "react";
import { getModelsStatus } from "@/lib/api";
import type { ModelsStatus } from "@/types/magi";

function formatTokens(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

interface StatusBarProps {
  hasResult?: boolean;
  durationMs?: number;
  totalTokens?: number | null;
}

export default function StatusBar({ hasResult, durationMs, totalTokens }: StatusBarProps) {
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

  const ollama = status?.providers.find((p) => p.name.startsWith("ollama"));
  const healthy = ollama?.status === "healthy";

  const modeLabel = ollama?.name === "ollama-cloud" ? "CLOUD" : "LOCAL";

  return (
    <div className="flex items-center gap-3 px-4 py-1.5 bg-magi-surface border-b border-magi-border font-mono text-[10px] text-magi-dim/60 overflow-x-auto whitespace-nowrap">
      {/* Health dot */}
      <div className="flex items-center gap-1.5">
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${healthy ? "bg-magi-approve" : "bg-magi-cas"}`}
          style={healthy ? { boxShadow: "0 0 4px #23863680" } : undefined}
        />
        <span className={healthy ? "text-magi-dim/50" : "text-magi-cas/80"}>
          {healthy ? "OPERATIONAL" : "DEGRADED"}
        </span>
      </div>

      {/* Ollama mode */}
      {ollama && (
        <>
          <span className="text-magi-border/60">·</span>
          <span className="text-magi-dim/40">{modeLabel}</span>
        </>
      )}

      {/* Last run duration + tokens */}
      {hasResult && durationMs !== undefined && (
        <>
          <span className="text-magi-border/60">·</span>
          <span className="text-magi-dim/40">
            last run {(durationMs / 1000).toFixed(1)}s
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
