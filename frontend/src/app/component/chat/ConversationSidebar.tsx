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

  const filteredConversations = conversations.filter((convo) => {
    const query = filterText.trim().toLowerCase();
    if (!query) return true;

    if (convo.isGroup) {
      return (convo.groupName || "").toLowerCase().includes(query);
    }
    const other = convo.participants.find((p) => p.id !== currentUserId);
    return (other?.name || "").toLowerCase().includes(query);
  });

  return (
    <aside
      className={`w-full md:w-80 lg:w-96 shrink-0 flex flex-col rounded-3xl border border-slate-800/80 bg-slate-900/75 backdrop-blur-xl shadow-2xl overflow-hidden ${
        activeConvoId ? "hidden md:flex" : "flex"
      }`}
    >
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-800/80 space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
              Messages
            </h1>
            <p className="text-xs text-slate-400">
              {onlineUserIds.length} active now
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenGroupModal}
            className="rounded-xl bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/20 transition cursor-pointer"
          >
            + New Group
          </button>
        </div>

        {/* Filter Search Input */}
        <div className="relative flex items-center">
          <svg
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-500"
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
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Search chats..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950/60 pl-10 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none transition"
          />
        </div>
      </div>

      {/* Quick Start Direct Chat Strip */}
      {allUsers.length > 0 && (
        <div className="px-4 py-3 border-b border-slate-800/70 flex gap-3 overflow-x-auto">
          {allUsers.map((user) => {
            const isOnline = onlineUserIds.includes(user.id);
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => onStartDirectChat(user.id)}
                className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
              >
                <div className="relative">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name}
                      className="w-11 h-11 rounded-2xl object-cover border border-slate-700 group-hover:border-indigo-500 transition"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300 group-hover:bg-indigo-600 group-hover:text-white transition">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {isOnline && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
                  )}
                </div>
                <span className="text-[11px] text-slate-300 max-w-14 truncate">
                  {user.name.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filteredConversations.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-500">
            No conversations found. Tap a user above to start chatting.
          </div>
        ) : (
          filteredConversations.map((convo) => {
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

            return (
              <button
                key={convo.id}
                type="button"
                onClick={() => onSelectConversation(convo)}
                className={`w-full flex items-center gap-3 rounded-2xl p-3 text-left transition cursor-pointer ${
                  isSelected
                    ? "bg-indigo-600/20 border border-indigo-500/30"
                    : "hover:bg-slate-800/50 border border-transparent"
                }`}
              >
                <div className="relative shrink-0">
                  {displayImage ? (
                    <img
                      src={displayImage}
                      alt={displayName}
                      className="w-11 h-11 rounded-2xl object-cover border border-slate-700"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-sm text-white">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {isOnline && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-white truncate">
                      {displayName}
                    </p>
                    {convo.isGroup && (
                      <span className="shrink-0 rounded-full bg-slate-800 border border-slate-700 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                        Group
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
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
