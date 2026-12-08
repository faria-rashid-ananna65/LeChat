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

export default function ConnectPage() {
  const router = useRouter();
  const [pendingRequests, setPendingRequests] = useState<FriendRequestItem[]>(
    []
  );
  const [suggestedUsers, setSuggestedUsers] = useState<SuggestedUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const [pendingRes, suggestRes] = await Promise.all([
          api.get("/connect/friend-request/pending"),
          api.get("/connect/suggest"),
        ]);

        setPendingRequests(pendingRes.data);
        setSuggestedUsers(suggestRes.data);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.push("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchConnections();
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
        {/* Page Header (Clears Fixed TopHeader on All Devices) */}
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

        {/* Main Responsive Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-xs sm:text-sm text-slate-400">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            <span>Loading connections...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* Left / Top Column: Pending Friend Requests */}
            <div className="lg:col-span-5 xl:col-span-4">
              <PendingRequests
                requests={pendingRequests}
                onAccepted={handleRequestAccepted}
              />
            </div>

            {/* Right / Main Column: Suggested Users */}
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
