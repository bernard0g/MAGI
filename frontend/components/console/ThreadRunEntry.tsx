"use client";

import AgentGrid from "@/components/console/AgentGrid";
import ArbitrationPanel from "@/components/console/ArbitrationPanel";
import type { RunDetail } from "@/types/magi";

interface Props {
  run: RunDetail;
  index: number;
}

export default function ThreadRunEntry({ run, index }: Props) {
  const ts = run.created_at
    ? new Date(run.created_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="mb-8 border-b border-magi-border/30 pb-8 last:border-0 last:pb-0">
      {/* ── User prompt ─────────────────────────────────────────────────── */}
      <div className="flex items-start gap-2 mb-4">
        <span className="font-mono text-[10px] text-magi-dim mt-0.5 tracking-widest flex-shrink-0">
          #{index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-[10px] tracking-widest text-magi-dim uppercase">
              Query
            </span>
            {ts && (
              <span className="text-[10px] text-magi-dim/50">{ts}</span>
            )}
          </div>
          <p className="text-sm text-magi-text font-mono leading-relaxed whitespace-pre-wrap break-words">
            {run.prompt}
          </p>
        </div>
      </div>

      {/* ── Agent responses ──────────────────────────────────────────────── */}
      <div className="mb-4">
        <p className="font-mono text-[10px] text-magi-dim tracking-widest mb-2.5 uppercase">
          Agent Responses
        </p>
        <AgentGrid agents={run.agents} loading={false} />
      </div>

      {/* ── Arbitration ─────────────────────────────────────────────────── */}
      <div>
        <p className="font-mono text-[10px] text-magi-dim tracking-widest mb-2.5 uppercase">
          Arbitration Result
        </p>
        <ArbitrationPanel
          arbiter={run.arbiter}
          loading={false}
          durationMs={run.duration_ms}
        />
      </div>
    </div>
  );
}
