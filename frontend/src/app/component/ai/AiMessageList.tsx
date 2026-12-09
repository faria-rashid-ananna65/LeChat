"use client";

import { useEffect, useRef } from "react";
import type { AiChatMessage } from "@/app/types/ai";

interface Props {
  messages: AiChatMessage[];
  loading: boolean;
  fetchingHistory: boolean;
}

export default function AiMessageList({
  messages,
  loading,
  fetchingHistory,
}: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5">
      {fetchingHistory ? (
        <div className="py-16 flex justify-center">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        </div>
      ) : (
        messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-xl rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap wrap-break-words ${
                  isUser
                    ? "bg-linear-to-r from-indigo-600 to-purple-600 text-white rounded-br-xs"
                    : "bg-slate-800/90 border border-slate-700/60 text-slate-100 rounded-bl-xs"
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })
      )}

      {loading && (
        <div className="flex justify-start">
          <div className="rounded-2xl rounded-bl-xs bg-slate-800/80 border border-slate-700/60 px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
            <span>Thinking...</span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
