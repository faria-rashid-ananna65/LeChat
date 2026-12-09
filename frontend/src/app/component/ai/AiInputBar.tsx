"use client";

import { useState } from "react";

interface Props {
  loading: boolean;
  onSend: (prompt: string) => void;
}

export default function AiInputBar({ loading, onSend }: Props) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    onSend(trimmed);
    setInput("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-3 sm:p-4 border-t border-slate-800/80 bg-slate-900/90 flex items-center gap-2.5"
    >
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask LeChat AI anything..."
        className="flex-1 min-w-0 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none transition"
      />
      <button
        type="submit"
        disabled={loading || !input.trim()}
        className="shrink-0 rounded-xl bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition cursor-pointer"
      >
        Send
      </button>
    </form>
  );
}
