"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/app/lib/axios";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/auth/profile");
        setUser(data);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.push("/login");
          return;
        }
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.message || "Failed to fetch user profile"
            : "Unable to connect to the server"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/login");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-300">
        Loading profile...
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 text-center">
        <p className="text-red-400 mb-4">{error || "User not found"}</p>
        <Link
          href="/login"
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition"
        >
          Back to Login
        </Link>
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .map((part) => part)
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-10">
      <div className="w-full max-w-lg bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-sm">
        {/* Top Cover Banner */}
        <div className="h-28 bg-linear-to-r from-indigo-600 via-purple-600 to-indigo-800" />

        {/* Profile Info */}
        <div className="px-8 pb-8">
          <div className="relative -mt-14 mb-4 flex items-end justify-between">
            {user.image ? (
              <img
                src={user.image}
                alt={user.name}
                className="w-24 h-24 rounded-2xl object-cover border-4 border-slate-900 bg-slate-800 shadow-lg"
              />
            ) : (
              <div className="w-24 h-24 rounded-2xl border-4 border-slate-900 bg-indigo-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
                {initials}
              </div>
            )}

            <div className="flex gap-2">
              <Link
                href="/profile/edit"
                className="rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 text-xs font-semibold text-white transition"
              >
                Edit Profile
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 px-4 py-2 text-xs font-semibold text-red-400 transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>

          {/* Name & Email */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">{user.name}</h1>
            <p className="text-sm text-slate-400 mt-1">{user.email}</p>
          </div>

          {/* Account Details Card */}
          <div className="rounded-xl bg-slate-800/60 border border-slate-800 divide-y divide-slate-800 text-sm">
            <div className="flex justify-between px-4 py-3">
              <span className="text-slate-400">User ID</span>
              <span className="text-slate-200 font-mono text-xs">{user.id}</span>
            </div>

            <div className="flex justify-between px-4 py-3">
              <span className="text-slate-400">Joined</span>
              <span className="text-slate-200">
                {new Date(user.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>

            <div className="flex justify-between px-4 py-3">
              <span className="text-slate-400">Last Updated</span>
              <span className="text-slate-200">
                {new Date(user.updatedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>

          {/* Back to Home Link */}
          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition"
            >
              ← Back to Feed
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
