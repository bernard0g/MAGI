import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MAGI System — Multi-Agent AI Intelligence",
  description:
    "A multi-agent AI orchestration system. Three specialized agents. One arbiter. One final verdict.",
};

const AGENTS = [
  {
    id: "melchior",
    name: "MELCHIOR",
    role: "Analytical · Logical · Precise",
    desc: "Maximizes factual correctness and structured reasoning. The scientific mind of MAGI — rigorous, exact, uncompromising.",
    color: "#00b4d8",
    border: "rgba(0,180,216,0.3)",
    bg: "rgba(0,180,216,0.04)",
    initial: "M",
    tag: "01",
  },
  {
    id: "balthasar",
    name: "BALTHASAR",
    role: "Expressive · Human-centered · Clear",
    desc: "Optimizes communication quality and practical usefulness. The empathic voice of MAGI — clear, engaging, accessible.",
    color: "#f4a261",
    border: "rgba(244,162,97,0.3)",
    bg: "rgba(244,162,97,0.04)",
    initial: "B",
    tag: "02",
  },
  {
    id: "casper",
    name: "CASPER",
    role: "Critical · Adversarial · Safety-focused",
    desc: "Detects errors, hallucinations, and unsafe outputs. The auditor of MAGI — skeptical, incisive, relentless.",
    color: "#e63946",
    border: "rgba(230,57,70,0.3)",
    bg: "rgba(230,57,70,0.04)",
    initial: "C",
    tag: "03",
  },
];

const STEPS = [
  { num: "01", label: "INPUT", desc: "Submit your query to the MAGI system." },
  { num: "02", label: "DELIBERATE", desc: "Three agents process in parallel, independently." },
  { num: "03", label: "ARBITRATE", desc: "Deterministic engine evaluates all outputs." },
  { num: "04", label: "VERDICT", desc: "Final answer delivered with full reasoning." },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">

      {/* ── HERO ──────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-8 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 grid-bg" />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] rounded-full pointer-events-none"
          style={{ background: "#c1121f", filter: "blur(120px)", opacity: 0.06 }}
        />

        {/* Content */}
        <div className="relative z-10 text-center max-w-5xl w-full">

          {/* Top label */}
          <div className="flex items-center justify-center gap-4 mb-10">
            <span className="w-16 h-px bg-magi-border" />
            <span className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/70 uppercase">
              Nerv Advanced Intelligence Laboratory
            </span>
            <span className="w-16 h-px bg-magi-border" />
          </div>

          {/* MAGI wordmark */}
          <h1
            style={{
              fontFamily: "Oswald, sans-serif",
              fontWeight: 700,
              fontSize: "clamp(72px, 14vw, 148px)",
              lineHeight: 0.9,
              letterSpacing: "0.1em",
              color: "#c1121f",
              textShadow:
                "0 0 60px rgba(193,18,31,0.35), 0 0 120px rgba(193,18,31,0.12)",
            }}
          >
            MAGI
          </h1>

          {/* Agent color bars */}
          <div className="flex justify-center items-center gap-2 mt-6 mb-3">
            <div className="w-20 h-px" style={{ background: "linear-gradient(to right, transparent, #00b4d8)" }} />
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-sm" style={{ background: "#00b4d8", opacity: 0.7 }} />
              <div className="w-2 h-2 rounded-sm" style={{ background: "#f4a261", opacity: 0.7 }} />
              <div className="w-2 h-2 rounded-sm" style={{ background: "#e63946", opacity: 0.7 }} />
            </div>
            <div className="w-20 h-px" style={{ background: "linear-gradient(to left, transparent, #e63946)" }} />
          </div>

          {/* Subtitle */}
          <p className="font-mono text-[11px] tracking-[0.3em] text-magi-dim/70 uppercase mb-8">
            Multi-Agent Deliberation System
          </p>

          {/* Description */}
          <p className="text-magi-text/65 text-lg max-w-2xl mx-auto leading-relaxed mb-12">
            Three specialized AI minds deliberate every query in parallel.
            A deterministic arbiter weighs their outputs and delivers one final verdict.
          </p>

          {/* CTAs */}
          <div className="flex items-center gap-4 justify-center flex-wrap">
            <Link href="/console">
              <button className="btn-primary text-sm px-10 py-3.5 tracking-widest">
                ▶ LAUNCH CONSOLE
              </button>
            </Link>
            <Link href="/about">
              <button className="btn-ghost text-sm px-8 py-3.5 tracking-widest">
                ARCHITECTURE
              </button>
            </Link>
          </div>
        </div>

        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 inset-x-0 h-32 pointer-events-none" style={{ background: "linear-gradient(to top, #060810, transparent)" }} />
      </section>

      {/* ── AGENTS ───────────────────────────────────────────────────── */}
      <section className="py-28 px-8 max-w-6xl mx-auto">
        <div className="mb-16">
          <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/70 uppercase mb-4">
            The Three Intelligences
          </p>
          <h2
            style={{
              fontFamily: "Oswald, sans-serif",
              fontWeight: 600,
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              letterSpacing: "0.08em",
              lineHeight: 1,
            }}
            className="text-magi-text"
          >
            MAGI AGENTS
          </h2>
        </div>

        <div className="flex flex-col gap-5">
          {AGENTS.map((a) => (
            <div
              key={a.id}
              style={{
                background: a.bg,
                border: `1px solid ${a.border}`,
                borderLeft: `4px solid ${a.color}`,
                borderRadius: "2px",
                padding: "2rem 2.5rem",
                transition: "transform 0.2s",
              }}
            >
              <div className="flex items-start gap-8 md:gap-12">
                {/* Index */}
                <div className="flex-shrink-0 text-right hidden sm:block">
                  <div className="font-mono text-[9px] tracking-widest mb-1" style={{ color: a.color, opacity: 0.5 }}>
                    {a.tag}
                  </div>
                  <div
                    style={{
                      fontFamily: "Oswald, sans-serif",
                      fontWeight: 700,
                      fontSize: "3.5rem",
                      lineHeight: 1,
                      color: a.color,
                      opacity: 0.2,
                    }}
                  >
                    {a.initial}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-3 mb-2">
                    <h3
                      style={{
                        fontFamily: "Oswald, sans-serif",
                        fontWeight: 600,
                        fontSize: "1.375rem",
                        letterSpacing: "0.12em",
                        color: a.color,
                      }}
                    >
                      {a.name}
                    </h3>
                    <span className="font-mono text-[11px] text-magi-dim">{a.role}</span>
                  </div>
                  <p className="text-magi-text/65 text-base leading-relaxed">{a.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PROCESS ──────────────────────────────────────────────────── */}
      <section className="py-24 border-t border-magi-border/40 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />

        <div className="relative max-w-6xl mx-auto px-8">
          <div className="mb-16">
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/70 uppercase mb-4">
              Protocol
            </p>
            <h2
              style={{
                fontFamily: "Oswald, sans-serif",
                fontWeight: 600,
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                letterSpacing: "0.08em",
                lineHeight: 1,
              }}
              className="text-magi-text"
            >
              DELIBERATION SEQUENCE
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-6">
            {STEPS.map((s) => (
              <div key={s.num} className="relative">
                <div
                  style={{
                    fontFamily: "Oswald, sans-serif",
                    fontWeight: 700,
                    fontSize: "5rem",
                    lineHeight: 1,
                    color: "#c1121f",
                    opacity: 0.12,
                  }}
                  className="mb-4 select-none"
                >
                  {s.num}
                </div>
                <div className="border-t border-magi-accent/25 pt-4">
                  <p className="font-mono text-[11px] tracking-widest text-magi-accent mb-2 uppercase">
                    {s.label}
                  </p>
                  <p className="text-magi-text/60 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-20 text-center">
            <Link href="/console">
              <button className="btn-primary text-sm px-12 py-4 tracking-widest">
                ▶ BEGIN SESSION
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
