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
      <div className="max-w-3xl mx-auto px-8 py-20 font-mono text-magi-dim/50 text-sm animate-pulse tracking-widest">
        LOADING CONFIGURATION...
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Header */}
      <div className="border-b border-magi-border/40">
        <div className="max-w-3xl mx-auto px-8 py-16">
          <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/70 uppercase mb-4">
            System Configuration
          </p>
          <h1
            style={{
              fontFamily: "Oswald, sans-serif",
              fontWeight: 700,
              fontSize: "clamp(2rem, 6vw, 3.5rem)",
              letterSpacing: "0.08em",
              lineHeight: 1,
              color: "#c1121f",
            }}
          >
            SETTINGS
          </h1>
          <p className="text-magi-dim/50 text-sm mt-4 font-mono">
            Persisted in PostgreSQL. Survives backend restarts.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-8 py-16 space-y-8">

        {/* Routing Mode */}
        <div
          style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
        >
          <div className="px-6 py-5 border-b border-magi-border/40">
            <h2 className="font-mono text-[10px] tracking-[0.25em] text-magi-dim/70 uppercase">
              Routing Mode
            </h2>
          </div>
          <div className="p-6">
            <div className="flex gap-3 mb-4">
              {["ollama", "openclaude"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => save({ routing_mode: mode })}
                  className={`px-6 py-3 font-mono text-xs border rounded-sm transition-all tracking-widest ${
                    settings.routing_mode === mode
                      ? "border-magi-accent bg-magi-accent/10 text-magi-accent"
                      : "border-magi-border text-magi-dim/60 hover:border-magi-border-bright hover:text-magi-dim"
                  }`}
                >
                  {mode.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="text-magi-dim/50 text-xs font-mono">
              {settings.routing_mode === "ollama"
                ? "Direct Ollama HTTP API — local models, no proxy."
                : "Routes via OpenClaude proxy (localhost:4000). Requires OpenClaude running."}
            </p>
          </div>
        </div>

        {/* Model Overrides */}
        <div
          style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
        >
          <div className="px-6 py-5 border-b border-magi-border/40">
            <h2 className="font-mono text-[10px] tracking-[0.25em] text-magi-dim/70 uppercase">
              Model Overrides
            </h2>
          </div>
          <div className="p-6 space-y-5">
            {[
              { label: "MELCHIOR", color: "#00b4d8", key: "model_melchior" as const },
              { label: "BALTHASAR", color: "#f4a261", key: "model_balthasar" as const },
              { label: "CASPER", color: "#e63946", key: "model_casper" as const },
            ].map((a) => (
              <div key={a.key} className="flex items-center gap-5">
                <label
                  className="font-mono text-xs w-28 shrink-0 tracking-widest"
                  style={{ color: a.color }}
                >
                  {a.label}
                </label>
                <input
                  type="text"
                  value={settings[a.key]}
                  onChange={(e) => save({ [a.key]: e.target.value })}
                  onBlur={(e) => save({ [a.key]: e.target.value })}
                  className="flex-1 outline-none font-mono text-sm text-magi-text placeholder:text-magi-dim/30 transition-colors"
                  style={{
                    background: "#080808",
                    border: "1px solid #222222",
                    borderRadius: "2px",
                    padding: "0.625rem 0.875rem",
                  }}
                  onFocus={(e) => { e.target.style.borderColor = "#c1121f40"; }}
                  onBlurCapture={(e) => { e.target.style.borderColor = "#222222"; }}
                />
              </div>
            ))}
            <p className="text-magi-dim/40 text-xs font-mono pt-1">
              Any Ollama model, e.g.{" "}
              <kbd style={{ background: "#080808", border: "1px solid #222222", borderRadius: "2px", padding: "1px 6px" }} className="font-mono">
                llama3
              </kbd>
              . Fields auto-save on blur.
            </p>
          </div>
        </div>

        {/* Save All */}
        <div className="flex items-center gap-5 pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary text-xs px-8 py-3 tracking-widest"
          >
            {saving ? "SAVING…" : "SAVE ALL"}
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

        {/* Note */}
        <p className="text-magi-dim/30 text-xs font-mono">
          When the database is unavailable, defaults from{" "}
          <kbd style={{ background: "#080808", border: "1px solid #222222", borderRadius: "2px", padding: "1px 6px" }} className="font-mono">
            .env
          </kbd>{" "}
          are used.
        </p>
      </div>
    </div>
  );
}
