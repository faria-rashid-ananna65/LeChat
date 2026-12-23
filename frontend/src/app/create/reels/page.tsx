"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { upload } from "@imagekit/react";
import api from "@/app/lib/axios";

export default function CreateReelPage() {
  const router = useRouter();
  const [caption, setCaption] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    const objectUrl = URL.createObjectURL(file);

    // Check video duration before allowing selection (Max 2 minutes = 120 seconds)
    const tempVideo = document.createElement("video");
    tempVideo.preload = "metadata";
    tempVideo.src = objectUrl;

    tempVideo.onloadedmetadata = () => {
      if (tempVideo.duration > 120) {
        URL.revokeObjectURL(objectUrl);
        setSelectedVideo(null);
        setPreviewUrl(null);
        setDuration(0);
        setError("Reel video must be 2 minutes (120 seconds) or shorter.");
        return;
      }

      setDuration(Math.round(tempVideo.duration));
      setSelectedVideo(file);
      setPreviewUrl(objectUrl);
    };
  };

  const handleRemoveVideo = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedVideo(null);
    setPreviewUrl(null);
    setDuration(0);
  };

  const resetForm = () => {
    setCaption("");
    setError("");
    handleRemoveVideo();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");

    if (!selectedVideo) {
      setError("Video is required");
      return;
    }

    if (duration > 120) {
      setError("Reel video must be 2 minutes (120 seconds) or shorter.");
      return;
    }

    setLoading(true);

    try {
      const { data: authParams } = await api.get("/auth/imagekit");
      const safeName = selectedVideo.name.replace(/[^a-zA-Z0-9._-]/g, "_");

      const uploadRes = await upload({
        file: selectedVideo,
        fileName: `reel_${Date.now()}_${safeName}`,
        folder: "/lechat/reels",
        publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
        signature: authParams.signature,
        expire: authParams.expire,
        token: authParams.token,
      });

      if (!uploadRes.url) {
        throw new Error("Video upload failed");
      }

      const trimmedCaption = caption.trim();

      await api.post("/reels", {
        video: uploadRes.url,
        ...(trimmedCaption ? { caption: trimmedCaption } : {}),
      });

      resetForm();
      router.replace("/reels");
      router.refresh();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          document.cookie = "token=; path=/; max-age=0";
          router.push("/login");
          return;
        }
        setError(err.response?.data?.message || "Failed to create reel");
      } else {
        setError("Video upload or server error. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white px-4 pt-20 sm:pt-24 pb-24 md:pb-8 md:pl-24 lg:pl-64 flex items-center justify-center">
      <div className="w-full max-w-lg rounded-3xl border border-slate-800/80 bg-slate-900/85 p-6 sm:p-8 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Upload Reel
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Max duration: 2 minutes (120s)
            </p>
          </div>

          <Link
            href="/reels"
            onClick={resetForm}
            className="rounded-xl border border-slate-800 bg-slate-800/60 hover:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-300 transition"
          >
            Cancel
          </Link>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs sm:text-sm text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {previewUrl ? (
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-black">
              <video
                src={previewUrl}
                controls
                onTimeUpdate={(e) => {
                  if (e.currentTarget.currentTime >= 120) {
                    e.currentTarget.pause();
                    e.currentTarget.currentTime = 0;
                  }
                }}
                className="w-full max-h-80 object-contain mx-auto"
              />
              <span className="absolute top-3 left-3 rounded-full bg-slate-950/85 px-2.5 py-1 text-[11px] font-medium text-emerald-400 border border-slate-800">
                {duration}s / 120s
              </span>
              <button
                type="button"
                onClick={handleRemoveVideo}
                className="absolute top-3 right-3 rounded-full bg-slate-950/85 hover:bg-red-600 text-white px-3 py-1 text-xs font-semibold border border-slate-700 transition cursor-pointer"
              >
                Remove
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-800 hover:border-indigo-500/60 bg-slate-950/50 py-10 px-4 text-center cursor-pointer transition">
              <svg
                className="w-9 h-9 text-indigo-400 mb-2.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                viewBox="0 0 24 24"
              >
                <rect x="3" y="3" width="18" height="18" rx="4" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 9l5 3-5 3V9z"
                />
              </svg>
              <span className="text-sm font-medium text-slate-200">
                Select a video (max 2 mins)
              </span>
              <span className="text-xs text-slate-500 mt-1">
                MP4, WebM, or MOV • Up to 120 seconds
              </span>
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                className="hidden"
              />
            </label>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="caption"
                className="text-xs sm:text-sm font-medium text-slate-300"
              >
                Caption <span className="text-slate-500">(Optional)</span>
              </label>
              <span className="text-xs text-slate-500">
                {caption.length}/300
              </span>
            </div>

            <textarea
              id="caption"
              rows={3}
              maxLength={300}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption..."
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm sm:text-base text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !selectedVideo}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition cursor-pointer"
          >
            {loading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            )}
            <span>{loading ? "Uploading..." : "Publish Reel"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
