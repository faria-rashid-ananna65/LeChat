"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/app/lib/axios";

interface User {
  id: string;
  name: string;
  username?: string;
  image?: string | null;
}

export default function UserSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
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
        const { data } = await api.get("/users/search", {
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

  const handleSelectUser = async (userId: string) => {
    try {
      await api.post("/chat/conversations", { userId });
      setQuery("");
      setUsers([]);
      router.push("/chat");
    } catch {
      router.push("/connect");
    }
  };

  return (
   <div className="relative z-40 w-full max-w-70 sm:max-w-sm md:max-w-md lg:max-w-lg mx-auto px-3 sm:px-0 mt-18 sm:mt-20 md:mt-6 mb-5">

      {/* Search Bar */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="relative flex items-center rounded-full bg-slate-900/90 border border-slate-800 hover:border-slate-700 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 shadow-xl transition cursor-text"
      >
        <button
          type="button"
          onClick={() => inputRef.current?.focus()}
          aria-label="Focus search"
          className="pl-3.5 sm:pl-4 pr-2 text-slate-400 hover:text-indigo-400 transition cursor-pointer"
        >
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
          </svg>
        </button>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people..."
          className="w-full bg-transparent pr-9 sm:pr-11 py-2 sm:py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none cursor-text"
        />

        {query && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuery("");
              setUsers([]);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-3 sm:right-3.5 p-1 text-xs text-slate-400 hover:text-white transition cursor-pointer"
          >
            ✕
          </button>
        )}
      </div>

      {/* Floating Results Dropdown */}
      {query.trim() && (
        <div className="absolute left-3 right-3 sm:left-0 sm:right-0 mt-2 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-800 shadow-2xl overflow-hidden z-30">
          {loading ? (
            <div className="py-4 flex items-center justify-center gap-2 text-xs text-slate-400">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
              <span>Searching...</span>
            </div>
          ) : users.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">
              No users found
            </p>
          ) : (
            <ul className="divide-y divide-slate-800/70 max-h-60 sm:max-h-72 overflow-y-auto">
              {users.map((user) => (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectUser(user.id)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 hover:bg-slate-800/70 transition text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={user.name}
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-semibold text-white shrink-0">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-slate-100 truncate">
                          {user.name}
                        </p>
                        {user.username && (
                          <p className="text-[11px] text-slate-400 truncate">
                            @{user.username}
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="text-[11px] font-medium text-indigo-400 shrink-0">
                      Message →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
