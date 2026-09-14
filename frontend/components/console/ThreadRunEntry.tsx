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
    <div className="mb-8 last:mb-0">
      {/* ── User message — right-aligned bubble ──────────────────────────── */}
      <div className="flex justify-end mb-5">
        <div
          className="max-w-[75%] min-w-[120px]"
          style={{
            background: "#191919",
            border: "1px solid #2a2a2a",
            borderRadius: "2px",
          }}
        >
          <div className="px-5 py-4">
            <div className="flex items-center justify-between gap-4 mb-2">
              <span className="font-mono text-[9px] tracking-widest text-magi-dim/70 uppercase">
                You
              </span>
              <div className="flex items-center gap-2">
                {ts && (
                  <span className="text-[9px] text-magi-dim/35 font-mono">{ts}</span>
                )}
                <span className="font-mono text-[9px] text-magi-dim/25">
                  #{index + 1}
                </span>
              </div>
            </div>
            <p className="text-[15px] text-magi-text/90 leading-relaxed whitespace-pre-wrap break-words">
              {run.prompt}
            </p>
          </div>
        </div>
      </div>

      {/* ── MAGI response — left-aligned ─────────────────────────────────── */}
      {run.arbiter && (
        <div className="max-w-[90%]">
          <FinalAnswerCard
            runId={run.id}
            arbiter={run.arbiter}
            durationMs={run.duration_ms}
            totalTokens={run.agents.reduce((sum, a) => sum + (a.token_count ?? 0), 0) || null}
          />

          {/* ── Run metadata (model, mode) ───────────────────────────── */}
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {run.execution_mode && (
              <span
                className="font-mono text-[9px] tracking-widest px-2 py-0.5"
                style={{
                  border: "1px solid #222222",
                  borderRadius: "2px",
                  color: run.execution_mode === "fast" ? "#f4a261" : "#00b4d8",
                  opacity: 0.6,
                }}
              >
                {run.execution_mode === "fast" ? "FAST PATH" : "FULL DELIBERATION"}
              </span>
            )}
            {run.routing_mode && (
              <span className="font-mono text-[9px] tracking-widest text-magi-dim/30">
                {run.routing_mode.toUpperCase()}
              </span>
            )}
          </div>

          {/* ── Deliberation toggle ───────────────────────────────────── */}
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1.5 mt-2 font-mono text-[10px] text-magi-dim/50 hover:text-magi-dim transition-colors"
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
                  <div>
                    <p className="font-mono text-[9px] text-magi-dim/50 tracking-widest mb-2 uppercase">
                      Agent Deliberation
                    </p>
                    <AgentGrid agents={run.agents} loading={false} />
                  </div>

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
    </div>
  );
}
