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
      <div className="max-w-2xl mx-auto px-6 py-16 font-mono text-magi-dim text-sm animate-pulse">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <div className="mb-10">
        <p className="font-mono text-[10px] tracking-widest text-magi-dim mb-2 uppercase">
          Configuration
        </p>
        <h1 className="font-mono text-3xl font-bold text-magi-mel glow-mel">
          Settings
        </h1>
        <p className="text-magi-dim text-sm mt-2">
          Settings are persisted in the database and survive backend restarts.
        </p>
      </div>

      {/* Routing mode */}
      <div className="panel p-6 border border-magi-border mb-5">
        <h2 className="font-mono text-xs text-magi-mel mb-4 tracking-widest uppercase">
          Routing Mode
        </h2>
        <div className="flex gap-3">
          {["ollama", "openclaude"].map((mode) => (
            <button
              key={mode}
              onClick={() => save({ routing_mode: mode })}
              className={`px-5 py-2 font-mono text-sm border rounded-sm transition-all ${
                settings.routing_mode === mode
                  ? "border-magi-mel bg-magi-mel/10 text-magi-mel"
                  : "border-magi-border text-magi-dim hover:border-magi-mel/40"
              }`}
            >
              {mode.toUpperCase()}
            </button>
          ))}
        </div>
        <p className="text-magi-dim text-xs mt-3">
          {settings.routing_mode === "ollama"
            ? "Direct Ollama HTTP API — local models, no proxy."
            : "Routes via OpenClaude proxy (localhost:4000). Requires OpenClaude running."}
        </p>
      </div>

      {/* Model overrides */}
      <div className="panel p-6 border border-magi-border mb-5">
        <h2 className="font-mono text-xs text-magi-mel mb-4 tracking-widest uppercase">
          Model Overrides
        </h2>
        <div className="flex flex-col gap-4">
          {[
            {
              label: "MELCHIOR",
              color: "text-magi-mel",
              key: "model_melchior" as const,
            },
            {
              label: "BALTHASAR",
              color: "text-magi-bal",
              key: "model_balthasar" as const,
            },
            {
              label: "CASPER",
              color: "text-magi-cas",
              key: "model_casper" as const,
            },
          ].map((a) => (
            <div key={a.key} className="flex items-center gap-3">
              <label className={`font-mono text-xs w-24 flex-shrink-0 ${a.color}`}>
                {a.label}
              </label>
              <input
                type="text"
                value={settings[a.key]}
                onChange={(e) =>
                  save({ [a.key]: e.target.value })
                }
                onBlur={(e) => save({ [a.key]: e.target.value })}
                className="flex-1 bg-magi-bg border border-magi-border rounded-sm px-3 py-1.5
                           font-mono text-sm text-magi-text outline-none
                           focus:border-magi-mel/60 transition-colors"
              />
            </div>
          ))}
        </div>
        <p className="text-magi-dim text-xs mt-3">
          Any model available in your Ollama install, e.g.{" "}
          <kbd className="font-mono bg-magi-surface px-1">llama3</kbd>,{" "}
          <kbd className="font-mono bg-magi-surface px-1">deepseek-r1</kbd>.
          Each field auto-saves on blur.
        </p>
      </div>

      {/* Save all */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary"
        >
          {saving ? "SAVING…" : "SAVE ALL"}
        </button>
        {saved && (
          <span className="font-mono text-xs" style={{ color: "#238636" }}>
            ✓ Saved to database
          </span>
        )}
        {error && (
          <span className="font-mono text-xs text-magi-cas">✗ {error}</span>
        )}
      </div>

      {/* DB note */}
      <div className="mt-8 p-4 border border-magi-border/40 bg-magi-surface rounded-sm">
        <p className="text-magi-dim text-xs font-mono">
          NOTE: Settings are backed by PostgreSQL and survive restarts.
          When the database is unavailable, defaults from{" "}
          <kbd className="bg-magi-bg px-1 rounded">.env</kbd> are used.
        </p>
      </div>
    </div>
  );
}
