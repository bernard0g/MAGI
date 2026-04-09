"use client";

import { useCallback, useEffect, useRef } from "react";
import { useMagiRun } from "@/hooks/useMagiRun";
import { useConversations } from "@/hooks/useConversations";
import { useThreadHistory } from "@/hooks/useThreadHistory";
import PromptComposer from "@/components/console/PromptComposer";
import AgentGrid from "@/components/console/AgentGrid";
import ArbitrationPanel from "@/components/console/ArbitrationPanel";
import StatusBar from "@/components/console/StatusBar";
import ConversationSidebar from "@/components/console/ConversationSidebar";
import ThreadRunEntry from "@/components/console/ThreadRunEntry";
import type { RunDetail } from "@/types/magi";

export default function ConsolePage() {
  const { status, result, error, run, reset } = useMagiRun();
  const {
    conversations,
    loading: convLoading,
    activeId,
    setActiveId,
    create,
    remove,
    rename,
    bumpRunCount,
  } = useConversations();

  const { thread, loadingThread, appendRun, clearThread } =
    useThreadHistory(activeId);

  const scrollRef = useRef<HTMLDivElement>(null);
  const loading = status === "loading";

  // Auto-scroll to bottom when thread grows or new result arrives
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [thread.length, status]);

  // When the current run completes, append it to the thread so the history
  // is immediately visible without requiring a full refetch
  useEffect(() => {
    if (status === "success" && result) {
      const asDetail: RunDetail = {
        id: result.run_id,
        conversation_id: activeId,
        prompt: result.prompt,
        routing_mode: "ollama",
        agents: result.agents,
        arbiter: result.arbiter,
        duration_ms: result.duration_ms,
        created_at: new Date().toISOString(),
      };
      appendRun(asDetail);
      reset(); // clear the "in-flight" state — thread now holds the result
    }
  }, [status, result, activeId, appendRun, reset]);

  const handleSubmit = useCallback(
    async (prompt: string) => {
      await run(prompt, "ollama", activeId);
      if (activeId) bumpRunCount(activeId);
    },
    [run, activeId, bumpRunCount]
  );

  const handleNewConversation = useCallback(async () => {
    clearThread();
    reset();
    try {
      await create();
    } catch {
      setActiveId(null);
    }
  }, [create, reset, clearThread, setActiveId]);

  const handleSelectConversation = useCallback(
    (id: string) => {
      reset();
      setActiveId(id);
      // Thread is loaded automatically by useThreadHistory when activeId changes
    },
    [setActiveId, reset]
  );

  const activeConversation = conversations.find((c) => c.id === activeId);
  const hasThread = thread.length > 0;

  return (
    <div className="flex h-[calc(100vh-56px)] overflow-hidden">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <ConversationSidebar
        conversations={conversations}
        activeId={activeId}
        loading={convLoading}
        onSelect={handleSelectConversation}
        onCreate={handleNewConversation}
        onDelete={remove}
        onRename={rename}
      />

      {/* ── Main panel ──────────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <StatusBar runId={result?.run_id} durationMs={result?.duration_ms} />

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto grid-bg p-5"
          id="console-scroll"
        >
          {/* ── Thread header ───────────────────────────────────────────── */}
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="font-mono text-base font-bold text-magi-mel glow-mel tracking-widest uppercase">
                {activeConversation?.title ?? "MAGI Console"}
              </h1>
              <p className="text-magi-dim text-xs mt-0.5">
                {activeId
                  ? "Thread active — queries will be linked to this conversation"
                  : "No active thread — start a new conversation or submit a standalone query"}
              </p>
            </div>
            {activeId && (
              <button
                onClick={() => {
                  setActiveId(null);
                  clearThread();
                  reset();
                }}
                className="text-[10px] font-mono text-magi-dim hover:text-magi-mel transition-colors border border-magi-border hover:border-magi-mel/40 px-2 py-1 rounded-sm"
              >
                ✕ Detach
              </button>
            )}
          </div>

          {/* ── Thread loading skeleton ─────────────────────────────────── */}
          {loadingThread && (
            <div className="flex items-center gap-2 py-8 text-magi-dim font-mono text-xs animate-pulse">
              <div className="w-1.5 h-1.5 rounded-full bg-magi-mel animate-ping" />
              Loading conversation history...
            </div>
          )}

          {/* ── Prior runs ──────────────────────────────────────────────── */}
          {!loadingThread && hasThread && (
            <div className="mb-5">
              {thread.map((run, i) => (
                <ThreadRunEntry key={run.id} run={run} index={i} />
              ))}
            </div>
          )}

          {/* ── In-flight run (while loading — before append) ───────────── */}
          {status === "error" && error && (
            <div className="mb-5 p-4 border border-magi-cas/40 bg-magi-cas/5 rounded-sm font-mono text-sm text-magi-cas">
              ✗ ORCHESTRATION ERROR: {error}
            </div>
          )}

          {loading && (
            <section className="mb-5">
              <p className="font-mono text-[10px] text-magi-dim tracking-widest mb-2.5 uppercase">
                Agent Responses
              </p>
              <AgentGrid agents={[]} loading={true} />
            </section>
          )}

          {/* ── Prompt composer ─────────────────────────────────────────── */}
          <div className="mb-5">
            <PromptComposer onSubmit={handleSubmit} loading={loading} />
          </div>

          {/* ── Idle / empty state ──────────────────────────────────────── */}
          {status === "idle" && !hasThread && !loadingThread && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-12 h-12 mb-5 relative">
                <div className="absolute inset-0 border border-magi-mel/20 rotate-45 animate-pulse" />
                <div className="absolute inset-2 border border-magi-mel/40 rotate-45" />
                <div className="absolute inset-4 border border-magi-mel/70 rotate-45" />
              </div>
              <p className="font-mono text-magi-dim text-xs tracking-widest">
                MAGI STANDBY — AWAITING INPUT
              </p>
              <p className="text-magi-dim/50 text-xs mt-2 max-w-xs">
                Press{" "}
                <kbd className="px-1.5 py-0.5 bg-magi-surface border border-magi-border rounded text-[10px] font-mono">
                  Ctrl+Enter
                </kbd>{" "}
                to engage
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
