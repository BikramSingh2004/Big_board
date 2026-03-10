"use client";

// components/PlayerList.jsx
// Middle column — Big Board of available players, clickable on user's turn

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

export default function PlayerList({ players, isUserTurn, onSelectPlayer, userTeamNeeds }) {
  const needsSet = new Set(userTeamNeeds || []);

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-700/50 bg-gray-900/80 backdrop-blur">
      <div className="border-b border-gray-700/50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-300">
              🏆 Big Board
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">{players.length} prospects remaining</p>
          </div>
          {isUserTurn && (
            <span className="animate-pulse rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400 ring-1 ring-emerald-500/30">
              Select a player
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
        {players.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-gray-600">
            All players drafted
          </div>
        ) : (
          <div className="space-y-1">
            {players.map((player) => {
              const isNeed = needsSet.has(player.position);
              return (
                <button
                  key={player.id}
                  disabled={!isUserTurn}
                  onClick={() => isUserTurn && onSelectPlayer(player)}
                  className={`group flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-all ${
                    isUserTurn
                      ? "cursor-pointer hover:bg-emerald-500/10 hover:ring-1 hover:ring-emerald-500/20 active:scale-[0.99]"
                      : "cursor-default opacity-70"
                  } ${isNeed && isUserTurn ? "bg-emerald-500/5 ring-1 ring-emerald-500/10" : "bg-gray-800/40"}`}
                >
                  {/* Rank badge */}
                  <div
                    className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                      player.rank <= 5
                        ? "bg-amber-500/20 text-amber-400"
                        : player.rank <= 15
                        ? "bg-gray-600/30 text-gray-300"
                        : "bg-gray-700/30 text-gray-500"
                    }`}
                  >
                    {player.rank}
                  </div>

                  {/* Player info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white truncate group-hover:text-emerald-300 transition-colors">
                        {player.name}
                      </span>
                      {isNeed && isUserTurn && (
                        <span className="text-[10px] font-bold text-emerald-500">NEED</span>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">{player.school}</span>
                  </div>

                  {/* Position */}
                  <span
                    className={`flex-shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${
                      positionColors[player.position] || "bg-gray-500/20 text-gray-400"
                    }`}
                  >
                    {player.position}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
