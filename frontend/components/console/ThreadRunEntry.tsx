"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AgentGrid from "@/components/console/AgentGrid";
import ArbitrationPanel from "@/components/console/ArbitrationPanel";
import FinalAnswerCard from "@/components/console/FinalAnswerCard";
import type { RunDetail } from "@/types/magi";

interface Props {
  run: RunDetail;
  index: number;
}

export default function ThreadRunEntry({ run, index }: Props) {
  const [expanded, setExpanded] = useState(false);

  const ts = run.created_at
    ? new Date(run.created_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="mb-10 last:mb-0">
      {/* ── User message ─────────────────────────────────────────────────── */}
      <div className="flex items-start gap-3 mb-3">
        {/* Index pip */}
        <span className="font-mono text-[9px] text-magi-dim/50 mt-1 tracking-widest flex-shrink-0 w-5 text-right">
          {index + 1}
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-[9px] tracking-widest text-magi-dim/70 uppercase">You</span>
            {ts && (
              <span className="text-[9px] text-magi-dim/40">{ts}</span>
            )}
          </div>
          <p className="text-[15px] text-magi-text/85 leading-relaxed whitespace-pre-wrap break-words">
            {run.prompt}
          </p>
        </div>
      </div>

      {/* ── Final answer (always visible) ───────────────────────────────── */}
      {run.arbiter && (
        <div className="ml-8">
          <FinalAnswerCard arbiter={run.arbiter} durationMs={run.duration_ms} />

          {/* ── Deliberation toggle ───────────────────────────────────── */}
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1.5 mt-2 font-mono text-[10px] text-magi-dim/60 hover:text-magi-dim transition-colors"
          >
            <motion.span
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              style={{ display: "inline-block", lineHeight: 1 }}
            >
              ▾
            </motion.span>
            {expanded ? "Hide MAGI deliberation" : "Show MAGI deliberation"}
          </button>

          {/* ── Collapsible deliberation ──────────────────────────────── */}
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="deliberation"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                style={{ overflow: "hidden" }}
              >
                <div className="mt-4 space-y-4">
                  {/* Agent grid */}
                  <div>
                    <p className="font-mono text-[9px] text-magi-dim/50 tracking-widest mb-2 uppercase">
                      Agent Deliberation
                    </p>
                    <AgentGrid agents={run.agents} loading={false} />
                  </div>

                  {/* Full arbitration details */}
                  <div>
                    <p className="font-mono text-[9px] text-magi-dim/50 tracking-widest mb-2 uppercase">
                      Arbitration
                    </p>
                    <ArbitrationPanel
                      arbiter={run.arbiter}
                      loading={false}
                      durationMs={run.duration_ms}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Separator */}
      <div className="mt-10 border-b border-magi-border/20 last:border-0" />
    </div>
  );
}
