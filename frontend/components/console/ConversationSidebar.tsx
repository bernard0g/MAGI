"use client";

import { useState, useRef, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import DeleteConversationDialog from "@/components/console/DeleteConversationDialog";
import type { ConversationOut } from "@/types/magi";

interface Props {
  conversations: ConversationOut[];
  activeId: string | null;
  loading: boolean;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
}

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

interface ItemProps {
  conv: ConversationOut;
  active: boolean;
  onSelect: () => void;
  onDeleteRequest: () => void;
  onRename: (title: string) => void;
}

function ConversationItem({ conv, active, onSelect, onDeleteRequest, onRename }: ItemProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(conv.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const commitRename = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed && trimmed !== conv.title) onRename(trimmed);
    else setDraft(conv.title);
  };

  return (
    <div
      onClick={!editing ? onSelect : undefined}
      className={`group relative px-3 py-2.5 rounded-sm cursor-pointer transition-all duration-150 border
        ${active
          ? "border-magi-accent/40 bg-magi-accent/5"
          : "border-transparent hover:border-magi-border hover:bg-magi-surface-2"
        }`}
    >
      {/* Active indicator */}
      {active && (
        <div className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-magi-accent" />
      )}

      <div className="pl-1.5">
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") { setEditing(false); setDraft(conv.title); }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-transparent border-b border-magi-accent outline-none text-sm text-magi-text font-mono py-0.5"
          />
        ) : (
          <p
            className="text-sm font-mono text-magi-text truncate leading-snug pr-10"
            title={conv.title}
          >
            {conv.title}
          </p>
        )}
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] text-magi-dim/60">{timeAgo(conv.updated_at)}</span>
          {conv.run_count > 0 && (
            <span className="text-[10px] text-magi-dim/40">
              {conv.run_count} {conv.run_count === 1 ? "run" : "runs"}
            </span>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div
        className="absolute right-1.5 top-1/2 -translate-y-1/2 hidden group-hover:flex items-center gap-0.5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          title="Rename"
          onClick={() => { setDraft(conv.title); setEditing(true); }}
          className="p-1.5 rounded text-magi-dim/50 hover:text-magi-dim transition-colors"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button
          title="Delete"
          onClick={onDeleteRequest}
          className="p-1.5 rounded text-magi-dim/50 hover:text-magi-cas transition-colors"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function ConversationSidebar({
  conversations,
  activeId,
  loading,
  onSelect,
  onCreate,
  onDelete,
  onRename,
}: Props) {
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);

  const handleConfirmDelete = () => {
    if (pendingDelete) {
      onDelete(pendingDelete.id);
      setPendingDelete(null);
    }
  };

  return (
    <>
      <aside className="flex flex-col h-full border-r border-magi-border bg-magi-bg w-64 flex-shrink-0">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-3 border-b border-magi-border">
          <span className="font-mono text-[10px] tracking-widest text-magi-dim/70 uppercase">
            Conversations
          </span>
          <button
            onClick={onCreate}
            title="New conversation"
            className="flex items-center gap-1 px-2 py-1 rounded-sm border border-magi-border hover:border-magi-accent/50
                       hover:text-magi-accent text-magi-dim transition-all duration-150 text-xs font-mono"
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            New
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto py-2 px-2 flex flex-col gap-0.5">
          {loading && conversations.length === 0 && (
            <div className="text-center text-magi-dim/50 text-xs py-8 font-mono animate-pulse">
              Loading...
            </div>
          )}

          {!loading && conversations.length === 0 && (
            <div className="text-center text-magi-dim/40 text-xs py-10 px-3 font-mono leading-relaxed">
              No conversations yet.{"\n"}Click &quot;+ New&quot; to start.
            </div>
          )}

          {conversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conv={conv}
              active={conv.id === activeId}
              onSelect={() => onSelect(conv.id)}
              onDeleteRequest={() => setPendingDelete({ id: conv.id, title: conv.title })}
              onRename={(title) => onRename(conv.id, title)}
            />
          ))}
        </div>
      </aside>

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {pendingDelete && (
          <DeleteConversationDialog
            title={pendingDelete.title}
            onConfirm={handleConfirmDelete}
            onCancel={() => setPendingDelete(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
