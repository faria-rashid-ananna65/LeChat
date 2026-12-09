"use client";

import { useState } from "react";
import type { ChatUser, ConversationItem } from "@/app/types/chat";

interface Props {
  currentUserId: string;
  conversations: ConversationItem[];
  allUsers: ChatUser[];
  activeConvoId?: string;
  onlineUserIds: string[];
  onSelectConversation: (convo: ConversationItem) => void;
  onStartDirectChat: (targetUserId: string) => void;
  onOpenGroupModal: () => void;
}

export default function ConversationSidebar({
  currentUserId,
  conversations,
  allUsers,
  activeConvoId,
  onlineUserIds,
  onSelectConversation,
  onStartDirectChat,
  onOpenGroupModal,
}: Props) {
  const [filterText, setFilterText] = useState("");
  const [visibleCount, setVisibleCount] = useState(20);

  const filteredConversations = conversations.filter((convo) => {
    const query = filterText.trim().toLowerCase();
    if (!query) return true;

    if (convo.isGroup) {
      return (convo.groupName || "").toLowerCase().includes(query);
    }
    const other = convo.participants.find((p) => p.id !== currentUserId);
    return (other?.name || "").toLowerCase().includes(query);
  });

  const visibleConversations = filteredConversations.slice(0, visibleCount);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (
      scrollHeight - scrollTop - clientHeight < 80 &&
      visibleCount < filteredConversations.length
    ) {
      setVisibleCount((prev) => prev + 20);
    }
  };

  return (
    <aside
      className={`h-full w-full md:w-72 lg:w-80 shrink-0 flex flex-col border-r border-slate-800 bg-slate-900/90 overflow-hidden ${
        activeConvoId ? "hidden md:flex" : "flex"
      }`}
    >
      {/* Compact WhatsApp Header */}
      <div className="shrink-0 px-3.5 py-3 border-b border-slate-800 space-y-2.5 bg-slate-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
              Chats
            </h1>
            <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
              {onlineUserIds.length} online
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenGroupModal}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-2.5 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer"
          >
            + Group
          </button>
        </div>

        {/* Compact Search Input */}
        <div className="relative flex items-center">
          <svg
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-500"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="text"
            value={filterText}
            onChange={(e) => {
              setFilterText(e.target.value);
              setVisibleCount(20);
            }}
            placeholder="Search or start new chat"
            className="w-full rounded-lg border border-slate-800 bg-slate-950/80 pl-8.5 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none transition"
          />
        </div>
      </div>

      {/* Slim Horizontal Contacts Strip */}
      {allUsers.length > 0 && (
        <div className="shrink-0 px-3 py-2 border-b border-slate-800/80 flex gap-2.5 overflow-x-auto bg-slate-900/50">
          {allUsers.map((user) => {
            const isOnline = onlineUserIds.includes(user.id);
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => onStartDirectChat(user.id)}
                className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group"
              >
                <div className="relative">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name}
                      className="w-9 h-9 rounded-full object-cover border border-slate-700 group-hover:border-indigo-500 transition"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-indigo-600/25 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300 group-hover:bg-indigo-600 group-hover:text-white transition">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {isOnline && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
                  )}
                </div>
                <span className="text-[10px] text-slate-300 max-w-12 truncate">
                  {user.name.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* WhatsApp-Style Infinite Scroll Conversation List */}
      <div
        onScroll={handleScroll}
        className="flex-1 min-h-0 overflow-y-auto scroll-smooth overscroll-contain divide-y divide-slate-800/60"
      >
        {visibleConversations.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-500">
            No conversations found. Tap a contact above to chat.
          </div>
        ) : (
          visibleConversations.map((convo) => {
            const otherUser = convo.isGroup
              ? null
              : convo.participants.find((p) => p.id !== currentUserId);

            const displayName = convo.isGroup
              ? convo.groupName || "Group Chat"
              : otherUser?.name || "User";

            const displayImage = convo.isGroup
              ? convo.groupImage
              : otherUser?.image;

            const isOnline = otherUser
              ? onlineUserIds.includes(otherUser.id)
              : false;

            const lastMessage = convo.messages?.[0];
            const isSelected = activeConvoId === convo.id;

            const timeLabel = lastMessage?.createdAt
              ? new Date(lastMessage.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";

            return (
              <button
                key={convo.id}
                type="button"
                onClick={() => onSelectConversation(convo)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition cursor-pointer ${
                  isSelected ? "bg-indigo-600/20" : "hover:bg-slate-800/50"
                }`}
              >
                <div className="relative shrink-0">
                  {displayImage ? (
                    <img
                      src={displayImage}
                      alt={displayName}
                      className="w-10 h-10 rounded-full object-cover border border-slate-700"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-linear-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-xs text-white">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {isOnline && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs sm:text-sm font-semibold text-white truncate">
                      {displayName}
                    </p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {convo.isGroup && (
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-medium text-slate-400">
                          Group
                        </span>
                      )}
                      {timeLabel && (
                        <span className="text-[10px] text-slate-500">
                          {timeLabel}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-400 truncate mt-0.5">
                    {lastMessage?.text || "No messages yet"}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
