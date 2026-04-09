import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — MAGI System Architecture",
  description: "Learn how MAGI works: three AI agents, one arbitration engine.",
};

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
│   OpenClaudeAdapter (Phase 2): localhost:4000/v1/chat        │
└──────────────────────────────────────────────────────────────┘
                          │
                   [Ollama runtime]
                   minimax-m2.7:cloud
`.trim();

const RULES = [
  { id: "1", name: "Safety Gate", desc: "If CASPER rejects with ≥ 70% confidence → block output entirely." },
  { id: "2", name: "Majority Vote", desc: "If ≥ 2 agents approve → select the highest-scoring approver." },
  { id: "3", name: "CASPER Revise", desc: "If CASPER flags revision with ≥ 60% confidence → annotate primary answer with risk flags." },
  { id: "4", name: "Low Confidence Fallback", desc: "If all agents < 40% confidence → return uncertain message." },
  { id: "5", name: "Default Merge", desc: "No clear result → MELCHIOR selected as primary by role priority." },
];

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <div className="mb-12">
        <p className="font-mono text-xs tracking-widest text-magi-dim mb-2 uppercase">Architecture & Concept</p>
        <h1 className="text-4xl font-bold text-magi-mel glow-mel font-mono mb-4">About MAGI</h1>
        <p className="text-magi-text/80 text-lg leading-relaxed">
          MAGI is a multi-agent AI orchestration platform inspired by the supercomputer from Neon Genesis Evangelion.
          Unlike a single chatbot, MAGI routes every query through three distinct AI agents, each with a specialized
          cognitive role, and resolves disagreements with a deterministic arbitration engine.
        </p>
      </div>

      {/* Agents */}
      <section className="mb-14">
        <h2 className="text-xl font-bold text-magi-text mb-6 font-mono tracking-wide">The Three Intelligences</h2>
        <div className="flex flex-col gap-4">
          {[
            { name: "MELCHIOR", color: "#00b4d8", role: "Analytical · Logical · Precise", body: "MELCHIOR is the scientific mind. It prioritizes factual correctness, structured reasoning, and technical precision. When in doubt, it reports uncertainty rather than speculate." },
            { name: "BALTHASAR", color: "#f4a261", role: "Expressive · Human-centered · Clear", body: "BALTHASAR is the communicative mind. It optimizes for clarity and practical usefulness, writing answers that a non-expert can understand and act upon immediately." },
            { name: "CASPER", color: "#e63946", role: "Critical · Adversarial · Safety-focused", body: "CASPER is the adversarial mind. It reviews independently, looking for factual errors, hallucinations, unsafe advice, and caveats the other agents may have missed." },
          ].map((a) => (
            <div key={a.name} className="panel p-5 border border-magi-border flex gap-4">
              <div className="w-2 rounded-full flex-shrink-0" style={{ background: a.color }} />
              <div>
                <span className="font-mono text-sm font-bold" style={{ color: a.color }}>{a.name}</span>
                <span className="text-magi-dim text-xs ml-3">{a.role}</span>
                <p className="text-magi-text/80 text-sm mt-1 leading-relaxed">{a.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Arbitration */}
      <section className="mb-14">
        <h2 className="text-xl font-bold text-magi-text mb-6 font-mono tracking-wide">Arbitration Engine</h2>
        <p className="text-magi-dim text-sm mb-5">
          The arbiter is a deterministic Python engine — no LLM required. Five rules are evaluated in order:
        </p>
        <div className="flex flex-col gap-3">
          {RULES.map((r) => (
            <div key={r.id} className="panel p-4 border border-magi-border flex gap-4">
              <span className="font-mono text-2xl font-bold text-magi-mel/30 w-8 flex-shrink-0">{r.id}</span>
              <div>
                <p className="font-mono text-sm text-magi-mel font-medium">{r.name}</p>
                <p className="text-magi-dim text-sm">{r.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture diagram */}
      <section className="mb-14">
        <h2 className="text-xl font-bold text-magi-text mb-6 font-mono tracking-wide">System Diagram</h2>
        <pre className="panel p-5 border border-magi-border text-magi-dim text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre">
          {ARCH_DIAGRAM}
        </pre>
      </section>

      {/* Tech stack */}
      <section>
        <h2 className="text-xl font-bold text-magi-text mb-6 font-mono tracking-wide">Technology Stack</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            ["Frontend", "Next.js 14 + TypeScript"],
            ["Styling", "Tailwind CSS + Framer Motion"],
            ["Backend", "FastAPI (Python 3.11)"],
            ["Agents", "Asyncio parallel execution"],
            ["Models", "Ollama (minimax-m2.7:cloud)"],
            ["Phase 2", "OpenClaude HTTP proxy"],
          ].map(([label, val]) => (
            <div key={label} className="panel p-3 border border-magi-border">
              <p className="font-mono text-[10px] text-magi-dim uppercase tracking-widest mb-1">{label}</p>
              <p className="text-sm text-magi-text">{val}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
