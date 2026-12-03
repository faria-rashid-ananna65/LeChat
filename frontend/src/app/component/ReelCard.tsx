"use client";

import { useState } from "react";
import api from "@/app/lib/axios";
import ReelComments from "./ReelComments";
import type { ReelComment, ReelItem } from "@/app/types/reel";

interface Props {
  reel: ReelItem;
  currentUserId: string;
  onDeleted: (reelId: string) => void;
  onUpdated: (updatedReel: ReelItem) => void;
}

export default function ReelCard({
  reel,
  currentUserId,
  onDeleted,
  onUpdated,
}: Props) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isLiked = reel.likes.some((l) => l.userId === currentUserId);
  const isOwner = reel.userId === currentUserId;

  const handleToggleLike = async () => {
    try {
      const { data } = await api.post(`/reels/${reel.id}/like`);

      const updatedLikes = data.liked
        ? [...reel.likes, { userId: currentUserId }]
        : reel.likes.filter((l) => l.userId !== currentUserId);

      onUpdated({
        ...reel,
        likes: updatedLikes,
        _count: {
          ...reel._count,
          likes: data.liked
            ? reel._count.likes + 1
            : Math.max(0, reel._count.likes - 1),
        },
      });
    } catch {
      // Handle error
    }
  };

  const handleDeleteReel = async () => {
    setDeleting(true);
    try {
      await api.delete(`/reels/${reel.id}`);
      onDeleted(reel.id);
    } catch {
      setDeleting(false);
    }
  };

  const handleCommentAdded = (newComment: ReelComment) => {
    onUpdated({
      ...reel,
      comments: [...reel.comments, newComment],
      _count: {
        ...reel._count,
        comments: reel._count.comments + 1,
      },
    });
  };

  const handleCommentDeleted = (commentId: string) => {
    onUpdated({
      ...reel,
      comments: reel.comments.filter((c) => c.id !== commentId),
      _count: {
        ...reel._count,
        comments: Math.max(0, reel._count.comments - 1),
      },
    });
  };

  return (
    <article className="rounded-3xl border border-slate-800/80 bg-slate-900/85 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          {reel.user.image ? (
            <img
              src={reel.user.image}
              alt={reel.user.name}
              className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {reel.user.name.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {reel.user.name}
            </p>
            {reel.user.username && (
              <p className="text-xs text-slate-400 truncate">
                @{reel.user.username}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-medium text-slate-400">
            1m max
          </span>
          {isOwner && (
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteReel}
              className="rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-2.5 py-1 text-xs font-medium text-red-400 disabled:opacity-50 transition cursor-pointer"
            >
              {deleting ? "..." : "Delete"}
            </button>
          )}
        </div>
      </div>

      {/* Video Player (Caps & loops at 60 seconds / 1 minute) */}
      <div className="bg-black flex items-center justify-center">
        <video
          src={reel.video}
          controls
          playsInline
          loop
          preload="metadata"
          onTimeUpdate={(e) => {
            if (e.currentTarget.currentTime >= 60) {
              e.currentTarget.currentTime = 0;
            }
          }}
          className="w-full max-h-320 object-contain"
        />
      </div>

      {/* Caption & Actions */}
      <div className="p-4 space-y-3">
        {reel.caption && (
          <p className="text-sm text-slate-200 leading-relaxed">
            {reel.caption}
          </p>
        )}

        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleToggleLike}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              isLiked
                ? "bg-pink-500/15 text-pink-400 border border-pink-500/30"
                : "bg-slate-800/70 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <svg
              className="w-4 h-4"
              fill={isLiked ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 21s-7-4.35-9.33-8.5C.8 9.2 2.9 5 6.8 5c2.1 0 3.9 1.1 5.2 2.7C13.3 6.1 15.1 5 17.2 5c3.9 0 6 4.2 4.13 7.5C19 16.65 12 21 12 21z"
              />
            </svg>
            <span>{reel._count.likes}</span>
          </button>

          <button
            type="button"
            onClick={() => setCommentsOpen((prev) => !prev)}
            className="flex items-center gap-1.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 transition cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"
              />
            </svg>
            <span>{reel._count.comments}</span>
          </button>
        </div>

        {commentsOpen && (
          <ReelComments
            reelId={reel.id}
            reelOwnerId={reel.userId}
            currentUserId={currentUserId}
            comments={reel.comments}
            onCommentAdded={handleCommentAdded}
            onCommentDeleted={handleCommentDeleted}
          />
        )}
      </div>
    </article>
  );
}
