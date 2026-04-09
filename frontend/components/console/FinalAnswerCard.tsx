"use client";

import { motion } from "framer-motion";
import Markdown from "react-markdown";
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

interface Props {
  arbiter: ArbiterOutput;
  durationMs?: number;
}

export default function FinalAnswerCard({ arbiter, durationMs }: Props) {
  const winnerColor = AGENT_COLOR[arbiter.winner] ?? "#c9d1d9";
  const modeLabel = MODE_LABEL[arbiter.decision_mode] ?? arbiter.decision_mode;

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
                {durationMs}ms
              </span>
            )}
          </div>
        </div>

        {/* Answer — rendered as markdown */}
        <div className="magi-prose text-magi-text text-base leading-relaxed">
          <Markdown>{arbiter.final_answer}</Markdown>
        </div>
      </div>
    </motion.div>
  );
}
