"use client";

import { useSettings } from "@/hooks/useSettings";

export default function SettingsPage() {
  const { settings, loading, saving, saved, error, save } = useSettings();

  const handleSave = () => {
    save({
      routing_mode: settings.routing_mode,
      model_melchior: settings.model_melchior,
      model_balthasar: settings.model_balthasar,
      model_casper: settings.model_casper,
    });
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <span className="font-mono text-magi-dim/40 text-xs tracking-[0.35em] animate-pulse">
          LOADING CONFIGURATION...
        </span>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-64px)]">

      {/* ── HEADER ─────────────────────────────────────────────────── */}
      <div className="relative border-b border-magi-border/40 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-20" />
        <div className="relative max-w-7xl mx-auto px-8 md:px-16 py-20">
          <p className="font-mono text-[10px] tracking-[0.35em] text-magi-dim/40 uppercase mb-6">
            System Configuration
          </p>
          <div className="flex items-end justify-between gap-8 flex-wrap">
            <h1
              style={{
                fontFamily: "Oswald, sans-serif",
                fontWeight: 700,
                fontSize: "clamp(3rem, 8vw, 6rem)",
                letterSpacing: "0.08em",
                lineHeight: 0.9,
                color: "#c1121f",
                textShadow: "0 0 60px rgba(193,18,31,0.25)",
              }}
            >
              SETTINGS
            </h1>
            <p className="text-magi-dim/40 text-xs font-mono pb-2">
              Persisted in PostgreSQL · Survives backend restarts
            </p>
          </div>
        </div>
      </div>

      {/* ── CONTENT ────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-8 md:px-16 py-16 space-y-0 divide-y divide-magi-border/30">

        {/* ── Routing Mode ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14 first:pt-0">

          {/* Left — label + description */}
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
              01 — Routing Mode
            </p>
            <h2
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
              className="text-magi-text mb-4"
            >
              Provider
            </h2>
            <p className="text-magi-dim/55 text-sm leading-relaxed">
              Where agent requests are sent. <strong className="text-magi-text/70">Ollama</strong> calls
              the local HTTP API directly. <strong className="text-magi-text/70">OpenClaude</strong> routes
              via the proxy at <span className="font-mono text-magi-dim/60 text-xs">localhost:4000</span>.
            </p>
          </div>

          {/* Right — controls */}
          <div className="flex flex-col gap-5">
            <div className="flex gap-4 flex-wrap">
              {["ollama", "openclaude"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => save({ routing_mode: mode })}
                  style={{
                    background: settings.routing_mode === mode ? "rgba(193,18,31,0.08)" : "#111111",
                    border: `1px solid ${settings.routing_mode === mode ? "#c1121f" : "#222222"}`,
                    borderRadius: "2px",
                  }}
                  className={`px-10 py-5 font-mono text-sm tracking-[0.2em] transition-all ${
                    settings.routing_mode === mode
                      ? "text-magi-accent"
                      : "text-magi-dim/50 hover:text-magi-dim hover:border-magi-border-bright"
                  }`}
                >
                  {mode.toUpperCase()}
                  {settings.routing_mode === mode && (
                    <span className="block text-[9px] tracking-widest text-magi-accent/50 mt-1">ACTIVE</span>
                  )}
                </button>
              ))}
            </div>
            <p className="text-magi-dim/35 text-xs font-mono">
              {settings.routing_mode === "ollama"
                ? "→ Direct Ollama HTTP API — no proxy required."
                : "→ Routes via OpenClaude proxy (localhost:4000). Ensure OpenClaude is running."}
            </p>
          </div>
        </div>

        {/* ── Model Overrides ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14">

          {/* Left */}
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
              02 — Model Assignment
            </p>
            <h2
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
              className="text-magi-text mb-4"
            >
              Agent Models
            </h2>
            <p className="text-magi-dim/55 text-sm leading-relaxed">
              Override which Ollama model each agent uses. Any model available in your
              local Ollama installation works. Fields save automatically on blur.
            </p>
            <p className="text-magi-dim/30 text-xs font-mono mt-4">
              Example:{" "}
              <kbd style={{ background: "#080808", border: "1px solid #222222", borderRadius: "2px", padding: "1px 6px" }}>
                llama3
              </kbd>
              {" "}or{" "}
              <kbd style={{ background: "#080808", border: "1px solid #222222", borderRadius: "2px", padding: "1px 6px" }}>
                mistral
              </kbd>
            </p>
          </div>

          {/* Right */}
          <div className="flex flex-col gap-5">
            {[
              { label: "MELCHIOR", color: "#00b4d8", key: "model_melchior" as const, role: "Analytical · Logical · Precise" },
              { label: "BALTHASAR", color: "#f4a261", key: "model_balthasar" as const, role: "Expressive · Human-centered · Clear" },
              { label: "CASPER", color: "#e63946", key: "model_casper" as const, role: "Critical · Adversarial · Safety-focused" },
            ].map((a) => (
              <div
                key={a.key}
                style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
                className="p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span
                      style={{
                        fontFamily: "Oswald, sans-serif",
                        fontWeight: 600,
                        fontSize: "1rem",
                        letterSpacing: "0.12em",
                        color: a.color,
                      }}
                    >
                      {a.label}
                    </span>
                    <span className="font-mono text-[10px] text-magi-dim/35 ml-3 tracking-wider">
                      {a.role}
                    </span>
                  </div>
                </div>
                <input
                  type="text"
                  value={settings[a.key]}
                  onChange={(e) => save({ [a.key]: e.target.value })}
                  onBlur={(e) => save({ [a.key]: e.target.value })}
                  className="w-full outline-none font-mono text-sm text-magi-text placeholder:text-magi-dim/25 transition-all"
                  placeholder="model name…"
                  style={{
                    background: "#080808",
                    border: "1px solid #222222",
                    borderRadius: "2px",
                    padding: "0.75rem 1rem",
                  }}
                  onFocus={(e) => { e.target.style.borderColor = `${a.color}40`; }}
                  onBlurCapture={(e) => { e.target.style.borderColor = "#222222"; }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ── Save All ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
              03 — Persist
            </p>
            <h2
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
              className="text-magi-text mb-4"
            >
              Save All
            </h2>
            <p className="text-magi-dim/55 text-sm leading-relaxed">
              Commit the full configuration to the database in one operation.
              When the database is unavailable, defaults from{" "}
              <kbd style={{ background: "#080808", border: "1px solid #222222", borderRadius: "2px", padding: "1px 6px" }} className="font-mono">
                .env
              </kbd>{" "}
              are used.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary text-xs px-10 py-4 tracking-[0.2em]"
            >
              {saving ? "SAVING…" : "▶ SAVE ALL"}
            </button>
            {saved && (
              <span className="font-mono text-xs tracking-widest" style={{ color: "#238636" }}>
                ✓ SAVED
              </span>
            )}
            {error && (
              <span className="font-mono text-xs text-magi-cas tracking-widest">✗ {error}</span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
