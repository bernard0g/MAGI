import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MAGI System — Multi-Agent AI Intelligence",
  description:
    "A multi-agent AI orchestration system. Three specialized agents. One arbiter. One final verdict.",
};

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

      {/* ── AGENTS — MAGI triangle arrangement ─────────────────────────── */}
      <section className="py-28 max-w-7xl mx-auto px-8">

        {/* Section header — centered with flanking lines */}
        <div className="flex items-center gap-8 mb-20">
          <div className="flex-1 h-px" style={{ background: "linear-gradient(to right, transparent, rgba(255,255,255,0.06))" }} />
          <div className="text-center shrink-0">
            <p className="font-mono text-[10px] tracking-[0.35em] text-magi-dim/40 uppercase mb-3">
              The Three Intelligences
            </p>
            <h2
              style={{
                fontFamily: "Oswald, sans-serif",
                fontWeight: 600,
                fontSize: "clamp(1.5rem, 3vw, 2.5rem)",
                letterSpacing: "0.12em",
                lineHeight: 1,
              }}
              className="text-magi-text"
            >
              MAGI AGENTS
            </h2>
          </div>
          <div className="flex-1 h-px" style={{ background: "linear-gradient(to left, transparent, rgba(255,255,255,0.06))" }} />
        </div>

        {/* BALTHASAR — apex, centered, same width as one bottom column */}
        <div className="flex justify-center mb-5">
          <div className="w-full" style={{ maxWidth: "calc(50% - 10px)" }}>
            <div
              style={{
                background: "rgba(244,162,97,0.04)",
                border: "1px solid rgba(244,162,97,0.2)",
                borderTop: "2px solid #f4a261",
                borderRadius: "2px",
              }}
            >
              <div className="flex items-start justify-between px-7 pt-6">
                <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: "#f4a261", opacity: 0.5 }}>02</span>
                <span className="w-1.5 h-1.5 rounded-full mt-1 shrink-0" style={{ background: "#f4a261", opacity: 0.3 }} />
              </div>
              <div className="px-7 pt-1 pb-2">
                <span style={{ fontFamily: "Oswald, sans-serif", fontWeight: 700, fontSize: "5rem", lineHeight: 1, color: "#f4a261", opacity: 0.1 }}>B</span>
              </div>
              <div className="px-7 pb-2">
                <h3 style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.625rem", letterSpacing: "0.12em", color: "#f4a261" }}>BALTHASAR</h3>
              </div>
              <div className="px-7 pb-4">
                <p className="font-mono text-[10px] tracking-wider text-magi-dim/50">Expressive · Human-centered · Clear</p>
              </div>
              <div className="mx-7 h-px bg-magi-border/30 mb-4" />
              <div className="px-7 pb-7">
                <p className="text-magi-text/50 text-sm leading-relaxed">Optimizes communication quality and practical usefulness. The empathic voice of MAGI — clear, engaging, accessible.</p>
              </div>
            </div>
          </div>
        </div>

        {/* CASPER (left) + MELCHIOR (right) — base row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* CASPER */}
          <div
            style={{
              background: "rgba(230,57,70,0.04)",
              border: "1px solid rgba(230,57,70,0.2)",
              borderTop: "2px solid #e63946",
              borderRadius: "2px",
            }}
          >
            <div className="flex items-start justify-between px-7 pt-6">
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: "#e63946", opacity: 0.5 }}>03</span>
              <span className="w-1.5 h-1.5 rounded-full mt-1 shrink-0" style={{ background: "#e63946", opacity: 0.3 }} />
            </div>
            <div className="px-7 pt-1 pb-2">
              <span style={{ fontFamily: "Oswald, sans-serif", fontWeight: 700, fontSize: "5rem", lineHeight: 1, color: "#e63946", opacity: 0.1 }}>C</span>
            </div>
            <div className="px-7 pb-2">
              <h3 style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.625rem", letterSpacing: "0.12em", color: "#e63946" }}>CASPER</h3>
            </div>
            <div className="px-7 pb-4">
              <p className="font-mono text-[10px] tracking-wider text-magi-dim/50">Critical · Adversarial · Safety-focused</p>
            </div>
            <div className="mx-7 h-px bg-magi-border/30 mb-4" />
            <div className="px-7 pb-7">
              <p className="text-magi-text/50 text-sm leading-relaxed">Detects errors, hallucinations, and unsafe outputs. The auditor of MAGI — skeptical, incisive, relentless.</p>
            </div>
          </div>

          {/* MELCHIOR */}
          <div
            style={{
              background: "rgba(0,180,216,0.04)",
              border: "1px solid rgba(0,180,216,0.2)",
              borderTop: "2px solid #00b4d8",
              borderRadius: "2px",
            }}
          >
            <div className="flex items-start justify-between px-7 pt-6">
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: "#00b4d8", opacity: 0.5 }}>01</span>
              <span className="w-1.5 h-1.5 rounded-full mt-1 shrink-0" style={{ background: "#00b4d8", opacity: 0.3 }} />
            </div>
            <div className="px-7 pt-1 pb-2">
              <span style={{ fontFamily: "Oswald, sans-serif", fontWeight: 700, fontSize: "5rem", lineHeight: 1, color: "#00b4d8", opacity: 0.1 }}>M</span>
            </div>
            <div className="px-7 pb-2">
              <h3 style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.625rem", letterSpacing: "0.12em", color: "#00b4d8" }}>MELCHIOR</h3>
            </div>
            <div className="px-7 pb-4">
              <p className="font-mono text-[10px] tracking-wider text-magi-dim/50">Analytical · Logical · Precise</p>
            </div>
            <div className="mx-7 h-px bg-magi-border/30 mb-4" />
            <div className="px-7 pb-7">
              <p className="text-magi-text/50 text-sm leading-relaxed">Maximizes factual correctness and structured reasoning. The scientific mind of MAGI — rigorous, exact, uncompromising.</p>
            </div>
          </div>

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
