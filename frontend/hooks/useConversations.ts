"use client";

import { useState, useCallback, useEffect } from "react";
import {
  listConversations,
  createConversation,
  deleteConversation,
  updateConversationTitle,
} from "@/lib/api";
import type { ConversationOut } from "@/types/magi";

export function useConversations() {
  const [conversations, setConversations] = useState<ConversationOut[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { conversations: data } = await listConversations(50, 0);
      setConversations(data);
    } catch {
      /* silently fail — sidebar degrades gracefully */
    } finally {
      setLoading(false);
    }
  }, []);

  // Load on mount
  useEffect(() => { refresh(); }, [refresh]);

  const create = useCallback(async (title?: string) => {
    const conv = await createConversation(title);
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
    return conv;
  }, []);

  const remove = useCallback(async (id: string) => {
    await deleteConversation(id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
  }, [activeId]);

  const rename = useCallback(async (id: string, title: string) => {
    const updated = await updateConversationTitle(id, title);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? updated : c))
    );
  }, []);

  const bumpRunCount = useCallback((id: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, run_count: c.run_count + 1 } : c
      )
    );
  }, []);

  return {
    conversations,
    loading,
    activeId,
    setActiveId,
    create,
    remove,
    rename,
    refresh,
    bumpRunCount,
  };
}
