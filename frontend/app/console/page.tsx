"use client";

import { useCallback, useEffect, useRef } from "react";
import { useMagiRun } from "@/hooks/useMagiRun";
import { useConversations } from "@/hooks/useConversations";
import { useThreadHistory } from "@/hooks/useThreadHistory";
import PromptComposer from "@/components/console/PromptComposer";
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
        <StatusBar hasResult={!!result} durationMs={result?.duration_ms} />

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto grid-bg p-6 md:p-8"
          id="console-scroll"
        >
          {/* ── Thread header ───────────────────────────────────────────── */}
          <div className="mb-8 flex items-start justify-between">
            <div>
              <p className="font-mono text-[10px] tracking-widest text-magi-dim/50 uppercase mb-1">
                {activeId ? "Active Thread" : "MAGI Console"}
              </p>
              <h1
                className="text-magi-text tracking-widest uppercase"
                style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.5rem", letterSpacing: "0.1em" }}
              >
                {activeConversation?.title ?? "No Thread Selected"}
              </h1>
            </div>
            {activeId && (
              <button
                onClick={() => {
                  setActiveId(null);
                  clearThread();
                  reset();
                }}
                className="font-mono text-[10px] text-magi-dim/40 hover:text-magi-dim transition-colors mt-1 tracking-widest"
              >
                ✕ DETACH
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
            <div className="mb-6 ml-8">
              <div
                className="relative overflow-hidden"
                style={{
                  background: "#0e1117",
                  border: "1px solid #1e2530",
                  borderRadius: "2px",
                  borderLeft: "2px solid #c1121f",
                }}
              >
                <div className="px-5 py-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="font-mono text-[10px] tracking-widest text-magi-accent/60 uppercase font-bold">
                      MAGI
                    </span>
                    <span className="text-magi-dim/30 font-mono text-[10px]">·</span>
                    <span className="font-mono text-[10px] text-magi-dim/40">Processing deliberation...</span>
                  </div>
                  <div className="space-y-2">
                    {[85, 70, 55].map((w, i) => (
                      <div
                        key={i}
                        className="h-3 rounded-sm bg-magi-border/60"
                        style={{
                          width: `${w}%`,
                          animation: `pulse 1.5s ease-in-out ${i * 0.2}s infinite`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Prompt composer ─────────────────────────────────────────── */}
          <div className="mb-8">
            <PromptComposer onSubmit={handleSubmit} loading={loading} />
          </div>

          {/* ── Idle / empty state ──────────────────────────────────────── */}
          {status === "idle" && !hasThread && !loadingThread && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              {/* MAGI triple-block motif */}
              <div className="flex gap-1.5 mb-6">
                {[0.25, 0.45, 0.65].map((opacity, i) => (
                  <div
                    key={i}
                    className="w-2 h-8 rounded-sm bg-magi-accent"
                    style={{ opacity }}
                  />
                ))}
              </div>
              <p className="font-mono text-magi-dim/60 text-[11px] tracking-widest uppercase mb-1">
                MAGI · Standby
              </p>
              <p className="text-magi-dim/30 text-xs mt-1">
                Press{" "}
                <kbd className="px-1 py-0.5 bg-magi-surface border border-magi-border text-[10px] font-mono">
                  Ctrl+Enter
                </kbd>{" "}
                to submit
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
