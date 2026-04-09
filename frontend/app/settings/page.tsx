"use client";

import { useState } from "react";
import { useSettings } from "@/hooks/useSettings";
import { setApiKey, removeApiKey } from "@/lib/api";

export default function SettingsPage() {
  const { settings, loading, saving, saved, error, save, reload } = useSettings();

  // API key management state
  const [keyInput, setKeyInput] = useState("");
  const [keyMode, setKeyMode] = useState<"idle" | "entering" | "saving" | "removing">("idle");
  const [keyError, setKeyError] = useState<string | null>(null);

  const handleSave = () => {
    save({
      routing_mode: settings.routing_mode,
      ollama_mode: settings.ollama_mode,
      model_melchior: settings.model_melchior,
      model_balthasar: settings.model_balthasar,
      model_casper: settings.model_casper,
    });
  };

  const handleSetKey = async () => {
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setKeyError("API key cannot be empty");
      return;
    }
    setKeyMode("saving");
    setKeyError(null);
    try {
      await setApiKey(trimmed);
      setKeyInput("");
      setKeyMode("idle");
      reload(); // refresh settings to pick up api_key_configured=true
    } catch (e) {
      setKeyError(e instanceof Error ? e.message : "Failed to save key");
      setKeyMode("entering");
    }
  };

  const handleRemoveKey = async () => {
    setKeyMode("removing");
    setKeyError(null);
    try {
      await removeApiKey();
      setKeyMode("idle");
      reload();
    } catch (e) {
      setKeyError(e instanceof Error ? e.message : "Failed to remove key");
      setKeyMode("idle");
    }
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

  // Determine API key UI state
  const isCloud = settings.ollama_mode === "cloud";
  const keyConfigured = settings.api_key_configured;
  const showKeyInput = isCloud && (!keyConfigured || keyMode === "entering");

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

        {/* ── Ollama Mode (Local / Cloud) ─────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14 first:pt-0">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
              01 — Ollama Mode
            </p>
            <h2
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
              className="text-magi-text mb-4"
            >
              Execution Host
            </h2>
            <p className="text-magi-dim/55 text-sm leading-relaxed">
              Choose where Ollama models run.{" "}
              <strong className="text-magi-text/70">Local</strong> uses your machine&apos;s Ollama instance.{" "}
              <strong className="text-magi-text/70">Cloud</strong> calls the Ollama cloud API with an API key.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {/* Mode toggle buttons */}
            <div className="flex gap-4 flex-wrap">
              {["local", "cloud"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => save({ ollama_mode: mode })}
                  style={{
                    background: settings.ollama_mode === mode ? "rgba(193,18,31,0.08)" : "#111111",
                    border: `1px solid ${settings.ollama_mode === mode ? "#c1121f" : "#222222"}`,
                    borderRadius: "2px",
                  }}
                  className={`px-10 py-5 font-mono text-sm tracking-[0.2em] transition-all ${
                    settings.ollama_mode === mode
                      ? "text-magi-accent"
                      : "text-magi-dim/50 hover:text-magi-dim hover:border-magi-border-bright"
                  }`}
                >
                  {mode.toUpperCase()}
                  {settings.ollama_mode === mode && (
                    <span className="block text-[9px] tracking-widest text-magi-accent/50 mt-1">ACTIVE</span>
                  )}
                </button>
              ))}
            </div>

            {/* Host display */}
            <div
              style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
              className="p-4 flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-[9px] text-magi-dim/40 tracking-widest w-14 shrink-0">HOST</span>
                <span className="font-mono text-xs text-magi-text/70 truncate">
                  {settings.effective_ollama_host}
                </span>
              </div>

              {/* API Key status — only visible in cloud mode */}
              {isCloud && !showKeyInput && keyConfigured && (
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-[9px] text-magi-dim/40 tracking-widest w-14 shrink-0">KEY</span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-magi-approve" />
                    <span className="font-mono text-xs text-magi-approve">Configured</span>
                  </span>
                  <div className="flex gap-2 ml-auto">
                    <button
                      onClick={() => { setKeyMode("entering"); setKeyInput(""); setKeyError(null); }}
                      className="font-mono text-[10px] tracking-widest text-magi-dim/50 hover:text-magi-text transition-colors px-3 py-1.5"
                      style={{ border: "1px solid #222222", borderRadius: "2px" }}
                    >
                      REPLACE
                    </button>
                    <button
                      onClick={handleRemoveKey}
                      disabled={keyMode === "removing"}
                      className="font-mono text-[10px] tracking-widest text-magi-cas/70 hover:text-magi-cas transition-colors px-3 py-1.5"
                      style={{ border: "1px solid rgba(230,57,70,0.3)", borderRadius: "2px" }}
                    >
                      {keyMode === "removing" ? "REMOVING…" : "REMOVE"}
                    </button>
                  </div>
                </div>
              )}

              {/* API Key input — entering or not yet configured */}
              {isCloud && showKeyInput && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[9px] text-magi-dim/40 tracking-widest w-14 shrink-0">KEY</span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-magi-reject" />
                      <span className="font-mono text-xs text-magi-reject">
                        {keyMode === "entering" ? "Enter new key" : "Not configured"}
                      </span>
                    </span>
                  </div>
                  <div className="flex gap-3 items-stretch">
                    <input
                      type="password"
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleSetKey(); }}
                      className="flex-1 min-w-0 outline-none font-mono text-sm text-magi-text placeholder:text-magi-dim/25"
                      placeholder="Paste your Ollama API key…"
                      autoComplete="off"
                      style={{
                        background: "#080808",
                        border: "1px solid #222222",
                        borderRadius: "2px",
                        padding: "0.75rem 1rem",
                      }}
                    />
                    <button
                      onClick={handleSetKey}
                      disabled={keyMode === "saving"}
                      className="btn-primary text-xs px-6 tracking-[0.15em] shrink-0"
                    >
                      {keyMode === "saving" ? "SAVING…" : "SAVE KEY"}
                    </button>
                    {keyMode === "entering" && keyConfigured && (
                      <button
                        onClick={() => setKeyMode("idle")}
                        className="font-mono text-[10px] text-magi-dim/40 hover:text-magi-dim px-3 shrink-0"
                      >
                        CANCEL
                      </button>
                    )}
                  </div>
                  {keyError && (
                    <p className="font-mono text-xs text-magi-cas">{keyError}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Routing Mode ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
              02 — Routing Mode
            </p>
            <h2
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
              className="text-magi-text mb-4"
            >
              Provider
            </h2>
            <p className="text-magi-dim/55 text-sm leading-relaxed">
              Select the LLM provider backend.{" "}
              <strong className="text-magi-text/70">Ollama</strong> uses the host configured above.{" "}
              <strong className="text-magi-text/70">OpenClaude</strong> routes via a proxy.
            </p>
          </div>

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
          </div>
        </div>

        {/* ── Model Overrides ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
              03 — Model Assignment
            </p>
            <h2
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
              className="text-magi-text mb-4"
            >
              Agent Models
            </h2>
            <p className="text-magi-dim/55 text-sm leading-relaxed">
              Override which model each agent uses. Works with both local and cloud Ollama.
              Fields save automatically on blur.
            </p>
            <p className="text-magi-dim/30 text-xs font-mono mt-4">
              Local:{" "}
              <kbd style={{ background: "#080808", border: "1px solid #222222", borderRadius: "2px", padding: "1px 6px" }}>
                llama3
              </kbd>
              {" · Cloud: "}
              <kbd style={{ background: "#080808", border: "1px solid #222222", borderRadius: "2px", padding: "1px 6px" }}>
                gpt-oss:120b
              </kbd>
            </p>
          </div>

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
              04 — Persist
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
