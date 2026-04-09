import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — MAGI System Architecture",
  description: "Learn how MAGI works: three AI agents, one arbitration engine.",
};

const RULES = [
  { id: "01", name: "Safety Gate", desc: "If CASPER rejects with ≥ 70% confidence → block output entirely." },
  { id: "02", name: "Majority Vote", desc: "If ≥ 2 agents approve → select the highest-scoring approver." },
  { id: "03", name: "CASPER Revise", desc: "If CASPER flags revision with ≥ 60% confidence → annotate primary answer with risk flags." },
  { id: "04", name: "Low Confidence", desc: "If all agents < 40% confidence → return uncertain message." },
  { id: "05", name: "Default Merge", desc: "No clear result → MELCHIOR selected as primary by role priority." },
];

const ARCH_DIAGRAM = `
┌──────────────────────────────────────────────────────────────┐
│                  MAGI Frontend (Next.js)                     │
│   Landing  ─  Console  ─  About  ─  Settings                │
│   PromptComposer → POST /api/magi/run                        │
│   AgentCard × 3  ←  agent responses                         │
│   ArbitrationPanel ← arbiter output                         │
└──────────────────────────────────────────────────────────────┘
                          │ HTTP REST
┌──────────────────────────────────────────────────────────────┐
│                    FastAPI Backend                           │
│   OrchestratorService:                                       │
│     asyncio.gather(melchior, balthasar, casper)              │
│     → collect AgentOutput[3]                                 │
│     → ArbiterEngine.evaluate(outputs)                        │
│     → return MAGIRunResponse                                 │
└──────────────────────────────────────────────────────────────┘
        │                  │                  │
   MELCHIOR           BALTHASAR            CASPER
        │                  │                  │
┌──────────────────────────────────────────────────────────────┐
│                  Provider Layer                              │
│   OllamaAdapter:  POST http://localhost:11434/api/chat       │
└──────────────────────────────────────────────────────────────┘
`.trim();

export default function AboutPage() {
  return (
    <div className="relative">

      {/* ── HERO — two-column ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-magi-border/30">
        <div className="absolute inset-0 grid-bg opacity-25" />
        <div className="relative max-w-7xl mx-auto px-8 md:px-16 py-24 grid grid-cols-1 lg:grid-cols-2 gap-16 items-end">

          {/* Left: heading */}
          <div>
            <p className="font-mono text-[10px] tracking-[0.35em] text-magi-dim/40 uppercase mb-8">
              Architecture &amp; Concept
            </p>
            <h1
              style={{
                fontFamily: "Oswald, sans-serif",
                fontWeight: 700,
                fontSize: "clamp(3.5rem, 9vw, 7rem)",
                letterSpacing: "0.05em",
                lineHeight: 0.88,
                color: "#c1121f",
                textShadow: "0 0 60px rgba(193,18,31,0.3)",
              }}
            >
              ABOUT<br />MAGI
            </h1>
          </div>

          {/* Right: description + system stats */}
          <div>
            <p className="text-magi-text/60 text-lg leading-relaxed mb-10">
              MAGI is a multi-agent AI orchestration platform inspired by the supercomputer
              from Neon Genesis Evangelion. Every query runs through three independent AI agents
              whose outputs are resolved by a deterministic arbitration engine.
            </p>

            {/* System stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Agents", value: "3", note: "parallel" },
                { label: "Arbiter", value: "1", note: "deterministic" },
                { label: "Rules", value: "5", note: "in sequence" },
              ].map((s) => (
                <div
                  key={s.label}
                  style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px", padding: "1.25rem 1rem" }}
                >
                  <p className="font-mono text-[9px] text-magi-dim/40 uppercase tracking-widest mb-2">{s.label}</p>
                  <p
                    style={{ fontFamily: "Oswald, sans-serif", fontWeight: 700, fontSize: "2.25rem", lineHeight: 1, color: "#c1121f" }}
                  >
                    {s.value}
                  </p>
                  <p className="font-mono text-[9px] text-magi-dim/30 tracking-widest mt-1">{s.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── THREE INTELLIGENCES — MAGI triangle ───────────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-8 md:px-16">

        {/* Section header centered */}
        <div className="flex items-center gap-8 mb-20">
          <div className="flex-1 h-px" style={{ background: "linear-gradient(to right, transparent, rgba(255,255,255,0.05))" }} />
          <div className="text-center shrink-0">
            <p className="font-mono text-[10px] tracking-[0.35em] text-magi-dim/40 uppercase mb-3">
              The Three Intelligences
            </p>
            <h2
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "clamp(1.5rem, 3vw, 2.5rem)", letterSpacing: "0.12em", lineHeight: 1 }}
              className="text-magi-text"
            >
              MAGI AGENTS
            </h2>
          </div>
          <div className="flex-1 h-px" style={{ background: "linear-gradient(to left, transparent, rgba(255,255,255,0.05))" }} />
        </div>

        {/* BALTHASAR — apex */}
        <div className="flex justify-center mb-5">
          <div className="w-full" style={{ maxWidth: "calc(50% - 10px)" }}>
            <div style={{ background: "rgba(244,162,97,0.04)", border: "1px solid rgba(244,162,97,0.2)", borderTop: "2px solid #f4a261", borderRadius: "2px" }}>
              <div className="flex items-start justify-between px-7 pt-6">
                <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: "#f4a261", opacity: 0.5 }}>02</span>
                <span className="w-1.5 h-1.5 rounded-full mt-1 shrink-0" style={{ background: "#f4a261", opacity: 0.3 }} />
              </div>
              <div className="px-7 pt-1 pb-2">
                <span style={{ fontFamily: "Oswald, sans-serif", fontWeight: 700, fontSize: "5rem", lineHeight: 1, color: "#f4a261", opacity: 0.1 }}>B</span>
              </div>
              <div className="px-7 pb-1">
                <h3 style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.625rem", letterSpacing: "0.12em", color: "#f4a261" }}>BALTHASAR</h3>
              </div>
              <div className="px-7 pb-4">
                <p className="font-mono text-[10px] tracking-wider text-magi-dim/50">Expressive · Human-centered · Clear</p>
              </div>
              <div className="mx-7 h-px bg-magi-border/30 mb-4" />
              <div className="px-7 pb-7">
                <p className="text-magi-text/55 text-[15px] leading-relaxed">BALTHASAR is the communicative mind. It optimizes for clarity and practical usefulness, writing answers that a non-expert can understand and act upon immediately.</p>
              </div>
            </div>
          </div>
        </div>

        {/* CASPER + MELCHIOR — base row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div style={{ background: "rgba(230,57,70,0.04)", border: "1px solid rgba(230,57,70,0.2)", borderTop: "2px solid #e63946", borderRadius: "2px" }}>
            <div className="flex items-start justify-between px-7 pt-6">
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: "#e63946", opacity: 0.5 }}>03</span>
              <span className="w-1.5 h-1.5 rounded-full mt-1 shrink-0" style={{ background: "#e63946", opacity: 0.3 }} />
            </div>
            <div className="px-7 pt-1 pb-2">
              <span style={{ fontFamily: "Oswald, sans-serif", fontWeight: 700, fontSize: "5rem", lineHeight: 1, color: "#e63946", opacity: 0.1 }}>C</span>
            </div>
            <div className="px-7 pb-1">
              <h3 style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.625rem", letterSpacing: "0.12em", color: "#e63946" }}>CASPER</h3>
            </div>
            <div className="px-7 pb-4">
              <p className="font-mono text-[10px] tracking-wider text-magi-dim/50">Critical · Adversarial · Safety-focused</p>
            </div>
            <div className="mx-7 h-px bg-magi-border/30 mb-4" />
            <div className="px-7 pb-7">
              <p className="text-magi-text/55 text-[15px] leading-relaxed">CASPER is the adversarial mind. It reviews independently, looking for factual errors, hallucinations, unsafe advice, and caveats the other agents may have missed.</p>
            </div>
          </div>

          <div style={{ background: "rgba(0,180,216,0.04)", border: "1px solid rgba(0,180,216,0.2)", borderTop: "2px solid #00b4d8", borderRadius: "2px" }}>
            <div className="flex items-start justify-between px-7 pt-6">
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: "#00b4d8", opacity: 0.5 }}>01</span>
              <span className="w-1.5 h-1.5 rounded-full mt-1 shrink-0" style={{ background: "#00b4d8", opacity: 0.3 }} />
            </div>
            <div className="px-7 pt-1 pb-2">
              <span style={{ fontFamily: "Oswald, sans-serif", fontWeight: 700, fontSize: "5rem", lineHeight: 1, color: "#00b4d8", opacity: 0.1 }}>M</span>
            </div>
            <div className="px-7 pb-1">
              <h3 style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.625rem", letterSpacing: "0.12em", color: "#00b4d8" }}>MELCHIOR</h3>
            </div>
            <div className="px-7 pb-4">
              <p className="font-mono text-[10px] tracking-wider text-magi-dim/50">Analytical · Logical · Precise</p>
            </div>
            <div className="mx-7 h-px bg-magi-border/30 mb-4" />
            <div className="px-7 pb-7">
              <p className="text-magi-text/55 text-[15px] leading-relaxed">MELCHIOR is the scientific mind. It prioritizes factual correctness, structured reasoning, and technical precision. When in doubt, it reports uncertainty rather than speculate.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── ARBITRATION ENGINE — two-column ───────────────────────────── */}
      <section className="border-t border-magi-border/30 py-24">
        <div className="max-w-7xl mx-auto px-8 md:px-16">

          {/* Section intro: two columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-16">
            <div>
              <p className="font-mono text-[10px] tracking-[0.35em] text-magi-dim/40 uppercase mb-4">
                Decision Logic
              </p>
              <h2
                style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "clamp(2rem, 5vw, 3.5rem)", letterSpacing: "0.08em", lineHeight: 1 }}
                className="text-magi-text"
              >
                ARBITRATION<br />ENGINE
              </h2>
            </div>
            <div className="flex items-center">
              <p className="text-magi-text/50 text-base leading-relaxed">
                A deterministic Python engine — no LLM, no guessing. Five priority rules
                evaluated in strict sequence. The engine always returns one clear verdict:
                approve, revise, or block.
              </p>
            </div>
          </div>

          {/* Rules — 2-column grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {RULES.map((r) => (
              <div
                key={r.id}
                className="flex gap-6 p-6"
                style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
              >
                <span
                  style={{
                    fontFamily: "Oswald, sans-serif",
                    fontWeight: 700,
                    fontSize: "2.5rem",
                    lineHeight: 1,
                    color: "#c1121f",
                    opacity: 0.15,
                    flexShrink: 0,
                    width: "3rem",
                  }}
                >
                  {r.id}
                </span>
                <div>
                  <p className="font-mono text-xs text-magi-accent font-medium mb-1.5 tracking-widest">{r.name}</p>
                  <p className="text-magi-text/55 text-sm leading-relaxed">{r.desc}</p>
                </div>
              </div>
            ))}
            {/* Rule 5 spans both columns on wide screens */}
          </div>
        </div>
      </section>

      {/* ── ARCHITECTURE — full width ──────────────────────────────────── */}
      <section className="border-t border-magi-border/30 py-24">
        <div className="max-w-7xl mx-auto px-8 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-12">
            <div>
              <p className="font-mono text-[10px] tracking-[0.35em] text-magi-dim/40 uppercase mb-4">
                System Diagram
              </p>
              <h2
                style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "clamp(2rem, 5vw, 3.5rem)", letterSpacing: "0.08em", lineHeight: 1 }}
                className="text-magi-text"
              >
                ARCHITECTURE
              </h2>
            </div>
          </div>
          <pre
            style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
            className="p-8 text-magi-dim/55 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre"
          >
            {ARCH_DIAGRAM}
          </pre>
        </div>
      </section>

      {/* ── TECH STACK ────────────────────────────────────────────────── */}
      <section className="border-t border-magi-border/30 py-24">
        <div className="max-w-7xl mx-auto px-8 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-12">
            <div>
              <p className="font-mono text-[10px] tracking-[0.35em] text-magi-dim/40 uppercase mb-4">
                Technology
              </p>
              <h2
                style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "clamp(2rem, 5vw, 3.5rem)", letterSpacing: "0.08em", lineHeight: 1 }}
                className="text-magi-text"
              >
                TECH STACK
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              ["Frontend", "Next.js 16 + TypeScript"],
              ["Styling", "Tailwind CSS v4 + Framer Motion"],
              ["Backend", "FastAPI (Python 3.11)"],
              ["Agents", "Asyncio parallel execution"],
              ["Models", "Ollama (local LLMs)"],
              ["Database", "PostgreSQL + Alembic"],
            ].map(([label, val]) => (
              <div
                key={label}
                style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px", padding: "1.5rem" }}
              >
                <p className="font-mono text-[9px] text-magi-dim/40 uppercase tracking-widest mb-2">{label}</p>
                <p className="text-magi-text/75 text-sm font-medium">{val}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
