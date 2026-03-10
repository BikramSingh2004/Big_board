"use client";

import { useState } from "react";

// components/TeamPanel.jsx
// Right column — team needs, drafted roster, all 7 teams viewable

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

export default function TeamPanel({ teams, picks, userTeamId }) {
  const [selectedTeam, setSelectedTeam] = useState(userTeamId);

  const team = teams.find((t) => t.id === selectedTeam);
  const teamPicks = picks.filter((p) => p.teamId === selectedTeam);
  const draftedPositions = new Set(teamPicks.map((p) => p.playerPosition));

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-700/50 bg-gray-900/80 backdrop-blur">
      {/* Header */}
      <div className="border-b border-gray-700/50 px-4 py-3">
        <h3 className="text-sm font-bold uppercase tracking-widest text-gray-300">
          🏟️ Team Panel
        </h3>
      </div>

      {/* Team selector tabs */}
      <div className="border-b border-gray-700/50 px-2 py-2">
        <div className="flex flex-wrap gap-1">
          {teams.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTeam(t.id)}
              className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-all ${
                selectedTeam === t.id
                  ? "bg-white/10 text-white ring-1 ring-white/20"
                  : "text-gray-500 hover:text-gray-300 hover:bg-gray-800"
              } ${t.id === userTeamId ? "underline decoration-emerald-500 underline-offset-2" : ""}`}
            >
              {t.logo} {t.abbr}
            </button>
          ))}
        </div>
      </div>

      {/* Team details */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {team && (
          <div className="space-y-4">
            {/* Team name */}
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-lg"
                style={{ backgroundColor: team.color + "33" }}
              >
                {team.logo}
              </div>
              <div>
                <h4 className="text-base font-bold text-white">{team.name}</h4>
                <span className="text-xs text-gray-500">Pick #{team.pickOrder} each round</span>
              </div>
              {selectedTeam === userTeamId && (
                <span className="ml-auto rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 ring-1 ring-emerald-500/30">
                  YOUR TEAM
                </span>
              )}
            </div>

            {/* Context */}
            <p className="rounded-lg bg-gray-800/50 p-3 text-xs leading-relaxed text-gray-400 italic">
              &quot;{team.context}&quot;
            </p>

            {/* Needs */}
            <div>
              <h5 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                Positional Needs
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {team.needs.map((pos) => (
                  <span
                    key={pos}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${
                      draftedPositions.has(pos)
                        ? "bg-gray-700/30 text-gray-600 ring-gray-700 line-through"
                        : positionColors[pos] || "bg-gray-500/20 text-gray-400 ring-gray-600"
                    }`}
                  >
                    {pos} {draftedPositions.has(pos) && "✓"}
                  </span>
                ))}
              </div>
            </div>

            {/* Drafted players */}
            <div>
              <h5 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                Draft Picks ({teamPicks.length}/4)
              </h5>
              {teamPicks.length === 0 ? (
                <p className="text-xs text-gray-600">No picks yet</p>
              ) : (
                <div className="space-y-1.5">
                  {teamPicks.map((pick) => (
                    <div
                      key={pick.overallPick}
                      className="flex items-center gap-2 rounded-lg bg-gray-800/50 px-3 py-2"
                    >
                      <span className="text-xs text-gray-600 font-mono">R{pick.round}</span>
                      <span className="text-sm font-semibold text-white">{pick.playerName}</span>
                      <span
                        className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${
                          positionColors[pick.playerPosition] || "bg-gray-500/20 text-gray-400"
                        }`}
                      >
                        {pick.playerPosition}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
