"use client";

// components/CurrentPick.jsx
// Header banner showing whose turn it is and draft progress

export default function CurrentPick({ round, pick, team, isUserTurn, totalPicks, currentPickNumber }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-gray-700/50 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 p-5 shadow-2xl">
      {/* Animated gradient bar */}
      <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 via-blue-500 to-purple-500 animate-pulse" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Team logo */}
          <div
            className="flex h-14 w-14 items-center justify-center rounded-full text-2xl shadow-lg ring-2 ring-gray-600"
            style={{ backgroundColor: team?.color + "33" }}
          >
            {team?.logo || "🏈"}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                Round {round} — Pick {pick}
              </span>
              {isUserTurn && (
                <span className="animate-pulse rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-400 ring-1 ring-emerald-500/30">
                  YOUR PICK
                </span>
              )}
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              {team?.name || "—"}{" "}
              <span className="text-gray-400 font-normal">is on the clock</span>
            </h2>
          </div>
        </div>

        {/* Progress */}
        <div className="hidden sm:flex flex-col items-end gap-1">
          <span className="text-xs text-gray-500 uppercase tracking-wide">Draft Progress</span>
          <div className="flex items-center gap-2">
            <div className="h-2 w-32 rounded-full bg-gray-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-500"
                style={{ width: `${(currentPickNumber / totalPicks) * 100}%` }}
              />
            </div>
            <span className="text-sm font-mono text-gray-400">
              {currentPickNumber}/{totalPicks}
            </span>
          </div>
        </div>
      </div>

      {/* AI thinking indicator */}
      {!isUserTurn && (
        <div className="mt-3 flex items-center gap-2 text-sm text-amber-400/80">
          <div className="flex gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
          AI is evaluating prospects...
        </div>
      )}
    </div>
  );
}
