"use client";

import { useEffect, useRef, useState } from "react";
import type { ConversationItem, MessageItem } from "@/app/types/chat";

interface Props {
  conversation: ConversationItem | null;
  messages: MessageItem[];
  currentUserId: string;
  onlineUserIds: string[];
  onBack: () => void;
  onSendMessage: (text: string) => void;
  onStartCall: (type: "AUDIO" | "VIDEO") => void;
}

export default function ChatWindow({
  conversation,
  messages,
  currentUserId,
  onlineUserIds,
  onBack,
  onSendMessage,
  onStartCall,
}: Props) {
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = messagesContainerRef.current;

    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  if (!conversation) {
    return (
      <section className="hidden md:flex flex-1 flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/50 backdrop-blur-xl p-8 text-center min-w-0">
        <div className="w-14 h-14 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-3">
          <svg
            className="w-7 h-7"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"
            />
          </svg>
        </div>
        <h2 className="text-base font-semibold text-white">Your Messages</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-xs">
          Select a direct chat or group from the left panel to message or start
          a ZegoCloud call
        </p>
      </section>
    );
  }

  const otherUser = conversation.isGroup
    ? null
    : conversation.participants.find((p) => p.id !== currentUserId);

  const title = conversation.isGroup
    ? conversation.groupName || "Group Chat"
    : otherUser?.name || "User";

  const image = conversation.isGroup
    ? conversation.groupImage
    : otherUser?.image;

  const isOnline = otherUser ? onlineUserIds.includes(otherUser.id) : false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text.trim());
    setText("");
  };

  return (
    <section className="flex-1 h-full w-full flex flex-col bg-slate-950 overflow-hidden min-w-0 min-h-0">
      {/* Header (Pinned Top) */}
      <header className="shrink-0 px-4 py-3.5 sm:px-5 border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to chats"
            className="md:hidden rounded-xl bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            ←
          </button>

          <div className="relative shrink-0">
            {image ? (
              <img
                src={image}
                alt={title}
                className="w-10 h-10 rounded-2xl object-cover border border-slate-700"
              />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-sm text-white">
                {title.charAt(0).toUpperCase()}
              </div>
            )}
            {isOnline && (
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
            )}
          </div>

          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-white truncate">
              {title}
            </h2>
            <p className="text-[11px] text-slate-400">
              {conversation.isGroup
                ? `${conversation.participants.length} members`
                : isOnline
                  ? "Online"
                  : "Offline"}
            </p>
          </div>
        </div>

        {/* ZegoCloud Audio & Video Call Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onStartCall("AUDIO")}
            aria-label="Audio Call"
            className="flex items-center gap-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700 px-3 py-2 text-xs font-semibold text-white transition cursor-pointer"
          >
            <svg
              className="w-4 h-4 text-emerald-400"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.12.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0122 16.92z"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onStartCall("VIDEO")}
            aria-label="Video Call"
            className="flex items-center gap-1.5 rounded-xl bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/20 transition cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <rect x="2" y="6" width="14" height="12" rx="2" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M22 8l-6 4 6 4V8z"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Messages Feed (Full Remaining Height + Smooth Scroll) */}
      <div
        ref={messagesContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-3 bg-slate-950/60"
      >
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-500">
            No messages yet. Say hello!
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col w-full min-w-0 ${
                  isMine ? "items-end" : "items-start"
                }`}
              >
                {!isMine && conversation.isGroup && (
                  <span className="text-[10px] text-slate-400 mb-1 px-1">
                    {msg.sender.name}
                  </span>
                )}

                <div
                  className={`w-fit min-w-0 max-w-[65%] sm:max-w-[55%] rounded-2xl px-3 py-2 text-[13px] leading-[1.5] whitespace-pre-wrap wrap-anywhere shadow-sm ${
                    isMine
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
        <div ref={bottomRef} />
      </div>

      {/* Message Input (Pinned Bottom) */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 p-3 sm:p-4 border-t border-slate-800/80 bg-slate-900/90 backdrop-blur-xl flex items-center gap-2.5"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none transition"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="rounded-xl bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 px-5 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
        >
          Send
        </button>
      </form>
    </section>
  );
}
