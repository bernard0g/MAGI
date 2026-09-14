"use client";

import { useState, useEffect, useCallback } from "react";
import { useSettings } from "@/hooks/useSettings";
import { setApiKey, removeApiKey, listAvailableModels, setN8nWebhook, removeN8nWebhook } from "@/lib/api";
import type { ModelEntry } from "@/types/magi";

export default function SettingsPage() {
  const { settings, loading, saving, saved, error, save, reload } = useSettings();

  // API key management state
  const [keyInput, setKeyInput] = useState("");
  const [keyMode, setKeyMode] = useState<"idle" | "entering" | "saving" | "removing">("idle");
  const [keyError, setKeyError] = useState<string | null>(null);

  // n8n webhook management state
  const [webhookInput, setWebhookInput] = useState("");
  const [webhookMode, setWebhookMode] = useState<"idle" | "entering" | "saving" | "removing">("idle");
  const [webhookError, setWebhookError] = useState<string | null>(null);

  // Available models for dropdown
  const [availableModels, setAvailableModels] = useState<ModelEntry[]>([]);
  const [modelsLoading, setModelsLoading] = useState(false);

  // Load models when provider changes or key is configured
  const loadModels = useCallback(async () => {
    setModelsLoading(true);
    try {
      const models = await listAvailableModels();
      setAvailableModels(models);
    } catch {
      setAvailableModels([]);
    } finally {
      setModelsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (settings.api_key_configured) {
      loadModels();
    }
  }, [settings.api_key_configured, settings.routing_mode, loadModels]);

  const handleSetKey = async () => {
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setKeyError("API key cannot be empty");
      return;
    }
    setKeyMode("saving");
    setKeyError(null);
    try {
      const provider = settings.routing_mode === "ollama" ? "ollama" : "openrouter";
      await setApiKey(trimmed, provider);
      setKeyInput("");
      setKeyMode("idle");
      reload();
    } catch (e) {
      setKeyError(e instanceof Error ? e.message : "Failed to save key");
      setKeyMode("entering");
    }
  };

  const handleRemoveKey = async () => {
    setKeyMode("removing");
    setKeyError(null);
    try {
      const provider = settings.routing_mode === "ollama" ? "ollama" : "openrouter";
      await removeApiKey(provider);
      setKeyMode("idle");
      reload();
    } catch (e) {
      setKeyError(e instanceof Error ? e.message : "Failed to remove key");
      setKeyMode("idle");
    }
  };

  const handleSetWebhook = async () => {
    const trimmed = webhookInput.trim();
    if (!trimmed) {
      setWebhookError("Webhook URL cannot be empty");
      return;
    }
    setWebhookMode("saving");
    setWebhookError(null);
    try {
      await setN8nWebhook(trimmed);
      setWebhookInput("");
      setWebhookMode("idle");
      reload();
    } catch (e) {
      setWebhookError(e instanceof Error ? e.message : "Failed to save webhook");
      setWebhookMode("entering");
    }
  };

  const handleRemoveWebhook = async () => {
    setWebhookMode("removing");
    setWebhookError(null);
    try {
      await removeN8nWebhook();
      setWebhookMode("idle");
      reload();
    } catch (e) {
      setWebhookError(e instanceof Error ? e.message : "Failed to remove webhook");
      setWebhookMode("idle");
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
  const isOpenRouter = settings.routing_mode === "openrouter";
  const isOllamaCloud = settings.routing_mode === "ollama" && settings.ollama_mode === "cloud";
  const needsKey = isOpenRouter || isOllamaCloud;
  const keyConfigured = settings.api_key_configured;
  const showKeyInput = needsKey && (!keyConfigured || keyMode === "entering");
  const webhookConfigured = settings.n8n_webhook_configured;
  const showWebhookInput = !webhookConfigured || webhookMode === "entering";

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

        {/* ── 01 — Provider Selection ─────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14 first:pt-0">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
              01 — AI Provider
            </p>
            <h2
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
              className="text-magi-text mb-4"
            >
              Provider
            </h2>
            <p className="text-magi-dim/55 text-sm leading-relaxed">
              Choose how the MAGI agents access AI models.{" "}
              <strong className="text-magi-text/70">OpenRouter</strong> gives access to 200+ models via API (recommended).{" "}
              <strong className="text-magi-text/70">Ollama</strong> runs models locally on your machine.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* OpenRouter card */}
              <button
                onClick={() => save({ routing_mode: "openrouter" })}
                style={{
                  background: settings.routing_mode === "openrouter" ? "rgba(193,18,31,0.06)" : "#111111",
                  border: `1px solid ${settings.routing_mode === "openrouter" ? "#c1121f" : "#222222"}`,
                  borderRadius: "2px",
                }}
                className="p-6 text-left transition-all hover:border-magi-border-bright group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.125rem", letterSpacing: "0.1em" }}
                    className={settings.routing_mode === "openrouter" ? "text-magi-accent" : "text-magi-text/70 group-hover:text-magi-text"}
                  >
                    OPENROUTER
                  </span>
                  {settings.routing_mode === "openrouter" && (
                    <span className="font-mono text-[9px] tracking-widest text-magi-accent/60">ACTIVE</span>
                  )}
                </div>
                <p className="text-magi-dim/50 text-xs leading-relaxed mb-3">
                  Cloud API · 200+ models · GPT, Claude, Gemini, Llama, Mistral
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[9px] tracking-widest text-magi-dim/30 px-2 py-0.5"
                    style={{ border: "1px solid #222222", borderRadius: "2px" }}
                  >
                    RECOMMENDED
                  </span>
                  <span className="font-mono text-[9px] tracking-widest text-magi-dim/30 px-2 py-0.5"
                    style={{ border: "1px solid #222222", borderRadius: "2px" }}
                  >
                    NO GPU NEEDED
                  </span>
                </div>
              </button>

              {/* Ollama card */}
              <button
                onClick={() => save({ routing_mode: "ollama" })}
                style={{
                  background: settings.routing_mode === "ollama" ? "rgba(193,18,31,0.06)" : "#111111",
                  border: `1px solid ${settings.routing_mode === "ollama" ? "#c1121f" : "#222222"}`,
                  borderRadius: "2px",
                }}
                className="p-6 text-left transition-all hover:border-magi-border-bright group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.125rem", letterSpacing: "0.1em" }}
                    className={settings.routing_mode === "ollama" ? "text-magi-accent" : "text-magi-text/70 group-hover:text-magi-text"}
                  >
                    OLLAMA
                  </span>
                  {settings.routing_mode === "ollama" && (
                    <span className="font-mono text-[9px] tracking-widest text-magi-accent/60">ACTIVE</span>
                  )}
                </div>
                <p className="text-magi-dim/50 text-xs leading-relaxed mb-3">
                  Local or cloud · Open-source models · Full privacy
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[9px] tracking-widest text-magi-dim/30 px-2 py-0.5"
                    style={{ border: "1px solid #222222", borderRadius: "2px" }}
                  >
                    LOCAL GPU
                  </span>
                </div>
              </button>
            </div>

            {/* Ollama mode toggle — only when ollama is selected */}
            {settings.routing_mode === "ollama" && (
              <div
                style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
                className="p-4"
              >
                <p className="font-mono text-[9px] text-magi-dim/40 tracking-widest mb-3">OLLAMA MODE</p>
                <div className="flex gap-3">
                  {["local", "cloud"].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => save({ ollama_mode: mode })}
                      style={{
                        background: settings.ollama_mode === mode ? "rgba(193,18,31,0.08)" : "#080808",
                        border: `1px solid ${settings.ollama_mode === mode ? "#c1121f" : "#1a1a1a"}`,
                        borderRadius: "2px",
                      }}
                      className={`px-6 py-2.5 font-mono text-xs tracking-[0.15em] transition-all ${
                        settings.ollama_mode === mode
                          ? "text-magi-accent"
                          : "text-magi-dim/50 hover:text-magi-dim"
                      }`}
                    >
                      {mode.toUpperCase()}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3 mt-3">
                  <span className="font-mono text-[9px] text-magi-dim/40 tracking-widest w-10 shrink-0">HOST</span>
                  <span className="font-mono text-xs text-magi-text/70 truncate">
                    {settings.effective_ollama_host}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── 02 — API Key ────────────────────────────────────────── */}
        {needsKey && (
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14">
            <div>
              <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
                02 — Authentication
              </p>
              <h2
                style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
                className="text-magi-text mb-4"
              >
                API Key
              </h2>
              <p className="text-magi-dim/55 text-sm leading-relaxed">
                {isOpenRouter ? (
                  <>
                    Get your free API key at{" "}
                    <a
                      href="https://openrouter.ai/keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-magi-accent hover:text-magi-accent/80 underline underline-offset-2"
                    >
                      openrouter.ai/keys
                    </a>
                    . OpenRouter offers free models and pay-per-use pricing.
                  </>
                ) : (
                  <>
                    Enter your Ollama cloud API key to authenticate with the remote Ollama instance.
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {/* Key configured — show status */}
              {!showKeyInput && keyConfigured && (
                <div
                  style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
                  className="p-5"
                >
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-magi-approve" />
                      <span className="font-mono text-sm text-magi-approve tracking-wider">
                        API KEY CONFIGURED
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setKeyMode("entering"); setKeyInput(""); setKeyError(null); }}
                        className="font-mono text-[10px] tracking-widest text-magi-dim/50 hover:text-magi-text transition-colors px-4 py-2"
                        style={{ border: "1px solid #222222", borderRadius: "2px" }}
                      >
                        REPLACE
                      </button>
                      <button
                        onClick={handleRemoveKey}
                        disabled={keyMode === "removing"}
                        className="font-mono text-[10px] tracking-widest text-magi-cas/70 hover:text-magi-cas transition-colors px-4 py-2"
                        style={{ border: "1px solid rgba(230,57,70,0.3)", borderRadius: "2px" }}
                      >
                        {keyMode === "removing" ? "REMOVING…" : "REMOVE"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Key input */}
              {showKeyInput && (
                <div
                  style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
                  className="p-5"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <span className="w-2 h-2 rounded-full bg-magi-reject" />
                    <span className="font-mono text-xs text-magi-reject tracking-wider">
                      {keyMode === "entering" ? "ENTER NEW KEY" : "NOT CONFIGURED"}
                    </span>
                  </div>
                  <div className="flex gap-3 items-stretch">
                    <input
                      type="password"
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleSetKey(); }}
                      className="flex-1 min-w-0 outline-none font-mono text-sm text-magi-text placeholder:text-magi-dim/25"
                      placeholder={isOpenRouter ? "sk-or-v1-…" : "Paste your API key…"}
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
                      {keyMode === "saving" ? "VALIDATING…" : "SAVE KEY"}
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
                    <p className="font-mono text-xs text-magi-cas mt-3">{keyError}</p>
                  )}
                  {isOpenRouter && (
                    <p className="font-mono text-[10px] text-magi-dim/30 mt-3">
                      The key will be validated against OpenRouter before saving.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── 03 — Agent Models ────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
              {needsKey ? "03" : "02"} — Model Assignment
            </p>
            <h2
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
              className="text-magi-text mb-4"
            >
              Agent Models
            </h2>
            <p className="text-magi-dim/55 text-sm leading-relaxed">
              {isOpenRouter
                ? "Choose which model each MAGI agent uses. All 200+ OpenRouter models are available."
                : "Override which model each agent uses. Must match a model pulled in your Ollama instance."
              }
            </p>
            {availableModels.length > 0 && (
              <p className="font-mono text-[10px] text-magi-dim/30 mt-4">
                {availableModels.length} models available
                {modelsLoading && " · refreshing…"}
              </p>
            )}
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

                {/* Model selector: dropdown if models available, text input as fallback */}
                {availableModels.length > 0 ? (
                  <select
                    value={settings[a.key]}
                    onChange={(e) => save({ [a.key]: e.target.value })}
                    className="w-full outline-none font-mono text-sm text-magi-text transition-all cursor-pointer"
                    style={{
                      background: "#080808",
                      border: "1px solid #222222",
                      borderRadius: "2px",
                      padding: "0.75rem 1rem",
                      appearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23666' d='M3 5l3 3 3-3'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 12px center",
                    }}
                  >
                    {/* Show current value even if not in list */}
                    {!availableModels.some(m => m.id === settings[a.key]) && (
                      <option value={settings[a.key]}>{settings[a.key]}</option>
                    )}
                    {availableModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                ) : (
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
                )}
              </div>
            ))}

            {/* Refresh models button */}
            {keyConfigured && (
              <button
                onClick={loadModels}
                disabled={modelsLoading}
                className="self-start font-mono text-[10px] tracking-widest text-magi-dim/50 hover:text-magi-text transition-colors px-4 py-2"
                style={{ border: "1px solid #222222", borderRadius: "2px" }}
              >
                {modelsLoading ? "LOADING…" : "↻ REFRESH MODELS"}
              </button>
            )}
          </div>
        </div>

        {/* ── n8n — Action Layer ──────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
              {needsKey ? "04" : "03"} — Action Layer
            </p>
            <h2
              style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
              className="text-magi-text mb-4"
            >
              n8n Webhook
            </h2>
            <p className="text-magi-dim/55 text-sm leading-relaxed">
              MAGI decides — n8n executes. When a run isn&apos;t rejected, you can
              authorize dispatching its final answer to an{" "}
              <a
                href="https://n8n.io"
                target="_blank"
                rel="noopener noreferrer"
                className="text-magi-accent hover:text-magi-accent/80 underline underline-offset-2"
              >
                n8n
              </a>{" "}
              workflow of your own (send an email, hit an API, post a message —
              whatever the workflow does). Paste its Webhook node URL here.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {!showWebhookInput && webhookConfigured && (
              <div
                style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
                className="p-5"
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-magi-approve" />
                    <span className="font-mono text-sm text-magi-approve tracking-wider">
                      WEBHOOK CONFIGURED
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setWebhookMode("entering"); setWebhookInput(""); setWebhookError(null); }}
                      className="font-mono text-[10px] tracking-widest text-magi-dim/50 hover:text-magi-text transition-colors px-4 py-2"
                      style={{ border: "1px solid #222222", borderRadius: "2px" }}
                    >
                      REPLACE
                    </button>
                    <button
                      onClick={handleRemoveWebhook}
                      disabled={webhookMode === "removing"}
                      className="font-mono text-[10px] tracking-widest text-magi-cas/70 hover:text-magi-cas transition-colors px-4 py-2"
                      style={{ border: "1px solid rgba(230,57,70,0.3)", borderRadius: "2px" }}
                    >
                      {webhookMode === "removing" ? "REMOVING…" : "REMOVE"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showWebhookInput && (
              <div
                style={{ background: "#111111", border: "1px solid #222222", borderRadius: "2px" }}
                className="p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-2 h-2 rounded-full bg-magi-reject" />
                  <span className="font-mono text-xs text-magi-reject tracking-wider">
                    {webhookMode === "entering" ? "ENTER NEW WEBHOOK" : "NOT CONFIGURED"}
                  </span>
                </div>
                <div className="flex gap-3 items-stretch">
                  <input
                    type="text"
                    value={webhookInput}
                    onChange={(e) => setWebhookInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") handleSetWebhook(); }}
                    className="flex-1 min-w-0 outline-none font-mono text-sm text-magi-text placeholder:text-magi-dim/25"
                    placeholder="https://your-n8n-instance/webhook/…"
                    autoComplete="off"
                    style={{
                      background: "#080808",
                      border: "1px solid #222222",
                      borderRadius: "2px",
                      padding: "0.75rem 1rem",
                    }}
                  />
                  <button
                    onClick={handleSetWebhook}
                    disabled={webhookMode === "saving"}
                    className="btn-primary text-xs px-6 tracking-[0.15em] shrink-0"
                  >
                    {webhookMode === "saving" ? "SAVING…" : "SAVE"}
                  </button>
                  {webhookMode === "entering" && webhookConfigured && (
                    <button
                      onClick={() => setWebhookMode("idle")}
                      className="font-mono text-[10px] text-magi-dim/40 hover:text-magi-dim px-3 shrink-0"
                    >
                      CANCEL
                    </button>
                  )}
                </div>
                {webhookError && (
                  <p className="font-mono text-xs text-magi-cas mt-3">{webhookError}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Save All ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 py-14">
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] text-magi-dim/40 uppercase mb-3">
              {needsKey ? "05" : "04"} — Persist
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
              onClick={() => save({
                routing_mode: settings.routing_mode,
                ollama_mode: settings.ollama_mode,
                model_melchior: settings.model_melchior,
                model_balthasar: settings.model_balthasar,
                model_casper: settings.model_casper,
              })}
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
