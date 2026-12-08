"use client";

import { useState } from "react";
import api from "@/app/lib/axios";
import type { ChatUser, ConversationItem } from "@/app/types/chat";

interface Props {
  users: ChatUser[];
  onClose: () => void;
  onGroupCreated: (group: ConversationItem) => void;
}

export default function CreateGroupModal({
  users,
  onClose,
  onGroupCreated,
}: Props) {
  const [groupName, setGroupName] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!groupName.trim()) {
      setError("Group name is required");
      return;
    }
    if (selectedIds.length < 2) {
      setError("Select at least 2 members");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/chat/conversations/group", {
        groupName: groupName.trim(),
        participantIds: selectedIds,
      });
      onGroupCreated(data);
      onClose();
    } catch {
      setError("Failed to create group");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-800/80 bg-slate-900/95 p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Create Group Chat</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Group name..."
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />

          <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
            {users.map((user) => {
              const checked = selectedIds.includes(user.id);
              return (
                <label
                  key={user.id}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm cursor-pointer border transition ${
                    checked
                      ? "bg-indigo-600/20 border-indigo-500/40 text-white"
                      : "bg-slate-950/50 border-slate-800 text-slate-300"
                  }`}
                >
                  <span>{user.name}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMember(user.id)}
                    className="accent-indigo-600"
                  />
                </label>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
          >
            {loading ? "Creating..." : "Create Group"}
          </button>
        </form>
      </div>
    </div>
  );
}
