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
    bg: "rgba(0,180,216,0.05)",
    border: "rgba(0,180,216,0.25)",
    initial: "M",
  },
  {
    id: "balthasar",
    name: "BALTHASAR",
    role: "Expressive · Human-centered · Clear",
    desc: "Optimizes communication quality and practical usefulness. The empathic voice of MAGI — clear, engaging, accessible.",
    color: "#f4a261",
    bg: "rgba(244,162,97,0.05)",
    border: "rgba(244,162,97,0.25)",
    initial: "B",
  },
  {
    id: "casper",
    name: "CASPER",
    role: "Critical · Adversarial · Safety-focused",
    desc: "Detects errors, hallucinations, and unsafe outputs. The auditor of MAGI — skeptical, incisive, relentless.",
    color: "#e63946",
    bg: "rgba(230,57,70,0.05)",
    border: "rgba(230,57,70,0.25)",
    initial: "C",
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="grid-bg min-h-[80vh] flex flex-col items-center justify-center px-6 text-center relative">
        {/* BG glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-5 pointer-events-none" style={{ background: "#00b4d8" }} />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-5 pointer-events-none" style={{ background: "#e63946" }} />

        {/* Logo MAGI diamond */}
        <div className="relative w-24 h-24 mb-8">
          <div className="absolute inset-0 border-2 border-magi-mel/20 rotate-45" />
          <div className="absolute inset-2 border border-magi-mel/40 rotate-45" />
          <div className="absolute inset-4 border border-magi-mel rotate-45" />
          <div className="absolute inset-6 bg-magi-mel/20 rotate-45" />
        </div>

        <div className="font-mono text-xs tracking-[0.4em] text-magi-dim mb-3 uppercase">
          Nerv Advanced Intelligence Laboratory
        </div>
        <h1 className="font-mono text-5xl md:text-7xl font-bold text-magi-mel glow-mel tracking-wider mb-4">
          MAGI
        </h1>
        <p className="font-mono text-sm tracking-widest text-magi-dim mb-2">
          SYSTEM · MULTI-AGENT INTELLIGENCE
        </p>
        <p className="text-magi-text/80 text-lg max-w-xl mb-10 leading-relaxed">
          Three specialized AI minds. One deterministic arbiter. Every query deliberated in parallel.
        </p>

        <div className="flex items-center gap-4 flex-wrap justify-center">
          <Link href="/console">
            <button className="btn-primary text-base px-8 py-3">
              ▶ LAUNCH CONSOLE
            </button>
          </Link>
          <Link href="/about">
            <button className="btn-ghost px-8 py-3">
              LEARN MORE
            </button>
          </Link>
        </div>

        {/* Breadcrumb line */}
        <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-3 font-mono text-xs text-magi-dim/40">
          <span className="w-12 h-px bg-magi-border" />
          MELCHIOR · BALTHASAR · CASPER
          <span className="w-12 h-px bg-magi-border" />
        </div>
      </section>

      {/* Agent intro cards */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="font-mono text-xs tracking-widest text-magi-dim mb-2 uppercase">
            The Three Intelligences
          </p>
          <h2 className="text-3xl font-bold text-magi-text">
            Meet the MAGI Agents
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {AGENTS.map((a) => (
            <div
              key={a.id}
              className="panel p-6 border transition-all duration-300 hover:shadow-lg group relative overflow-hidden"
              style={{ borderColor: a.border, background: a.bg }}
            >
              <div className="absolute top-0 left-0 w-16 h-px" style={{ background: a.color, opacity: 0.6 }} />
              <div className="absolute top-0 left-0 w-px h-8" style={{ background: a.color, opacity: 0.6 }} />

              <div
                className="w-10 h-10 rounded-sm flex items-center justify-center font-mono text-lg font-bold mb-4"
                style={{ background: `${a.color}20`, color: a.color, border: `1px solid ${a.color}40` }}
              >
                {a.initial}
              </div>
              <h3 className="font-mono text-base font-bold tracking-widest mb-1" style={{ color: a.color }}>
                {a.name}
              </h3>
              <p className="text-magi-dim text-xs mb-3">{a.role}</p>
              <p className="text-magi-text/80 text-sm leading-relaxed">{a.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-6 border-t border-magi-border grid-bg">
        <div className="max-w-4xl mx-auto text-center mb-10">
          <h2 className="text-2xl font-bold mb-3">How MAGI Works</h2>
          <p className="text-magi-dim">Three deliberations. One decision. Full transparency.</p>
        </div>
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { step: "01", label: "INPUT", desc: "You enter a query." },
            { step: "02", label: "DELIBERATE", desc: "All 3 agents process in parallel." },
            { step: "03", label: "ARBITRATE", desc: "Deterministic engine evaluates outputs." },
            { step: "04", label: "VERDICT", desc: "Final answer delivered with full reasoning." },
          ].map((s) => (
            <div key={s.step} className="panel p-4 border border-magi-border text-center">
              <div className="font-mono text-3xl font-bold text-magi-mel/30 mb-2">{s.step}</div>
              <div className="font-mono text-xs text-magi-mel tracking-widest mb-1">{s.label}</div>
              <div className="text-magi-dim text-sm">{s.desc}</div>
            </div>
          ))}
        </div>

        <div className="flex justify-center mt-10">
          <Link href="/console">
            <button className="btn-primary px-10 py-3 text-base">
              ▶ TRY IT NOW
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
}
