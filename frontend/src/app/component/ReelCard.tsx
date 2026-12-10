"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/app/lib/axios";
import ReelComments from "./ReelComments";
import type { ReelComment, ReelItem } from "@/app/types/reel";

interface Props {
  reel: ReelItem;
  currentUserId: string;
  onDeleted: (reelId: string) => void;
  onUpdated: (updatedReel: ReelItem) => void;
  isActive: boolean;
  onActive: () => void;
  isSoundOn: boolean;
  onToggleSound: () => void;
}

export default function ReelCard({
  reel,
  currentUserId,
  onDeleted,
  onUpdated,
  isActive,
  onActive,
  isSoundOn,
  onToggleSound,
}: Props) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  const isLiked = reel.likes.some((l) => l.userId === currentUserId);
  const isOwner = Boolean(currentUserId) && reel.userId === currentUserId;

  const videoSrc =
    reel.video.includes("ik.imagekit.io") && !reel.video.includes("?")
      ? `${reel.video}?tr=f-mp4`
      : reel.video;

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;

    if (vid.paused) {
      vid
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isActive) return;

    onToggleSound();
  };

  const handleToggleLike = async () => {
    if (!currentUserId) {
      router.push("/login");
      return;
    }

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

  // Detect which reel is visible
  useEffect(() => {
    const element = articleRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          onActive();
        }
      },
      { threshold: 0.6 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [onActive]);

  // Play active reel, pause other reels
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !isSoundOn || !isActive;

    if (isActive) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isActive, isSoundOn]);
  return (
    <article
      ref={articleRef}
      className="relative w-full max-w-md mx-auto  h-[calc(100dvh-5rem)] md:h-[calc(100dvh-1rem)]  rounded-xl border border-slate-800/90 bg-black overflow-hidden shadow-xl flex flex-col justify-between select-none"
    >
      {/* Full-Card Background Video (Loops at 120 seconds / 2 minutes) */}
      <video
        ref={videoRef}
        src={videoSrc}
        playsInline
        loop
        muted={!isSoundOn || !isActive}
        preload="auto"
        onClick={togglePlay}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="absolute inset-0 w-full h-full object-cover bg-black cursor-pointer"
      />

      {/* Center Play Indicator When Paused */}
      {!isPlaying && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Play video"
          className="absolute inset-0 z-10 m-auto w-16 h-16 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-xl cursor-pointer"
        >
          <svg
            className="w-7 h-7 translate-x-0.5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      )}

      {/* Top Gradient, Mute Button & 3-Dot Menu */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-4 pb-8 bg-linear-to-b from-black/70 via-black/25 to-transparent pointer-events-none">
        <span className="rounded-full bg-black/50 backdrop-blur-md border border-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-200">
          Reels 
        </span>

        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Mute / Unmute Button */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isSoundOn ? "Mute" : "Unmute"}
            className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/15 flex items-center justify-center text-white transition cursor-pointer"
          >
            {isSoundOn ? (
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
                  d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"
                />
              </svg>
            ) : (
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
                  d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6"
                />
              </svg>
            )}
          </button>

          {/* 3-Dot Options Menu (Owner Only) */}
          {isOwner && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Reel options"
                className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/15 flex items-center justify-center text-white transition cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="5" r="1.8" />
                  <circle cx="12" cy="12" r="1.8" />
                  <circle cx="12" cy="19" r="1.8" />
                </svg>
              </button>

              {menuOpen && (
                <div
                  onMouseLeave={() => setMenuOpen(false)}
                  className="absolute right-0 mt-2 w-36 rounded-2xl border border-slate-800 bg-slate-900/95 backdrop-blur-xl shadow-2xl py-1.5 z-30"
                >
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => {
                      setMenuOpen(false);
                      handleDeleteReel();
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-left text-xs font-semibold text-red-400 hover:bg-red-500/10 disabled:opacity-50 transition cursor-pointer"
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
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m-7 0V5a1 1 0 011-1h4a1 1 0 011 1v2"
                      />
                    </svg>
                    <span>{deleting ? "Deleting..." : "Delete Reel"}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Overlay: Creator Info, Caption & Right-Side Floating Actions */}
      <div className="relative z-20 flex items-end justify-between gap-3 px-4 pb-6 pt-12 bg-linear-to-t from-black/90 via-black/50 to-transparent pointer-events-none">
        {/* Left: Creator Avatar, Name & Caption */}
        <div className="min-w-0 flex-1 space-y-2 pointer-events-auto">
          <div className="flex items-center gap-2.5">
            {reel.user.image ? (
              <img
                src={reel.user.image}
                alt={reel.user.name}
                className="w-9 h-9 rounded-full object-cover border-2 border-white/80 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-linear-to-tr from-indigo-600 to-purple-600 border-2 border-white/80 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {reel.user.name.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate drop-shadow">
                {reel.user.name}
              </p>
              {reel.user.username && (
                <p className="text-[11px] text-slate-300 truncate">
                  @{reel.user.username}
                </p>
              )}
            </div>
          </div>

          {reel.caption && (
            <p className="text-xs sm:text-sm text-slate-100 leading-snug line-clamp-2 drop-shadow">
              {reel.caption}
            </p>
          )}
        </div>

        {/* Right: Vertical Floating Like & Comment Buttons */}
        <div className="flex flex-col items-center gap-4 shrink-0 pointer-events-auto">
          <button
            type="button"
            onClick={handleToggleLike}
            aria-label="Like reel"
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div
              className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center transition ${
                isLiked
                  ? "bg-pink-500/25 border-pink-500/50 text-pink-500 scale-105"
                  : "bg-black/45 border-white/15 text-white group-hover:bg-black/70"
              }`}
            >
              <svg
                className="w-5 h-5"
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
            </div>
            <span className="text-[11px] font-semibold text-white drop-shadow">
              {reel._count.likes}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCommentsOpen((prev) => !prev)}
            aria-label="Comments"
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-black/45 group-hover:bg-black/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white transition">
              <svg
                className="w-5 h-5"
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
            </div>
            <span className="text-[11px] font-semibold text-white drop-shadow">
              {reel._count.comments}
            </span>
          </button>
        </div>
      </div>

      {/* Slide-Up Comments Drawer */}
      {commentsOpen && (
        <div className="absolute inset-x-0 bottom-0 z-40 max-h-[68%] flex flex-col rounded-t-3xl border-t border-slate-700/80 bg-slate-900/95 backdrop-blur-xl p-4 shadow-2xl overflow-y-auto">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-800">
            <span className="text-xs font-bold text-white">
              Comments ({reel._count.comments})
            </span>
            <button
              type="button"
              onClick={() => setCommentsOpen(false)}
              className="rounded-full bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-xs text-slate-300 cursor-pointer"
            >
              ✕
            </button>
          </div>

          <ReelComments
            reelId={reel.id}
            reelOwnerId={reel.userId}
            currentUserId={currentUserId}
            comments={reel.comments}
            onCommentAdded={handleCommentAdded}
            onCommentDeleted={handleCommentDeleted}
          />
        </div>
      )}
    </article>
  );
}
