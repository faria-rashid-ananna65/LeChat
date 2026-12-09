"use client";

interface Props {
  clearing: boolean;
  onClear: () => void;
}

export default function AiHeader({ clearing, onClear }: Props) {
  return (
    <header className="px-4 sm:px-6 py-3.5 border-b border-slate-800/80 bg-slate-900/90 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
            />
          </svg>
        </div>
        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-bold text-white truncate">
            LeChat AI
          </h1>
          <p className="text-[11px] text-slate-400 truncate">
            Powered by Gemini
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={clearing}
        onClick={onClear}
        className="shrink-0 rounded-xl border border-slate-800 bg-slate-800/60 hover:bg-slate-800 disabled:opacity-50 px-3 py-1.5 text-xs font-medium text-slate-300 transition cursor-pointer"
      >
        {clearing ? "Clearing..." : "Clear"}
      </button>
    </header>
  );
}
