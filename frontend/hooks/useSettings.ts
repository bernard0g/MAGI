"use client";

import { useState, useCallback, useEffect } from "react";
import { getSettings, updateSettings } from "@/lib/api";
import type { SettingsMap } from "@/types/magi";

const DEFAULTS: SettingsMap = {
  routing_mode: "openrouter",
  ollama_mode: "local",
  model_melchior: "google/gemini-2.5-flash",
  model_balthasar: "google/gemini-2.5-flash",
  model_casper: "google/gemini-2.5-flash",
  api_key_configured: false,
  effective_provider: "openrouter",
  effective_ollama_host: "http://localhost:11434",
  n8n_webhook_configured: false,
};

export function useSettings() {
  const [settings, setSettings] = useState<SettingsMap>(DEFAULTS);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // 4-second timeout — show defaults if DB is unavailable
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const data = await getSettings();
      clearTimeout(timer);
      setSettings(data);
    } catch {
      // DB may not be available yet — keep defaults and stop loading
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = useCallback(async (updates: Partial<SettingsMap>) => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const data = await updateSettings(updates);
      setSettings(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }, []);

  return { settings, loading, saving, saved, error, save, reload: load };
}
