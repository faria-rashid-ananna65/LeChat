"use client";

import { useState } from "react";
import api from "@/app/lib/axios";
import PostComments from "./PostComments";
import type { PostComment, PostItem } from "@/app/types/post";

interface Props {
  post: PostItem;
  currentUserId: string;
  onDeleted: (postId: string) => void;
  onUpdated: (updatedPost: PostItem) => void;
}

export default function PostCard({
  post,
  currentUserId,
  onDeleted,
  onUpdated,
}: Props) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editCaption, setEditCaption] = useState(post.caption || "");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isLiked = post.likes.some((l) => l.userId === currentUserId);
  const isOwner = post.userId === currentUserId;
  const authorPhoto = post.user.avatar || post.user.image;

  // Toggle Like / Unlike
  const handleToggleLike = async () => {
    try {
      const { data } = await api.post(`/posts/${post.id}/like`);

      const updatedLikes = data.liked
        ? [...post.likes, { userId: currentUserId }]
        : post.likes.filter((l) => l.userId !== currentUserId);

      onUpdated({
        ...post,
        likes: updatedLikes,
        _count: {
          ...post._count,
          likes: data.liked
            ? post._count.likes + 1
            : Math.max(0, post._count.likes - 1),
        },
      });
    } catch {
      // Handle error silently
    }
  };

  // Save Updated Caption
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = editCaption.trim();
    if (!trimmed) return;

    setSavingEdit(true);
    try {
      const { data } = await api.put(`/posts/${post.id}`, {
        caption: trimmed,
      });

      onUpdated({
        ...post,
        caption: data.caption,
      });
      setIsEditing(false);
    } catch {
      // Handle error silently
    } finally {
      setSavingEdit(false);
    }
  };

  // Delete Post
  const handleDeletePost = async () => {
    setDeleting(true);
    try {
      await api.delete(`/posts/${post.id}`);
      onDeleted(post.id);
    } catch {
      setDeleting(false);
    }
  };

  const handleCommentAdded = (newComment: PostComment) => {
    onUpdated({
      ...post,
      comments: [...post.comments, newComment],
      _count: {
        ...post._count,
        comments: post._count.comments + 1,
      },
    });
  };

  const handleCommentDeleted = (commentId: string) => {
    onUpdated({
      ...post,
      comments: post.comments.filter((c) => c.id !== commentId),
      _count: {
        ...post._count,
        comments: Math.max(0, post._count.comments - 1),
      },
    });
  };

  return (
    <article className="rounded-3xl border border-slate-800/80 bg-slate-900/85 p-5 shadow-2xl space-y-4">
      {/* Author Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {authorPhoto ? (
            <img
              src={authorPhoto}
              alt={post.user.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-bold text-white shrink-0">
              {post.user.name.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {post.user.name}
            </p>
            <p className="text-[11px] text-slate-400">
              {new Date(post.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        {/* Owner Actions: Edit & Delete */}
        {isOwner && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditCaption(post.caption || "");
                setIsEditing((prev) => !prev);
              }}
              className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 transition cursor-pointer"
            >
              {isEditing ? "Cancel" : "Edit"}
            </button>

            <button
              type="button"
              disabled={deleting}
              onClick={handleDeletePost}
              className="rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-2.5 py-1 text-xs font-medium text-red-400 disabled:opacity-50 transition cursor-pointer"
            >
              {deleting ? "..." : "Delete"}
            </button>
          </div>
        )}
      </div>

      {/* Caption or Inline Edit Form */}
      {isEditing ? (
        <form onSubmit={handleSaveEdit} className="space-y-2.5">
          <textarea
            rows={3}
            value={editCaption}
            onChange={(e) => setEditCaption(e.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none resize-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingEdit || !editCaption.trim()}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-4 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      ) : (
        post.caption && (
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line">
            {post.caption}
          </p>
        )
      )}

      {/* Optional Post Image */}
      {post.image && (
        <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
          <img
            src={post.image}
            alt="Post attachment"
            className="w-full max-h-96 object-cover"
          />
        </div>
      )}

      {/* Like & Comment Action Bar */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={handleToggleLike}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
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
          <span>{post._count.likes}</span>
        </button>

        <button
          type="button"
          onClick={() => setCommentsOpen((prev) => !prev)}
          className="flex items-center gap-1.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-300 transition cursor-pointer"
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
          <span>{post._count.comments}</span>
        </button>
      </div>

      {/* Expandable Comments */}
      {commentsOpen && (
        <PostComments
          postId={post.id}
          postOwnerId={post.userId}
          currentUserId={currentUserId}
          comments={post.comments}
          onCommentAdded={handleCommentAdded}
          onCommentDeleted={handleCommentDeleted}
        />
      )}
    </article>
  );
}
