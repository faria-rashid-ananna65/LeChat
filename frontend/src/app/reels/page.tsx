"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/app/lib/axios";
import ReelCard from "@/app/component/ReelCard";
import type { ReelItem } from "@/app/types/reel";

export default function ReelsPage() {
  const router = useRouter();
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const [isSoundOn, setIsSoundOn] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setCurrentUserId(parsed.id || "");
      } catch {
        // Ignore parse error
      }
    }

    const fetchReels = async () => {
      try {
        const { data } = await api.get("/reels");
        setReels(data);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.push("/login");
          return;
        }
        setError("Failed to load reels");
      } finally {
        setLoading(false);
      }
    };

    fetchReels();
  }, [router]);

  const handleReelDeleted = (reelId: string) => {
    setReels((prev) => prev.filter((r) => r.id !== reelId));
  };

  const handleReelUpdated = (updated: ReelItem) => {
    setReels((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  return (
    <div className="min-h-dvh w-full bg-slate-950 text-white px-4 py-6 pb-24 md:pb-8 md:pl-24 lg:pl-64">
      <div className="max-w-lg mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Reels
            </h1>
            <p className="text-xs text-slate-400">1-minute short videos</p>
          </div>
        </header>

        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading reels...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-center text-sm text-red-400">
            {error}
          </div>
        ) : reels.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-10 text-center space-y-3">
            <p className="text-sm text-slate-400">No reels uploaded yet.</p>
            <Link
              href="/create/reels"
              className="inline-block rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition"
            >
              Upload the first reel
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {reels.map((reel) => (
              <ReelCard
                key={reel.id}
                reel={reel}
                currentUserId={currentUserId}
                onDeleted={handleReelDeleted}
                onUpdated={handleReelUpdated}
                isActive={activeReelId === reel.id}
                onActive={() => setActiveReelId(reel.id)}
                isSoundOn={isSoundOn}
                onToggleSound={() => setIsSoundOn((prev) => !prev)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
