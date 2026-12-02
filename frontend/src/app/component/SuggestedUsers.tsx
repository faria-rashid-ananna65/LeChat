"use client";

import { useState } from "react";
import axios from "axios";
import api from "@/app/lib/axios";

export interface SuggestedUser {
  id: string;
  name: string;
  avatar?: string | null;
  image?: string | null;
}

interface Props {
  users: SuggestedUser[];
  onRequestSent: (userId: string) => void;
}

export default function SuggestedUsers({ users, onRequestSent }: Props) {
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sentIds, setSentIds] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");

  const handleSendRequest = async (receiverId: string) => {
    setError("");
    setSendingId(receiverId);

    try {
      await api.post("/connect/friend-request", { receiverId });
      setSentIds((prev) => ({ ...prev, [receiverId]: true }));
      onRequestSent(receiverId);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Failed to send request");
      } else {
        setError("Something went wrong");
      }
    } finally {
      setSendingId(null);
    }
  };

  return (
    <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-white">People You May Know</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Suggestions based on your network
        </p>
      </div>

      {error && <p className="mb-3 text-xs text-red-400">{error}</p>}

      {users.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No suggestions available right now
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user) => {
            const photo = user.avatar || user.image;
            const isSent = sentIds[user.id];

            return (
              <div
                key={user.id}
                className="flex flex-col items-center text-center rounded-2xl bg-slate-800/50 border border-slate-800 p-4 hover:border-slate-700 transition"
              >
                {photo ? (
                  <img
                    src={photo}
                    alt={user.name}
                    className="w-16 h-16 rounded-full object-cover mb-3 border border-slate-700"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-lg font-bold text-white mb-3">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <h3 className="text-sm font-semibold text-white truncate w-full mb-3">
                  {user.name}
                </h3>

                <button
                  type="button"
                  disabled={isSent || sendingId === user.id}
                  onClick={() => handleSendRequest(user.id)}
                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-400 py-2 text-xs font-semibold text-white transition cursor-pointer"
                >
                  {isSent
                    ? "Request Sent"
                    : sendingId === user.id
                    ? "Sending..."
                    : "Add Friend"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
