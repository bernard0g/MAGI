"use client";

import { useState, useCallback } from "react";
import { runMagi } from "@/lib/api";
import type { MAGIRunResponse } from "@/types/magi";

export type MagiRunStatus = "idle" | "loading" | "success" | "error";

export function useMagiRun() {
  const [status, setStatus] = useState<MagiRunStatus>("idle");
  const [result, setResult] = useState<MAGIRunResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const run = useCallback(
    async (
      prompt: string,
      routing_mode = "ollama",
      conversation_id?: string | null
    ) => {
      setPendingPrompt(prompt);
      setStatus("loading");
      setError(null);
      setResult(null);
      try {
        const data = await runMagi({
          prompt,
          routing_mode,
          conversation_id: conversation_id ?? null,
        });
        setResult(data);
        setStatus("success");
        setPendingPrompt(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        setStatus("error");
        setPendingPrompt(null);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setResult(null);
    setError(null);
    setPendingPrompt(null);
  }, []);

  return { status, result, error, pendingPrompt, run, reset };
}
