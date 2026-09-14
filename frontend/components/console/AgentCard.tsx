"use client";

import { motion } from "framer-motion";
import type { AgentOutput, AgentName } from "@/types/magi";

const AGENT_META: Record<
  AgentName,
  { label: string; role: string; colorClass: string; glowClass: string; borderGlow: string; mono: string }
> = {
  melchior: {
    label: "MELCHIOR",
    role: "Analytical · Logical · Precise",
    colorClass: "text-magi-mel",
    glowClass: "glow-mel",
    borderGlow: "border-glow-mel",
    mono: "agent-mel",
  },
  balthasar: {
    label: "BALTHASAR",
    role: "Expressive · Human-centered · Clear",
    colorClass: "text-magi-bal",
    glowClass: "glow-bal",
    borderGlow: "border-glow-bal",
    mono: "agent-bal",
  },
  casper: {
    label: "CASPER",
    role: "Critical · Adversarial · Safety-focused",
    colorClass: "text-magi-cas",
    glowClass: "glow-cas",
    borderGlow: "border-glow-cas",
    mono: "agent-cas",
  },
};

const ACTION_STYLE: Record<string, string> = {
  approve: "border-magi-approve text-magi-approve bg-magi-approve/10",
  revise: "border-magi-revise text-magi-revise bg-magi-revise/10",
  reject: "border-magi-reject text-magi-reject bg-magi-reject/10",
};

const ACTION_ICON: Record<string, string> = {
  approve: "✓",
  revise: "⚠",
  reject: "✗",
};

interface AgentCardProps {
  agent: AgentName;
  output: AgentOutput | null;
  loading: boolean;
}

function ConfidenceRing({
  value,
  color,
}: {
  value: number;
  color: string;
}) {
  const circumference = 2 * Math.PI * 18;
  const offset = circumference * (1 - value);
  return (
    <svg width="48" height="48" className="rotate-[-90deg]">
      <circle cx="24" cy="24" r="18" fill="none" stroke="#222222" strokeWidth="3" />
      <motion.circle
        cx="24"
        cy="24"
        r="18"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
      />
      <text
        x="24"
        y="28"
        textAnchor="middle"
        fontSize="9"
        fill={color}
        className="font-mono"
        style={{ transform: "rotate(90deg)", transformOrigin: "24px 24px" }}
      >
        {Math.round(value * 100)}%
      </text>
    </svg>
  );
}

export default function AgentCard({ agent, output, loading }: AgentCardProps) {
  const meta = AGENT_META[agent];

  return (
    <motion.div
      className={`panel ${meta.mono} relative overflow-hidden flex flex-col gap-4 p-6 border
        ${output ? meta.borderGlow : "border-magi-border"} transition-all duration-500`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{ background: output ? "var(--agent-color-bg)" : undefined }}
    >
      {/* Corner accent */}
      <div
        className="absolute top-0 left-0 w-16 h-px opacity-60"
        style={{ background: "var(--agent-color)" }}
      />
      <div
        className="absolute top-0 left-0 w-px h-8 opacity-60"
        style={{ background: "var(--agent-color)" }}
      />

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3
            style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.125rem", letterSpacing: "0.15em" }}
            className={`${meta.colorClass} ${meta.glowClass}`}
          >
            {meta.label}
          </h3>
          <p className="text-magi-dim text-xs mt-0.5">{meta.role}</p>
        </div>
        {output && (
          <ConfidenceRing
            value={output.confidence}
            color={`var(--agent-color)`}
          />
        )}
      </div>

      {/* Body — a card with `output` shows it regardless of the run's overall
          loading state, so agents that finish first render immediately while
          the others are still streaming in. */}
      {!output && loading && (
        <div className="flex flex-col gap-2 flex-1">
          <div className="flex items-center gap-2 text-magi-dim text-xs font-mono">
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.2 }}
            >
              ▶
            </motion.span>
            PROCESSING...
          </div>
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="h-3 rounded-sm bg-magi-border"
              style={{ width: `${85 - i * 12}%` }}
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
            />
          ))}
        </div>
      )}

      {!output && !loading && (
        <div className="flex-1 flex items-center justify-center text-magi-dim text-xs font-mono">
          STANDBY
        </div>
      )}

      {output && (
        <motion.div
          className="flex flex-col gap-3 flex-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {/* Error state */}
          {output.error && (
            <div className="text-xs font-mono text-magi-cas border border-magi-cas/30 bg-magi-cas/5 p-2 rounded-sm">
              ✗ AGENT FAILED: {output.error}
            </div>
          )}

          {/* Answer */}
          {!output.error && (
            <div className="text-sm text-magi-text leading-relaxed whitespace-pre-wrap">
              {output.answer}
            </div>
          )}

          {/* Reasoning summary */}
          <div className="text-xs text-magi-dim border-t border-magi-border pt-2">
            <span className="font-mono" style={{ color: "var(--agent-color)" }}>
              REASONING:{" "}
            </span>
            {output.reasoning_summary}
          </div>

          {/* Footer row */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`badge ${ACTION_STYLE[output.suggested_action] ?? ""}`}
            >
              {ACTION_ICON[output.suggested_action]} {output.suggested_action.toUpperCase()}
            </span>
            {output.risk_flags.map((f) => (
              <span key={f} className="badge border-magi-cas/40 text-magi-cas bg-magi-cas/5 text-[10px]">
                {f.replace(/_/g, " ")}
              </span>
            ))}
            <span className="ml-auto text-magi-dim font-mono text-[10px]">
              {output.duration_ms}ms
            </span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
