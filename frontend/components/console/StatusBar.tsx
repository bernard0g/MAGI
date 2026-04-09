"use client";

import { useEffect, useState } from "react";
import { getModelsStatus } from "@/lib/api";
import type { ModelsStatus } from "@/types/magi";

interface StatusBarProps {
  runId?: string;
  durationMs?: number;
}

export default function StatusBar({ runId, durationMs }: StatusBarProps) {
  const [status, setStatus] = useState<ModelsStatus | null>(null);

  useEffect(() => {
    getModelsStatus()
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  const ollama = status?.providers.find((p) => p.name === "ollama");
  const healthy = ollama?.status === "healthy";

  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-magi-surface border-b border-magi-border font-mono text-[11px] text-magi-dim overflow-x-auto whitespace-nowrap">
      {/* System status */}
      <div className="flex items-center gap-1.5">
        <span className={`w-1.5 h-1.5 rounded-full ${healthy ? "bg-magi-approve" : "bg-magi-cas"} animate-pulse`} />
        <span>MAGI SYSTEM {healthy ? "OPERATIONAL" : "DEGRADED"}</span>
      </div>

      <span className="text-magi-border">│</span>

      {/* Ollama */}
      <div className="flex items-center gap-1.5">
        <span className="text-magi-dim">OLLAMA:</span>
        <span className={healthy ? "text-magi-approve" : "text-magi-cas"}>
          {ollama?.status?.toUpperCase() ?? "UNKNOWN"}
        </span>
      </div>

      {/* Model */}
      {status?.agent_model_map && (
        <>
          <span className="text-magi-border">│</span>
          <span className="text-magi-dim">
            MODEL: <span className="text-magi-mel">{status.agent_model_map.melchior}</span>
          </span>
        </>
      )}

      {/* Routing mode */}
      {status?.routing_mode && (
        <>
          <span className="text-magi-border">│</span>
          <span className="text-magi-dim">
            ROUTING: <span className="text-magi-bal">{status.routing_mode.toUpperCase()}</span>
          </span>
        </>
      )}

      {/* Last run info */}
      {runId && (
        <>
          <span className="text-magi-border">│</span>
          <span>RUN: {runId.slice(0, 8)}...</span>
          {durationMs !== undefined && <span>({durationMs}ms)</span>}
        </>
      )}

      <span className="ml-auto text-magi-border">
        {new Date().toISOString().slice(0, 19).replace("T", " ")} UTC
      </span>
    </div>
  );
}
