import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — MAGI System Architecture",
  description: "Learn how MAGI works: three AI agents, one arbitration engine.",
};

const AGENTS = [
  {
    name: "MELCHIOR",
    color: "#00b4d8",
    border: "rgba(0,180,216,0.3)",
    bg: "rgba(0,180,216,0.04)",
    tag: "01",
    role: "Analytical · Logical · Precise",
    body: "MELCHIOR is the scientific mind. It prioritizes factual correctness, structured reasoning, and technical precision. When in doubt, it reports uncertainty rather than speculate.",
  },
  {
    name: "BALTHASAR",
    color: "#f4a261",
    border: "rgba(244,162,97,0.3)",
    bg: "rgba(244,162,97,0.04)",
    tag: "02",
    role: "Expressive · Human-centered · Clear",
    body: "BALTHASAR is the communicative mind. It optimizes for clarity and practical usefulness, writing answers that a non-expert can understand and act upon immediately.",
  },
  {
    name: "CASPER",
    color: "#e63946",
    border: "rgba(230,57,70,0.3)",
    bg: "rgba(230,57,70,0.04)",
    tag: "03",
    role: "Critical · Adversarial · Safety-focused",
    body: "CASPER is the adversarial mind. It reviews independently, looking for factual errors, hallucinations, unsafe advice, and caveats the other agents may have missed.",
  },
];

const RULES = [
  { id: "01", name: "Safety Gate", desc: "If CASPER rejects with ≥ 70% confidence → block output entirely." },
  { id: "02", name: "Majority Vote", desc: "If ≥ 2 agents approve → select the highest-scoring approver." },
  { id: "03", name: "CASPER Revise", desc: "If CASPER flags revision with ≥ 60% confidence → annotate primary answer with risk flags." },
  { id: "04", name: "Low Confidence Fallback", desc: "If all agents < 40% confidence → return uncertain message." },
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

      {/* ── Hero banner ───────────────────────────────────────────── */}
      <section className="border-b border-magi-border/40 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="relative max-w-6xl mx-auto px-8 py-20">
          <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/70 uppercase mb-4">
            Architecture & Concept
          </p>
          <h1
            style={{
              fontFamily: "Oswald, sans-serif",
              fontWeight: 700,
              fontSize: "clamp(2.5rem, 7vw, 5rem)",
              letterSpacing: "0.08em",
              lineHeight: 1,
              color: "#c1121f",
              textShadow: "0 0 40px rgba(193,18,31,0.3)",
            }}
          >
            ABOUT MAGI
          </h1>
          <p className="text-magi-text/60 text-lg mt-6 max-w-2xl leading-relaxed">
            MAGI is a multi-agent AI orchestration platform inspired by the supercomputer from Neon Genesis Evangelion.
            Unlike a single chatbot, MAGI routes every query through three distinct AI agents and resolves
            disagreements with a deterministic arbitration engine.
          </p>
        </div>
      </section>

      {/* ── Three Intelligences ───────────────────────────────────── */}
      <section className="py-20 px-8 max-w-6xl mx-auto">
        <div className="mb-14">
          <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/70 uppercase mb-4">
            The Three Intelligences
          </p>
          <h2
            style={{
              fontFamily: "Oswald, sans-serif",
              fontWeight: 600,
              fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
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
              key={a.name}
              style={{
                background: a.bg,
                border: `1px solid ${a.border}`,
                borderLeft: `4px solid ${a.color}`,
                borderRadius: "2px",
                padding: "2rem 2.5rem",
              }}
            >
              <div className="flex items-start gap-8">
                <div className="flex-shrink-0 hidden sm:block">
                  <div className="font-mono text-[9px] tracking-widest mb-1" style={{ color: a.color, opacity: 0.5 }}>
                    {a.tag}
                  </div>
                  <div
                    style={{
                      fontFamily: "Oswald, sans-serif",
                      fontWeight: 700,
                      fontSize: "2.5rem",
                      lineHeight: 1,
                      color: a.color,
                      opacity: 0.2,
                    }}
                  >
                    {a.name[0]}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline gap-3 mb-2">
                    <span
                      style={{
                        fontFamily: "Oswald, sans-serif",
                        fontWeight: 600,
                        fontSize: "1.25rem",
                        letterSpacing: "0.12em",
                        color: a.color,
                      }}
                    >
                      {a.name}
                    </span>
                    <span className="font-mono text-[11px] text-magi-dim">{a.role}</span>
                  </div>
                  <p className="text-magi-text/65 text-[15px] leading-relaxed">{a.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div className="section-rule max-w-6xl mx-auto px-8" />

      {/* ── Arbitration Engine ────────────────────────────────────── */}
      <section className="py-20 px-8 max-w-6xl mx-auto">
        <div className="mb-14">
          <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/70 uppercase mb-4">
            Decision Logic
          </p>
          <h2
            style={{
              fontFamily: "Oswald, sans-serif",
              fontWeight: 600,
              fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
              letterSpacing: "0.08em",
              lineHeight: 1,
            }}
            className="text-magi-text"
          >
            ARBITRATION ENGINE
          </h2>
          <p className="text-magi-dim/60 text-sm mt-3 font-mono">
            Deterministic Python engine — no LLM. Five rules evaluated in order.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {RULES.map((r) => (
            <div
              key={r.id}
              className="flex items-start gap-6 py-5 border-b border-magi-border/30 last:border-0"
            >
              <span
                style={{
                  fontFamily: "Oswald, sans-serif",
                  fontWeight: 700,
                  fontSize: "2rem",
                  lineHeight: 1,
                  color: "#c1121f",
                  opacity: 0.2,
                  flexShrink: 0,
                  width: "3rem",
                }}
              >
                {r.id}
              </span>
              <div>
                <p className="font-mono text-sm text-magi-accent font-medium mb-1">{r.name}</p>
                <p className="text-magi-text/60 text-sm">{r.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div className="section-rule max-w-6xl mx-auto px-8" />

      {/* ── System Diagram ────────────────────────────────────────── */}
      <section className="py-20 px-8 max-w-6xl mx-auto">
        <div className="mb-10">
          <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/70 uppercase mb-4">
            System Diagram
          </p>
          <h2
            style={{
              fontFamily: "Oswald, sans-serif",
              fontWeight: 600,
              fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
              letterSpacing: "0.08em",
              lineHeight: 1,
            }}
            className="text-magi-text"
          >
            ARCHITECTURE
          </h2>
        </div>
        <pre
          style={{ background: "#0C1018", border: "1px solid #1C2535", borderRadius: "2px" }}
          className="p-6 text-magi-dim/60 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre"
        >
          {ARCH_DIAGRAM}
        </pre>
      </section>

      {/* Divider */}
      <div className="section-rule max-w-6xl mx-auto px-8" />

      {/* ── Tech Stack ────────────────────────────────────────────── */}
      <section className="py-20 px-8 max-w-6xl mx-auto">
        <div className="mb-10">
          <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/70 uppercase mb-4">
            Technology
          </p>
          <h2
            style={{
              fontFamily: "Oswald, sans-serif",
              fontWeight: 600,
              fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
              letterSpacing: "0.08em",
              lineHeight: 1,
            }}
            className="text-magi-text"
          >
            TECH STACK
          </h2>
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
              style={{ background: "#0C1018", border: "1px solid #1C2535", borderRadius: "2px", padding: "1.25rem 1.5rem" }}
            >
              <p className="font-mono text-[10px] text-magi-dim/50 uppercase tracking-widest mb-1.5">{label}</p>
              <p className="text-magi-text/80 text-sm">{val}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
