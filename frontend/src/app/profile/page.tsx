"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/app/lib/axios";
import { disconnectSocket } from "@/app/lib/socket";
import ProfileCard from "@/app/component/profile/ProfileCard";
import EditProfileModal from "@/app/component/profile/EditProfileModal";
import type { UserProfile } from "@/app/types/user";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/auth/profile");
        setUser(data);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          handleLogout();
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = () => {
    disconnectSocket();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    document.cookie = "token=; path=/; max-age=0";
    router.replace("/login");
  };

  return (
    <div className="min-h-dvh w-full bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white px-4 sm:px-6 pt-20 sm:pt-24 pb-24 md:pb-10 md:pl-24 lg:pl-64">
      <div className="max-w-xl mx-auto">
        {loading ? (
          <div className="py-24 flex justify-center">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          </div>
        ) : user ? (
          <ProfileCard
            user={user}
            onEdit={() => setEditing(true)}
            onLogout={handleLogout}
          />
        ) : (
          <p className="py-20 text-center text-sm text-slate-400">
            Could not load profile.
          </p>
        )}
      </div>

      {editing && user && (
        <EditProfileModal
          user={user}
          onClose={() => setEditing(false)}
          onUpdated={(updated) => setUser(updated)}
        />
      )}
    </div>
  );
}
