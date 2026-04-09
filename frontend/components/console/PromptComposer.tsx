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
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="panel p-4 border border-magi-border relative">
      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-8 h-px bg-magi-mel opacity-60" />
      <div className="absolute top-0 left-0 w-px h-8 bg-magi-mel opacity-60" />
      <div className="absolute bottom-0 right-0 w-8 h-px bg-magi-mel opacity-60" />
      <div className="absolute bottom-0 right-0 w-px h-8 bg-magi-mel opacity-60" />

      <p className="font-mono text-xs text-magi-dim tracking-widest mb-3">
        INPUT QUERY — CTRL+ENTER TO ENGAGE
      </p>

      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={loading}
        rows={4}
        placeholder="Enter your query for the MAGI system..."
        className="w-full bg-transparent border border-magi-border rounded-sm p-3 
                   text-magi-text text-sm font-sans resize-none outline-none 
                   placeholder:text-magi-dim/50
                   focus:border-magi-mel/60 focus:shadow-[0_0_12px_rgba(0,180,216,0.15)]
                   transition-all duration-200 disabled:opacity-50"
      />

      <div className="flex items-center justify-between mt-3">
        <span className="font-mono text-xs text-magi-dim">
          {value.length}/8000
        </span>

        <div className="flex items-center gap-3">
          {value && (
            <button
              onClick={() => setValue("")}
              className="font-mono text-xs text-magi-dim hover:text-magi-text transition-colors"
            >
              CLEAR
            </button>
          )}
          <motion.button
            onClick={handleSubmit}
            disabled={!value.trim() || loading}
            className="btn-primary relative overflow-hidden"
            whileTap={{ scale: 0.97 }}
          >
            {loading ? (
              <>
                <motion.span
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                >
                  ▶
                </motion.span>
                PROCESSING...
              </>
            ) : (
              <>▶ ENGAGE MAGI</>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
