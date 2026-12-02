"use client";

import { useEffect, useState } from "react";
import api from "@/app/lib/axios";

interface User {
  id: string;
  name: string;
  avatar?: string | null;
  image?: string | null;
}

export default function UserSearch() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      setUsers([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/connect/search", {
          params: { query: trimmed },
        });
        setUsers(data);
      } catch {
        setUsers([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Search Input */}
      <div className="relative flex items-center">
        <svg
          className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
        </svg>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search users..."
          className="w-full rounded-full bg-slate-900/90 border border-slate-800 pl-11 pr-12 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-4 text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        )}
      </div>

      {/* Floating Results Card */}
      {query.trim() && (
        <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden z-20">
          {loading ? (
            <p className="py-4 text-center text-xs text-slate-400">
              Searching...
            </p>
          ) : users.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">
              No users found
            </p>
          ) : (
            <ul className="divide-y divide-slate-800/70 max-h-64 overflow-y-auto">
              {users.map((user) => {
                const photo = user.avatar || user.image;
                return (
                  <li
                    key={user.id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800/60 transition"
                  >
                    {photo ? (
                      <img
                        src={photo}
                        alt={user.name}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-semibold text-white">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="text-sm font-medium text-slate-100">
                      {user.name}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
