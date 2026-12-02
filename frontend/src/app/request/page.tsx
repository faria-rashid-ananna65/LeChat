"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/app/lib/axios";
import UserSearch from "../component/UserSearch";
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
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white px-4 py-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Top Bar with Title & Search */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="text-sm text-slate-400 hover:text-white transition"
              >
                ← Home
              </Link>
              <span className="text-slate-700">/</span>
              <h1 className="text-2xl font-bold tracking-tight">Find Friends</h1>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Find people, manage requests, and grow your circle
            </p>
          </div>

          {/* Search Bar on Top */}
          <div className="w-full sm:w-80">
            <UserSearch />
          </div>
        </header>

        {/* Main Responsive Grid */}
        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading connections...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Left / Top Column: Pending Friend Requests */}
            <div className="lg:col-span-1">
              <PendingRequests
                requests={pendingRequests}
                onAccepted={handleRequestAccepted}
              />
            </div>

            {/* Right / Main Column: Suggested Users */}
            <div className="lg:col-span-2">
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
