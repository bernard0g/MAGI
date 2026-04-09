"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { listConversationRuns, getRunDetail } from "@/lib/api";
import type { RunDetail } from "@/types/magi";

interface UseThreadHistoryReturn {
  thread: RunDetail[];
  loadingThread: boolean;
  appendRun: (run: RunDetail) => void;
  clearThread: () => void;
}

/**
 * Fetches and stores the full RunDetail[] thread for a given conversation.
 * Automatically reloads when conversationId changes.
 * New runs submitted in the current session can be appended via `appendRun`.
 */
export function useThreadHistory(
  conversationId: string | null
): UseThreadHistoryReturn {
  const [thread, setThread] = useState<RunDetail[]>([]);
  const [loadingThread, setLoadingThread] = useState(false);
  // Track the last fetched conversation ID to avoid redundant fetches
  const lastFetchedId = useRef<string | null>(null);

  const load = useCallback(async (id: string) => {
    setLoadingThread(true);
    // Clear previous thread only on conversation switch — avoids
    // flashing empty state when reloading the same conversation.
    setThread((prev) => (prev.length > 0 ? [] : prev));
    try {
      // Step 1: Get the ordered run summaries for this conversation
      const summaries = await listConversationRuns(id, 50);

      if (summaries.length === 0) {
        setThread([]);
        return;
      }

      // Step 2: Fetch full RunDetail for each (agents + arbiter data)
      // Runs are returned oldest-first from the API
      const details = await Promise.all(
        summaries.map((s) => getRunDetail(s.id).catch(() => null))
      );

      const valid = details.filter((d): d is RunDetail => d !== null);
      // Guarantee oldest-first regardless of API order
      valid.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      setThread(valid);
    } catch {
      setThread([]);
    } finally {
      setLoadingThread(false);
    }
  }, []);

  useEffect(() => {
    if (!conversationId) {
      setThread([]);
      lastFetchedId.current = null;
      return;
    }
    if (conversationId === lastFetchedId.current) return;
    lastFetchedId.current = conversationId;
    load(conversationId);
  }, [conversationId, load]);

  const appendRun = useCallback((run: RunDetail) => {
    setThread((prev) => [...prev, run]);
  }, []);

  const clearThread = useCallback(() => {
    setThread([]);
    lastFetchedId.current = null;
  }, []);

  return { thread, loadingThread, appendRun, clearThread };
}
