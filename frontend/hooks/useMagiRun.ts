"use client";

import { useState, useCallback } from "react";
import { runMagiStream } from "@/lib/api";
import type { AgentName, AgentOutput, MAGIRunResponse } from "@/types/magi";

export type MagiRunStatus = "idle" | "loading" | "success" | "error";

export function useMagiRun() {
  const [status, setStatus] = useState<MagiRunStatus>("idle");
  const [agents, setAgents] = useState<AgentOutput[]>([]);
  const [expectedAgents, setExpectedAgents] = useState<AgentName[]>([]);
  const [result, setResult] = useState<MAGIRunResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const run = useCallback(
    async (
      prompt: string,
      routing_mode?: string,
      conversation_id?: string | null
    ) => {
      setPendingPrompt(prompt);
      setStatus("loading");
      setError(null);
      setResult(null);
      setAgents([]);
      setExpectedAgents([]);
      try {
        await runMagiStream(
          { prompt, routing_mode, conversation_id: conversation_id ?? null },
          (event) => {
            if (event.type === "execution_mode") {
              setExpectedAgents(event.mode === "fast" ? ["balthasar"] : ["melchior", "balthasar", "casper"]);
            } else if (event.type === "agent_result") {
              setAgents((prev) => [...prev, event.data]);
            } else if (event.type === "result") {
              setResult(event.data);
            } else if (event.type === "error") {
              throw new Error(event.message);
            }
          }
        );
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
    setAgents([]);
    setExpectedAgents([]);
    setResult(null);
    setError(null);
    setPendingPrompt(null);
  }, []);

  return { status, agents, expectedAgents, result, error, pendingPrompt, run, reset };
}
