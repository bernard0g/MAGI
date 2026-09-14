"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Markdown from "react-markdown";
import { executeAction } from "@/lib/api";
import type { ArbiterOutput, DecisionMode, Winner } from "@/types/magi";

const AGENT_COLOR: Record<Winner, string> = {
  melchior: "#00b4d8",
  balthasar: "#f4a261",
  casper:    "#e63946",
  merged:    "#6e40c9",
};

const MODE_LABEL: Record<DecisionMode, string> = {
  majority:  "Majority Vote",
  merged:    "Merged Output",
  revise:    "Revised Output",
  reject:    "Blocked",
  fast_path: "Fast Path",
};

function formatTokens(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

interface Props {
  runId?: string;
  arbiter: ArbiterOutput;
  durationMs?: number;
  totalTokens?: number | null;
}

type ActionState = "idle" | "sending" | "sent" | "blocked" | "error";

export default function FinalAnswerCard({ runId, arbiter, durationMs, totalTokens }: Props) {
  const winnerColor = AGENT_COLOR[arbiter.winner] ?? "#c9d1d9";
  const modeLabel = MODE_LABEL[arbiter.decision_mode] ?? arbiter.decision_mode;

  const [actionState, setActionState] = useState<ActionState>("idle");
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const handleAuthorize = async () => {
    if (!runId) return;
    setActionState("sending");
    setActionMessage(null);
    try {
      const res = await executeAction(runId);
      setActionState(res.status === "sent" ? "sent" : "blocked");
      setActionMessage(res.detail);
    } catch (e) {
      setActionState("error");
      setActionMessage(e instanceof Error ? e.message : "Failed to dispatch action");
    }
  };

  return (
    <motion.div
      className="relative overflow-hidden"
      style={{
        background: "#111111",
        border: "1px solid #222222",
        borderRadius: "2px",
        borderLeft: "3px solid #c1121f",
      }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div className="px-6 py-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, letterSpacing: "0.15em", fontSize: "0.75rem", color: "#c1121f" }}
            >
              MAGI
            </span>
            <span className="text-magi-dim/30 text-xs">·</span>
            <span className="font-mono text-[10px] text-magi-dim/60 uppercase tracking-widest">
              {modeLabel}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] text-magi-dim/50">
              via{" "}
              <span style={{ color: winnerColor }} className="font-semibold">
                {arbiter.winner.toUpperCase()}
              </span>
            </span>
            {durationMs !== undefined && (
              <span className="font-mono text-[10px] text-magi-dim/30">
                {(durationMs / 1000).toFixed(1)}s
              </span>
            )}
            {totalTokens != null && totalTokens > 0 && (
              <span className="font-mono text-[10px] text-magi-dim/30">
                {formatTokens(totalTokens)} tokens
              </span>
            )}
          </div>
        </div>

        {/* Answer — rendered as markdown */}
        <div className="magi-prose text-magi-text text-base leading-relaxed">
          <Markdown>{arbiter.final_answer}</Markdown>
        </div>

        {/* Action layer — dispatch to n8n, mirrors MAGI's "launch authorization" */}
        {runId && arbiter.decision_mode !== "reject" && (
          <div className="mt-4 pt-4 flex items-center gap-3 flex-wrap" style={{ borderTop: "1px solid #1a1a1a" }}>
            {actionState === "idle" || actionState === "sending" ? (
              <button
                onClick={handleAuthorize}
                disabled={actionState === "sending"}
                className="font-mono text-[10px] tracking-[0.2em] px-4 py-2 transition-all disabled:opacity-50"
                style={{ border: "1px solid #c1121f", color: "#e63946", borderRadius: "2px" }}
              >
                {actionState === "sending" ? "DISPATCHING…" : "▶ AUTHORIZE ACTION"}
              </button>
            ) : (
              <span
                className="font-mono text-[10px] tracking-widest"
                style={{
                  color: actionState === "sent" ? "#238636" : actionState === "blocked" ? "#d4993a" : "#da3633",
                }}
              >
                {actionState === "sent" && "✓ "}
                {actionState === "blocked" && "⚠ "}
                {actionState === "error" && "✗ "}
                {actionMessage}
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
