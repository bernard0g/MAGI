"use client";

import { useState, useCallback } from "react";
import { runMagi } from "@/lib/api";
import type { MAGIRunResponse } from "@/types/magi";

export type MagiRunStatus = "idle" | "loading" | "success" | "error";

export function useMagiRun() {
  const [status, setStatus] = useState<MagiRunStatus>("idle");
  const [result, setResult] = useState<MAGIRunResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (
      prompt: string,
      routing_mode = "ollama",
      conversation_id?: string | null
    ) => {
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
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        setStatus("error");
      }
    },
    []
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setResult(null);
    setError(null);
  }, []);

  return { status, result, error, run, reset };
}
