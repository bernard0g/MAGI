"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";

interface PromptComposerProps {
  onSubmit: (prompt: string) => void;
  loading: boolean;
}

export default function PromptComposer({ onSubmit, loading }: PromptComposerProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || loading) return;
    onSubmit(trimmed);
    setValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: "#0C1018",
        border: "1px solid #1C2535",
        borderRadius: "2px",
        borderTop: "2px solid #c1121f",
      }}
    >
      {/* Top label */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <span className="font-mono text-[10px] tracking-[0.2em] text-magi-dim/60 uppercase">
          Query Input
        </span>
        <span className="font-mono text-[10px] text-magi-dim/40">
          Ctrl+Enter to submit
        </span>
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={loading}
        rows={4}
        placeholder="Enter your query for the MAGI system..."
        className="w-full bg-transparent px-5 py-3
                   text-magi-text text-sm font-sans resize-none outline-none
                   placeholder:text-magi-dim/30
                   disabled:opacity-50"
        style={{ lineHeight: 1.7 }}
      />

      {/* Footer */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-magi-border/60">
        <span className="font-mono text-[10px] text-magi-dim/30">
          {value.length > 0 ? `${value.length} chars` : ""}
        </span>

        <div className="flex items-center gap-3">
          {value && !loading && (
            <button
              onClick={() => setValue("")}
              className="font-mono text-[11px] text-magi-dim/40 hover:text-magi-dim transition-colors tracking-widest"
            >
              CLEAR
            </button>
          )}
          <motion.button
            onClick={handleSubmit}
            disabled={!value.trim() || loading}
            className="btn-primary text-[11px] px-6 py-2 tracking-widest"
            whileTap={{ scale: 0.97 }}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <motion.span
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                >
                  ▶
                </motion.span>
                PROCESSING
              </span>
            ) : (
              <>▶ ENGAGE</>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
