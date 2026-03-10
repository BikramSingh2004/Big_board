"use client";

// components/DraftBoard.jsx
// Left column — draft history with newest picks at top

const positionColors = {
  QB: "bg-red-500/20 text-red-400 ring-red-500/30",
  WR: "bg-amber-500/20 text-amber-400 ring-amber-500/30",
  OT: "bg-blue-500/20 text-blue-400 ring-blue-500/30",
  OG: "bg-blue-500/20 text-blue-400 ring-blue-500/30",
  EDGE: "bg-purple-500/20 text-purple-400 ring-purple-500/30",
  CB: "bg-emerald-500/20 text-emerald-400 ring-emerald-500/30",
  DT: "bg-cyan-500/20 text-cyan-400 ring-cyan-500/30",
  S: "bg-teal-500/20 text-teal-400 ring-teal-500/30",
  LB: "bg-orange-500/20 text-orange-400 ring-orange-500/30",
  TE: "bg-pink-500/20 text-pink-400 ring-pink-500/30",
  RB: "bg-lime-500/20 text-lime-400 ring-lime-500/30",
};

export default function DraftBoard({ picks, teams }) {
  const teamMap = {};
  teams.forEach((t) => (teamMap[t.id] = t));

  // Show newest picks first
  const reversedPicks = [...picks].reverse();

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-700/50 bg-gray-900/80 backdrop-blur">
      <div className="border-b border-gray-700/50 px-4 py-3">
        <h3 className="text-sm font-bold uppercase tracking-widest text-gray-300">
          📋 Draft Board
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">{picks.length} picks made</p>
      </div>

      <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
        {reversedPicks.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-gray-600">
            No picks yet
          </div>
        ) : (
          <div className="space-y-1.5">
            {reversedPicks.map((pick, idx) => {
              const team = teamMap[pick.teamId];
              const isLatest = idx === 0;
              return (
                <div
                  key={pick.overallPick}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all ${
                    isLatest
                      ? "bg-emerald-500/10 ring-1 ring-emerald-500/20 animate-fade-in"
                      : "bg-gray-800/50 hover:bg-gray-800"
                  }`}
                >
                  {/* Pick number */}
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-700/50 text-xs font-bold text-gray-400">
                    {pick.overallPick}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">{team?.logo}</span>
                      <span className="text-sm font-semibold text-white truncate">
                        {pick.playerName}
                      </span>
                      <span
                        className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${
                          positionColors[pick.playerPosition] || "bg-gray-500/20 text-gray-400"
                        }`}
                      >
                        {pick.playerPosition}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-[11px] text-gray-500">
                        R{pick.round} · {team?.shortName}
                      </span>
                      {pick.reason && (
                        <span className="text-[10px] text-gray-600 truncate">
                          — {pick.reason}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
