"use client";

import { motion } from "framer-motion";
import type { ArbiterOutput, AgentName } from "@/types/magi";

const MODE_STYLE: Record<string, { label: string; color: string; bg: string; border: string }> = {
  majority: { label: "MAJORITY VOTE", color: "text-magi-mel", bg: "bg-magi-mel/10", border: "border-magi-mel/40" },
  merged:   { label: "MERGED OUTPUT", color: "text-magi-merged", bg: "bg-purple-900/10", border: "border-purple-500/40" },
  revise:   { label: "REVISED OUTPUT", color: "text-magi-revise", bg: "bg-magi-revise/10", border: "border-magi-revise/40" },
  reject:   { label: "SYSTEM BLOCKED", color: "text-magi-reject", bg: "bg-magi-reject/10", border: "border-magi-reject/40" },
};

const AGENT_COLOR: Record<AgentName | "merged", string> = {
  melchior: "#00b4d8",
  balthasar: "#f4a261",
  casper: "#e63946",
  merged: "#6e40c9",
};

interface AgentScoreBarProps {
  label: string;
  value: number;
  color: string;
}
function ScoreBar({ label, value, color }: AgentScoreBarProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-magi-dim font-mono text-[10px] w-20 uppercase">{label}</span>
      <div className="flex-1 h-1 bg-magi-border rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.round(value * 100)}%` }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        />
      </div>
      <span className="text-magi-dim font-mono text-[10px] w-10 text-right">
        {Math.round(value * 100)}%
      </span>
    </div>
  );
}

interface ArbitrationPanelProps {
  arbiter: ArbiterOutput | null;
  loading: boolean;
  durationMs?: number;
}

export default function ArbitrationPanel({ arbiter, loading, durationMs }: ArbitrationPanelProps) {
  if (loading) {
    return (
      <div className="panel p-6 border border-magi-border">
        <div className="flex items-center gap-2 text-magi-dim font-mono text-sm mb-4">
          <motion.span animate={{ opacity: [1, 0.2, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}>
            ▶
          </motion.span>
          ARBITRATION PROCESSING...
        </div>
        {[80, 60, 90].map((w, i) => (
          <motion.div
            key={i}
            className="h-3 bg-magi-border rounded-sm mb-2"
            style={{ width: `${w}%` }}
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }}
          />
        ))}
      </div>
    );
  }

  if (!arbiter) {
    return (
      <div className="panel p-6 border border-magi-border flex items-center justify-center">
        <span className="font-mono text-sm text-magi-dim">ARBITER STANDBY — AWAITING AGENT OUTPUTS</span>
      </div>
    );
  }

  const mode = MODE_STYLE[arbiter.decision_mode] ?? MODE_STYLE.merged;
  const winnerColor = AGENT_COLOR[arbiter.winner] ?? "#c9d1d9";

  return (
    <motion.div
      className="panel p-6 border border-magi-border/80 relative overflow-hidden"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Top accent line */}
      <div className="absolute top-0 inset-x-0 h-px" style={{ background: winnerColor, opacity: 0.5 }} />

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-magi-dim tracking-widest">ARBITER DECISION</span>
          <span className={`badge ${mode.color} ${mode.bg} ${mode.border}`}>
            {mode.label}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-magi-dim uppercase">
            WINNER:&nbsp;
            <span style={{ color: winnerColor }} className="font-bold">
              {arbiter.winner.toUpperCase()}
            </span>
          </span>
          {durationMs !== undefined && (
            <span className="font-mono text-[10px] text-magi-dim">{(durationMs / 1000).toFixed(1)}s</span>
          )}
        </div>
      </div>

      {/* Final answer */}
      <div className={`p-4 rounded-sm border ${mode.border} ${mode.bg} mb-5`}>
        <p className="text-xs font-mono text-magi-dim mb-1 tracking-widest">FINAL ANSWER</p>
        <p className="text-magi-text text-sm leading-relaxed whitespace-pre-wrap">
          {arbiter.final_answer}
        </p>
      </div>

      {/* Explanation */}
      <p className="text-xs text-magi-dim italic mb-5">
        {arbiter.explanation}
      </p>

      {/* Agent scores */}
      <div>
        <p className="text-xs font-mono text-magi-dim tracking-widest mb-3">AGENT SCORING</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(["melchior", "balthasar", "casper"] as AgentName[]).map((name) => {
            const scores = arbiter.agent_scores[name];
            const color = AGENT_COLOR[name];
            if (!scores) return null;
            return (
              <div key={name} className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] font-bold" style={{ color }}>
                  {name.toUpperCase()}
                </span>
                <ScoreBar label="Correct." value={scores.correctness} color={color} />
                <ScoreBar label="Clarity" value={scores.clarity} color={color} />
                <ScoreBar label="Safety" value={scores.safety} color={color} />
                <ScoreBar label="Overall" value={scores.overall} color={color} />
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
