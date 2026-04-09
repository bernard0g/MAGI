"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMagiRun } from "@/hooks/useMagiRun";
import { useConversations } from "@/hooks/useConversations";
import { useThreadHistory } from "@/hooks/useThreadHistory";
import PromptComposer from "@/components/console/PromptComposer";
import StatusBar from "@/components/console/StatusBar";
import ConversationSidebar from "@/components/console/ConversationSidebar";
import ThreadRunEntry from "@/components/console/ThreadRunEntry";
import type { RunDetail } from "@/types/magi";

export default function ConsolePage() {
  const { status, result, error, pendingPrompt, run, reset } = useMagiRun();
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

  // Track whether user is near the bottom of the scroll container
  const isNearBottom = useRef(true);
  // Track previous thread length to distinguish initial load vs new message
  const prevThreadLen = useRef(0);
  // Show "scroll to bottom" button when user scrolls up
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const NEAR_BOTTOM_THRESHOLD = 150; // px

  const scrollToBottom = useCallback((instant = false) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: instant ? "instant" : "smooth",
    });
  }, []);

  // Update near-bottom flag on scroll
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const nearBottom =
        el.scrollTop + el.clientHeight >= el.scrollHeight - NEAR_BOTTOM_THRESHOLD;
      isNearBottom.current = nearBottom;
      setShowScrollBtn(!nearBottom);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll management when thread changes
  useEffect(() => {
    const prev = prevThreadLen.current;
    prevThreadLen.current = thread.length;

    if (thread.length === 0) return;

    if (prev === 0) {
      // Initial load / conversation switch → instant jump to bottom
      requestAnimationFrame(() => scrollToBottom(true));
    } else if (thread.length > prev) {
      // New message appended → smooth scroll only if near bottom
      if (isNearBottom.current) {
        requestAnimationFrame(() => scrollToBottom(false));
      } else {
        setShowScrollBtn(true);
      }
    }
  }, [thread.length, scrollToBottom]);

  // When loading skeleton appears and user is near bottom, keep scrolled down
  useEffect(() => {
    if (loading && isNearBottom.current) {
      requestAnimationFrame(() => scrollToBottom(false));
    }
  }, [loading, scrollToBottom]);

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
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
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
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <StatusBar hasResult={!!result} durationMs={result?.duration_ms} totalTokens={result?.total_tokens} />

        {/* ── Thread scroll area ──────────────────────────────────────── */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto grid-bg px-8 pt-8 pb-4"
          id="console-scroll"
        >
          {/* ── Thread header ───────────────────────────────────────────── */}
          <div className="mb-8 flex items-start justify-between">
            <div>
              <p className="font-mono text-[10px] tracking-widest text-magi-dim/40 uppercase mb-1.5">
                {activeId ? "Active Thread" : "MAGI Console"}
              </p>
              <h1
                className="text-magi-text uppercase leading-none"
                style={{ fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: "1.75rem", letterSpacing: "0.1em" }}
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
                className="font-mono text-[10px] text-magi-dim/30 hover:text-magi-dim transition-colors mt-1 tracking-widest"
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

          {/* ── Error state ─────────────────────────────────────────────── */}
          {status === "error" && error && (
            <div className="mb-5 p-4 border border-magi-cas/40 bg-magi-cas/5 rounded-sm font-mono text-sm text-magi-cas">
              ✗ ORCHESTRATION ERROR: {error}
            </div>
          )}

          {/* ── Pending user message + processing skeleton ─────────────── */}
          {(loading || (status === "error" && pendingPrompt)) && pendingPrompt && (
            <div className="mb-8">
              {/* User message bubble — visible immediately on submit */}
              <div className="flex justify-end mb-5">
                <div
                  className="max-w-[75%] min-w-[120px]"
                  style={{
                    background: "#191919",
                    border: "1px solid #2a2a2a",
                    borderRadius: "2px",
                  }}
                >
                  <div className="px-5 py-4">
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <span className="font-mono text-[9px] tracking-widest text-magi-dim/70 uppercase">
                        You
                      </span>
                      <span className="text-[9px] text-magi-dim/35 font-mono">
                        {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="text-[15px] text-magi-text/90 leading-relaxed whitespace-pre-wrap break-words">
                      {pendingPrompt}
                    </p>
                  </div>
                </div>
              </div>

              {/* MAGI processing skeleton */}
              {loading && (
                <div className="max-w-[90%]">
                  <div
                    className="relative overflow-hidden"
                    style={{
                      background: "#111111",
                      border: "1px solid #222222",
                      borderRadius: "2px",
                      borderLeft: "2px solid #c1121f",
                    }}
                  >
                    <div className="px-6 py-5">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="font-mono text-[10px] tracking-widest text-magi-accent/70 uppercase font-bold">
                          MAGI
                        </span>
                        <span className="text-magi-dim/30 font-mono text-[10px]">·</span>
                        <span className="font-mono text-[10px] text-magi-dim/40">Processing deliberation...</span>
                      </div>
                      <div className="space-y-2.5">
                        {[80, 65, 50].map((w, i) => (
                          <div
                            key={i}
                            className="h-3 rounded-sm bg-magi-border/50"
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
            </div>
          )}

          {/* ── Idle / empty state ──────────────────────────────────────── */}
          {status === "idle" && !hasThread && !loadingThread && (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <div className="flex gap-1.5 mb-8">
                {[0.2, 0.4, 0.6].map((opacity, i) => (
                  <div
                    key={i}
                    className="w-2 h-10 rounded-sm bg-magi-accent"
                    style={{ opacity }}
                  />
                ))}
              </div>
              <p className="font-mono text-magi-dim/50 text-[11px] tracking-[0.3em] uppercase mb-2">
                MAGI · Standby
              </p>
              <p className="text-magi-dim/25 text-xs font-mono">
                Enter a query below to begin
              </p>
            </div>
          )}

          {/* ── Scroll-to-bottom button ──────────────────────────────── */}
          {showScrollBtn && hasThread && (
            <button
              onClick={() => scrollToBottom(false)}
              className="fixed bottom-24 right-10 z-30 w-9 h-9 flex items-center justify-center rounded-full border border-magi-border-bright bg-magi-surface-2 text-magi-dim/70 hover:text-magi-text hover:border-magi-accent/50 transition-all shadow-lg"
              title="Scroll to bottom"
            >
              <span className="text-sm leading-none">↓</span>
            </button>
          )}
        </div>

        {/* ── Prompt composer — pinned footer ─────────────────────────── */}
        <div className="border-t border-magi-border/60 bg-magi-bg px-8 py-5">
          <PromptComposer onSubmit={handleSubmit} loading={loading} />
        </div>
      </div>
    </div>
  );
}
