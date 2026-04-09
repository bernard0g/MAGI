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
    border: "rgba(0,180,216,0.25)",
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
    border: "rgba(244,162,97,0.25)",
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
    border: "rgba(230,57,70,0.25)",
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
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Grid */}
        <div className="absolute inset-0 grid-bg" />

        {/* Red radial bloom — more dramatic */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            width: "900px",
            height: "450px",
            background: "radial-gradient(ellipse, rgba(193,18,31,0.12) 0%, rgba(193,18,31,0.04) 40%, transparent 70%)",
          }}
        />

        {/* Content — full-width centered column */}
        <div className="relative z-10 w-full max-w-6xl mx-auto px-8 text-center">

          {/* Eyebrow */}
          <div className="flex items-center justify-center gap-5 mb-12">
            <span className="flex-1 max-w-30 h-px bg-magi-border" />
            <span className="font-mono text-[10px] tracking-[0.35em] text-magi-dim/50 uppercase whitespace-nowrap">
              Nerv Advanced Intelligence Laboratory
            </span>
            <span className="flex-1 max-w-30 h-px bg-magi-border" />
          </div>

          {/* MAGI wordmark — truly massive */}
          <h1
            style={{
              fontFamily: "Oswald, sans-serif",
              fontWeight: 700,
              fontSize: "clamp(140px, 22vw, 340px)",
              lineHeight: 0.85,
              letterSpacing: "0.06em",
              color: "#c1121f",
              textShadow:
                "0 0 80px rgba(193,18,31,0.5), 0 0 180px rgba(193,18,31,0.18), 0 2px 0 rgba(0,0,0,0.8)",
            }}
          >
            MAGI
          </h1>

          {/* Agent color separators */}
          <div className="flex justify-center items-center gap-3 mt-8 mb-4">
            <div className="h-px w-24" style={{ background: "linear-gradient(to right, transparent, #00b4d8)" }} />
            <div className="flex gap-1.5 items-center">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#00b4d8", opacity: 0.8 }} />
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#f4a261", opacity: 0.8 }} />
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#e63946", opacity: 0.8 }} />
            </div>
            <div className="h-px w-24" style={{ background: "linear-gradient(to left, transparent, #e63946)" }} />
          </div>

          {/* Subtitle tag */}
          <p className="font-mono text-[11px] tracking-[0.35em] text-magi-dim/60 uppercase mb-10">
            Multi-Agent Deliberation System
          </p>

          {/* Description */}
          <p className="text-magi-text/55 text-lg max-w-xl mx-auto leading-relaxed mb-14">
            Three specialized AI minds deliberate every query in parallel.
            One deterministic arbiter. One final verdict.
          </p>

          {/* CTAs */}
          <div className="flex items-center gap-4 justify-center flex-wrap">
            <Link href="/console">
              <button className="btn-primary px-12 py-4 text-sm tracking-[0.2em]">
                ▶ LAUNCH CONSOLE
              </button>
            </Link>
            <Link href="/about">
              <button className="btn-ghost px-10 py-4 text-sm tracking-[0.2em]">
                ARCHITECTURE
              </button>
            </Link>
          </div>
        </div>

        {/* Bottom fade */}
        <div
          className="absolute bottom-0 inset-x-0 h-40 pointer-events-none"
          style={{ background: "linear-gradient(to top, #080808, transparent)" }}
        />
      </section>

      {/* ── AGENTS — 3-column grid ────────────────────────────────────── */}
      <section className="py-28 px-8 max-w-6xl mx-auto">
        <div className="mb-16">
          <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/50 uppercase mb-4">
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

        {/* 3-column vertical cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {AGENTS.map((a) => (
            <div
              key={a.id}
              style={{
                background: a.bg,
                border: `1px solid ${a.border}`,
                borderTop: `3px solid ${a.color}`,
                borderRadius: "2px",
                padding: "2.25rem 2rem",
              }}
            >
              {/* Tag + initial */}
              <div className="flex items-end justify-between mb-6">
                <div
                  style={{
                    fontFamily: "Oswald, sans-serif",
                    fontWeight: 700,
                    fontSize: "4.5rem",
                    lineHeight: 1,
                    color: a.color,
                    opacity: 0.15,
                  }}
                >
                  {a.initial}
                </div>
                <span className="font-mono text-[9px] tracking-widest" style={{ color: a.color, opacity: 0.5 }}>
                  {a.tag}
                </span>
              </div>

              {/* Name + role */}
              <h3
                style={{
                  fontFamily: "Oswald, sans-serif",
                  fontWeight: 600,
                  fontSize: "1.375rem",
                  letterSpacing: "0.12em",
                  color: a.color,
                }}
                className="mb-1"
              >
                {a.name}
              </h3>
              <p className="font-mono text-[10px] text-magi-dim/60 mb-4 leading-relaxed">{a.role}</p>

              {/* Desc */}
              <p className="text-magi-text/55 text-sm leading-relaxed">{a.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── PROCESS ──────────────────────────────────────────────────── */}
      <section className="py-28 border-t border-magi-border/30 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-25" />

        <div className="relative max-w-6xl mx-auto px-8">
          <div className="mb-20">
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/50 uppercase mb-4">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 md:gap-8">
            {STEPS.map((s) => (
              <div key={s.num}>
                <div
                  style={{
                    fontFamily: "Oswald, sans-serif",
                    fontWeight: 700,
                    fontSize: "5.5rem",
                    lineHeight: 1,
                    color: "#c1121f",
                    opacity: 0.1,
                  }}
                  className="mb-5 select-none"
                >
                  {s.num}
                </div>
                <div className="border-t border-magi-accent/20 pt-5">
                  <p className="font-mono text-[11px] tracking-widest text-magi-accent mb-3 uppercase">
                    {s.label}
                  </p>
                  <p className="text-magi-text/55 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-24 text-center">
            <Link href="/console">
              <button className="btn-primary px-14 py-4 text-sm tracking-[0.2em]">
                ▶ BEGIN SESSION
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
