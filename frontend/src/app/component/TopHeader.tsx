"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/app/component/Logo";

export default function TopHeader() {
  const pathname = usePathname();

  // Hide on auth pages and inside active chat screen on mobile if desired
  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const isAiActive = pathname === "/ai";
  const isChatActive = pathname === "/chat";

  return (
    <header className="sticky top-0 z-30 w-full bg-slate-950/85 border-b border-slate-800/80 backdrop-blur-xl md:pl-20 lg:pl-60">
      <div className="h-14 sm:h-16 px-4 sm:px-6 flex items-center justify-between">
        {/* Left Side: Mobile Brand Logo (Hidden on Desktop since Left Sidebar shows it) */}
        <Link href="/" className="flex items-center gap-2 md:invisible">
          <Logo className="w-9 h-9 shrink-0" />
          <span className="text-lg font-bold tracking-tight text-white">
            LeChat
          </span>
        </Link>

        {/* Right Corner: AI Icon & Message Icon */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* AI Assistant Button */}
          <Link
            href="/ai"
            aria-label="AI Assistant"
            title="AI Assistant"
            className={`group relative flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              isAiActive
                ? "border-indigo-500/50 bg-indigo-600/20 text-indigo-300 shadow-lg shadow-indigo-600/15"
                : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-indigo-500/40 hover:bg-slate-800 hover:text-white"
            }`}
          >
            {/* Sparkles / AI Icon */}
            <svg
              className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.9}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
              />
            </svg>
            <span className="hidden sm:inline">AI</span>
          </Link>

          {/* Messages / Chat Button */}
          <Link
            href="/chat"
            aria-label="Messages"
            title="Messages"
            className={`group relative flex items-center justify-center rounded-xl border p-2.5 transition ${
              isChatActive
                ? "border-indigo-500/50 bg-indigo-600/20 text-indigo-300 shadow-lg shadow-indigo-600/15"
                : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:bg-slate-800 hover:text-white"
            }`}
          >
            {/* Chat Bubble Icon */}
            <svg
              className="w-5 h-5 group-hover:scale-105 transition-transform"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.9}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"
              />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
