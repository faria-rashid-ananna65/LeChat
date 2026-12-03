"use client";

import { useState } from "react";
import api from "@/app/lib/axios";
import type { ReelComment } from "@/app/types/reel";

interface Props {
  reelId: string;
  reelOwnerId: string;
  currentUserId: string;
  comments: ReelComment[];
  onCommentAdded: (comment: ReelComment) => void;
  onCommentDeleted: (commentId: string) => void;
}

export default function ReelComments({
  reelId,
  reelOwnerId,
  currentUserId,
  comments,
  onCommentAdded,
  onCommentDeleted,
}: Props) {
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setSubmitting(true);
    try {
      const { data } = await api.post(`/reels/${reelId}/comments`, {
        text: trimmed,
      });
      onCommentAdded(data);
      setText("");
    } catch {
      // Handle error
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await api.delete(`/reels/comments/${commentId}`);
      onCommentDeleted(commentId);
    } catch {
      // Handle error
    }
  };

  return (
    <div className="pt-3 border-t border-slate-800/80 space-y-3">
      {comments.length === 0 ? (
        <p className="text-xs text-slate-500">No comments yet.</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {comments.map((comment) => {
            const canDelete =
              comment.userId === currentUserId || reelOwnerId === currentUserId;

            return (
              <div
                key={comment.id}
                className="flex items-start justify-between gap-2 rounded-xl bg-slate-950/60 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-indigo-400 mr-1.5">
                    {comment.user.name}
                  </span>
                  <span className="text-slate-200 wrap-break-words">
                    {comment.text}
                  </span>
                </div>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(comment.id)}
                    aria-label="Delete comment"
                    className="text-slate-500 hover:text-red-400 shrink-0 transition cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none transition"
        />
        <button
          type="submit"
          disabled={submitting || !text.trim()}
          className="rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
        >
          {submitting ? "..." : "Send"}
        </button>
      </form>
    </div>
  );
}
