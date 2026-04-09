"use client";

import { useEffect, useState } from "react";
import { getModelsStatus } from "@/lib/api";
import type { ModelsStatus } from "@/types/magi";

interface StatusBarProps {
  hasResult?: boolean;
  durationMs?: number;
}

export default function StatusBar({ hasResult, durationMs }: StatusBarProps) {
  const [status, setStatus] = useState<ModelsStatus | null>(null);

  useEffect(() => {
    getModelsStatus()
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  const ollama = status?.providers.find((p) => p.name === "ollama");
  const healthy = ollama?.status === "healthy";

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

      {/* Last run duration (only when there's a fresh result) */}
      {hasResult && durationMs !== undefined && (
        <>
          <span className="text-magi-border/60">·</span>
          <span className="text-magi-dim/40">
            last run {durationMs}ms
          </span>
        </>
      )}
    </div>
  );
}
