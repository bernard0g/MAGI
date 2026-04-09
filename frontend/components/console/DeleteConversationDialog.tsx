"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

interface Props {
  title: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteConversationDialog({ title, onConfirm, onCancel }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      style={{ backdropFilter: "blur(4px)" }}
      onClick={onCancel}
    >
      <motion.div
        className="panel relative max-w-sm w-full mx-4 overflow-hidden"
        style={{ background: "#111111", borderColor: "#333333" }}
        initial={{ opacity: 0, scale: 0.95, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -8 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Red accent top bar */}
        <div className="absolute top-0 inset-x-0 h-px bg-magi-accent" />

        <div className="p-6">
          {/* Header */}
          <div className="flex items-center gap-2 mb-4">
            <span className="font-mono text-[10px] tracking-widest text-magi-accent uppercase">
              Delete Conversation
            </span>
          </div>

          {/* Body */}
          <p className="text-sm text-magi-text mb-1 leading-relaxed">
            Delete{" "}
            <span className="font-mono text-magi-text/90 bg-magi-surface-2 px-1.5 py-0.5 rounded-sm text-xs">
              {title}
            </span>
            ?
          </p>
          <p className="text-xs text-magi-dim mt-1 mb-6">
            All runs in this conversation will be permanently removed.
          </p>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2">
            <button onClick={onCancel} autoFocus className="btn-ghost" style={{ padding: "0.375rem 0.875rem", fontSize: "0.8rem" }}>
              Cancel
            </button>
            <button onClick={onConfirm} className="btn-danger">
              Delete
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
