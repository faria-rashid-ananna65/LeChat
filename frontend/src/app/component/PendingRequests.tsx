"use client";

import { useState } from "react";
import axios from "axios";
import api from "@/app/lib/axios";

export interface FriendRequestItem {
  id: string;
  senderId: string;
  status: string;
  sender: {
    id: string;
    name: string;
    avatar?: string | null;
    image?: string | null;
  };
}

interface Props {
  requests: FriendRequestItem[];
  onAccepted: (requestId: string) => void;
}

export default function PendingRequests({ requests, onAccepted }: Props) {
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleAccept = async (requestId: string) => {
    setError("");
    setAcceptingId(requestId);

    try {
      await api.put(`/connect/friend-request/${requestId}/accept`);
      onAccepted(requestId);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Failed to accept request");
      } else {
        setError("Something went wrong");
      }
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-white">Friend Requests</h2>
        {requests.length > 0 && (
          <span className="rounded-full bg-indigo-600/20 border border-indigo-500/30 px-2.5 py-0.5 text-xs font-semibold text-indigo-400">
            {requests.length}
          </span>
        )}
      </div>

      {error && <p className="mb-3 text-xs text-red-400">{error}</p>}

      {requests.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          No pending friend requests
        </p>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => {
            const photo = req.sender.avatar || req.sender.image;
            return (
              <div
                key={req.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-slate-800/50 border border-slate-800 p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {photo ? (
                    <img
                      src={photo}
                      alt={req.sender.name}
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-semibold text-white shrink-0">
                      {req.sender.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-medium text-white truncate">
                    {req.sender.name}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={acceptingId === req.id}
                  onClick={() => handleAccept(req.id)}
                  className="shrink-0 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                >
                  {acceptingId === req.id ? "Accepting..." : "Accept"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
