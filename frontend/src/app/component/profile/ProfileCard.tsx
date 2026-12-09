"use client";

import type { UserProfile } from "@/app/types/user";

interface Props {
  user: UserProfile;
  onEdit: () => void;
  onLogout: () => void;
}

export default function ProfileCard({ user, onEdit, onLogout }: Props) {
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="rounded-3xl border border-slate-800/80 bg-slate-900/75 backdrop-blur-xl shadow-2xl overflow-hidden">
      {/* Cover */}
      <div className="h-28 sm:h-36 bg-linear-to-r from-indigo-600 via-purple-600 to-indigo-900" />

      <div className="px-5 sm:px-8 pb-7">
        {/* Avatar & Action Buttons */}
        <div className="relative -mt-12 sm:-mt-14 mb-4 flex flex-wrap items-end justify-between gap-3">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="w-22 h-22 sm:w-26 sm:h-26 rounded-2xl object-cover border-4 border-slate-950 bg-slate-800 shadow-lg"
            />
          ) : (
            <div className="w-22 h-22 sm:w-26 sm:h-26 rounded-2xl border-4 border-slate-950 bg-linear-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-2xl sm:text-3xl font-bold text-white shadow-lg">
              {initials}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition cursor-pointer"
            >
              Edit Profile
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-4 py-2 text-xs sm:text-sm font-semibold text-red-400 transition cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Name, Username & Email */}
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            {user.name}
          </h1>
          {user.username && (
            <p className="text-xs sm:text-sm text-indigo-400 mt-0.5">
              @{user.username}
            </p>
          )}
          <p className="text-xs sm:text-sm text-slate-400 mt-1">{user.email}</p>
        </div>

        {/* Account Metadata */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/50 divide-y divide-slate-800/70 text-xs sm:text-sm">
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-slate-400">Member Since</span>
            <span className="text-slate-200 font-medium">
              {new Date(user.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>

          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-slate-400">Last Updated</span>
            <span className="text-slate-200 font-medium">
              {new Date(user.updatedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
