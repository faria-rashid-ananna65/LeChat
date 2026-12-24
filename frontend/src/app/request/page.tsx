"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/app/lib/axios";
import PendingRequests, {
  type FriendRequestItem,
} from "../component/PendingRequests";
import SuggestedUsers, {
  type SuggestedUser,
} from "../component/SuggestedUsers";

function normalizeArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    Array.isArray((payload as { data?: unknown }).data)
  ) {
    return (payload as { data: T[] }).data;
  }
  return [];
}

export default function ConnectPage() {
  const router = useRouter();
  const [pendingRequests, setPendingRequests] = useState<FriendRequestItem[]>(
    []
  );
  const [suggestedUsers, setSuggestedUsers] = useState<SuggestedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchConnections = async () => {
      setLoading(true);
      setError(null);

      try {
        const [pendingResult, suggestResult] = await Promise.allSettled([
          api.get("/users/friend-request/pending"),
          api.get("/users/suggest"),
        ]);

        if (cancelled) return;

        const unauthorized = [pendingResult, suggestResult].some(
          (res) =>
            res.status === "rejected" &&
            axios.isAxiosError(res.reason) &&
            res.reason.response?.status === 401
        );

        if (unauthorized) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          document.cookie = "token=; path=/; max-age=0";
          router.replace("/login");
          return;
        }

        const errors: string[] = [];

        if (pendingResult.status === "fulfilled") {
          setPendingRequests(
            normalizeArray<FriendRequestItem>(pendingResult.value.data)
          );
        } else {
          errors.push("Could not load pending requests.");
        }

        if (suggestResult.status === "fulfilled") {
          setSuggestedUsers(
            normalizeArray<SuggestedUser>(suggestResult.value.data)
          );
        } else {
          errors.push("Could not load suggested users.");
        }

        if (errors.length > 0) {
          setError(errors.join(" "));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchConnections();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleRequestAccepted = (requestId: string) => {
    setPendingRequests((prev) => prev.filter((req) => req.id !== requestId));
  };

  const handleRequestSent = (userId: string) => {
    setSuggestedUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  return (
    <div className="min-h-dvh w-full bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white px-4 sm:px-6 pt-20 sm:pt-24 pb-24 md:pb-10 md:pl-24 lg:pl-64">
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 text-xs sm:text-sm">
              <Link
                href="/"
                className="text-slate-400 hover:text-white transition"
              >
                Home
              </Link>
              <span className="text-slate-700">/</span>
              <span className="text-indigo-400 font-medium">Find Friends</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight mt-1">
              Find Friends
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Find people, manage requests, and grow your circle
            </p>
          </div>
        </header>

        {error && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-xs sm:text-sm text-slate-400">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            <span>Loading connections...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-5 xl:col-span-4">
              <PendingRequests
                requests={pendingRequests}
                onAccepted={handleRequestAccepted}
              />
            </div>

            <div className="lg:col-span-7 xl:col-span-8">
              <SuggestedUsers
                users={suggestedUsers}
                onRequestSent={handleRequestSent}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
