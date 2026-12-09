"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/app/lib/axios";

export default function CreatePostPage() {
  const router = useRouter();
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmed = caption.trim();
    if (!trimmed) {
      setError("Caption is required");
      return;
    }

    setLoading(true);

    try {
      await api.post("/posts", { caption: trimmed });
      setCaption("");
      router.push("/");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.push("/login");
          return;
        }
        setError(err.response?.data?.message || "Failed to create post");
      } else {
        setError("Unable to connect to the server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white px-4 py-8 pb-24 md:pb-8 md:pl-24 lg:pl-64 flex items-center justify-center">
      <div className="w-full max-w-lg rounded-3xl border border-slate-800/80 bg-slate-900/85 p-6 sm:p-8 shadow-2xl backdrop-blur-md">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Create Post
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Share what&apos;s on your mind
            </p>
          </div>

          <Link
            href="/"
            className="rounded-xl border border-slate-800 bg-slate-800/60 hover:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-300 transition"
          >
            Cancel
          </Link>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs sm:text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Post Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="caption"
                className="text-xs sm:text-sm font-medium text-slate-300"
              >
                Caption
              </label>
              <span className="text-xs text-slate-500">
                {caption.length}/500
              </span>
            </div>

            <textarea
              id="caption"
              rows={5}
              maxLength={500}
              required
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write something..."
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm sm:text-base text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !caption.trim()}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition cursor-pointer"
          >
            {loading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            )}
            <span>{loading ? "Posting..." : "Post"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
