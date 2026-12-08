"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/app/component/Logo";

export default function Navbar() {
  const pathname = usePathname();
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close Add (+) popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAddMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Hide Navbar on login & register pages
  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const navItems = [
    {
      label: "Home",
      href: "/",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z" />
        </svg>
      ),
    },
    {
      label: "Search",
      href: "/search",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
        </svg>
      ),
    },
    {
      label: "Reels",
      href: "/reels",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 9l5 3-5 3V9z" />
        </svg>
      ),
    },
    {
      label: "Requests",
      href: "/request",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 11a4 4 0 10-8 0 4 4 0 008 0zM4 20a8 8 0 0116 0" />
          <path strokeLinecap="round" d="M19 8v4m2-2h-4" />
        </svg>
      ),
    },
    {
      label: "Profile",
      href: "/profile",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <circle cx="12" cy="8" r="4" />
          <path strokeLinecap="round" d="M5 20a7 7 0 0114 0" />
        </svg>
      ),
    },
  ];

  return (
           <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/90 border-t border-slate-800/80 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:pb-0 md:top-0 md:bottom-0 md:right-auto md:w-20 lg:w-60 md:border-t-0 md:border-r md:flex md:flex-col md:justify-between md:px-3 md:py-6 transition-all">
      {/* Brand Logo (Hidden on Mobile, Icon-Only on Tablet, Full on Desktop) */}
      <Link
        href="/"
        className="hidden md:flex items-center justify-center lg:justify-start gap-2.5 px-2 mb-6"
      >
        <Logo className="w-10 h-10 lg:w-11 lg:h-11 shrink-0" />
      </Link>



      {/* Navigation Links + Add (+) Trigger */}
      <div className="flex items-center justify-around py-2 md:flex-col md:items-stretch md:justify-start md:gap-2 md:flex-1">
        {navItems.slice(0, 2).map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-center lg:justify-start gap-3.5 rounded-xl p-2.5 md:px-3.5 md:py-3 transition ${
                active
                  ? "bg-indigo-600/20 text-indigo-400 font-semibold"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="hidden lg:block text-sm">{item.label}</span>
            </Link>
          );
        })}

        {/* Add (+) Button & Popup Menu */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setAddMenuOpen((prev) => !prev)}
            aria-label="Create post or reel"
            className={`w-full flex items-center justify-center lg:justify-start gap-3.5 rounded-xl p-2.5 md:px-3.5 md:py-3 transition cursor-pointer ${
              addMenuOpen || pathname === "/create/posts" || pathname === "/reels/create"
                ? "bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-600/25"
                : "text-slate-300 hover:bg-slate-900 hover:text-white"
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
              <path strokeLinecap="round" d="M12 5v14M5 12h14" />
            </svg>
            <span className="hidden lg:block text-sm">Create</span>
          </button>

          {/* Popup Options: Upload Post & Upload Reel */}
          {addMenuOpen && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 md:bottom-auto md:top-0 md:left-full md:translate-x-2 w-48 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-1.5 z-50">
              <Link
                href="/create/posts"
                onClick={() => setAddMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 hover:bg-slate-800 hover:text-white transition"
              >
                <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 15l-5-5L5 21" />
                </svg>
                <span>Create Post</span>
              </Link>

              <Link
                href="/create/reels"
                onClick={() => setAddMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 hover:bg-slate-800 hover:text-white transition"
              >
                <svg className="w-5 h-5 text-pink-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 9l5 3-5 3V9z" />
                </svg>
                <span>Upload Reel</span>
              </Link>
            </div>
          )}
        </div>

        {navItems.slice(2).map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-center lg:justify-start gap-3.5 rounded-xl p-2.5 md:px-3.5 md:py-3 transition ${
                active
                  ? "bg-indigo-600/20 text-indigo-400 font-semibold"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="hidden lg:block text-sm">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
