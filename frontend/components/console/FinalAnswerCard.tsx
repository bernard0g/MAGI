"use client";

import { motion } from "framer-motion";
import type { ArbiterOutput, DecisionMode, Winner } from "@/types/magi";

const AGENT_COLOR: Record<Winner, string> = {
  melchior: "#00b4d8",
  balthasar: "#f4a261",
  casper:    "#e63946",
  merged:    "#6e40c9",
};

const MODE_LABEL: Record<DecisionMode, string> = {
  majority: "Majority Vote",
  merged:   "Merged Output",
  revise:   "Revised Output",
  reject:   "Blocked",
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
        background: "#0e1117",
        border: "1px solid #1e2530",
        borderRadius: "2px",
        borderLeft: "2px solid #c1121f",
      }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div className="px-5 py-4">
        {/* Header row */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] tracking-widest text-magi-accent uppercase font-bold">
              MAGI
            </span>
            <span className="text-magi-dim/40 font-mono text-[10px]">·</span>
            <span className="font-mono text-[10px] text-magi-dim uppercase">
              {modeLabel}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] text-magi-dim">
              via{" "}
              <span style={{ color: winnerColor }} className="font-semibold">
                {arbiter.winner.toUpperCase()}
              </span>
            </span>
            {durationMs !== undefined && (
              <span className="font-mono text-[10px] text-magi-dim/50">
                {durationMs}ms
              </span>
            )}
          </div>
        </div>

        {/* Answer */}
        <p className="text-magi-text text-sm leading-relaxed whitespace-pre-wrap">
          {arbiter.final_answer}
        </p>
      </div>
    </motion.div>
  );
}
