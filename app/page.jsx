"use client";

// app/page.jsx — Team Selection Screen
// User picks one of the 7 teams before starting the draft

import { teams } from "@/data/teams";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function TeamSelectPage() {
  const router = useRouter();
  const [hoveredTeam, setHoveredTeam] = useState(null);

  function handleSelect(teamId) {
    router.push(`/draft?team=${teamId}`);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex flex-col items-center justify-center p-6">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-blue-500/5 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-400 ring-1 ring-emerald-500/20 mb-4">
            🏈 2026 NFL Draft Simulator
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            Select Your Team
          </h1>
          <p className="mt-3 text-gray-400 text-base max-w-lg mx-auto">
            Choose a team to control. You&apos;ll make 4 picks across 4 rounds while AI manages the other 6 teams.
          </p>
        </div>

        {/* Team cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {teams.map((team) => (
            <button
              key={team.id}
              onClick={() => handleSelect(team.id)}
              onMouseEnter={() => setHoveredTeam(team.id)}
              onMouseLeave={() => setHoveredTeam(null)}
              className="group relative overflow-hidden rounded-xl border border-gray-700/50 bg-gray-800/50 p-5 text-left transition-all duration-300 hover:scale-[1.02] hover:border-emerald-500/30 hover:bg-gray-800 hover:shadow-xl hover:shadow-emerald-500/5 active:scale-[0.98]"
            >
              {/* Color accent bar */}
              <div
                className="absolute top-0 left-0 h-1 w-full transition-opacity duration-300"
                style={{
                  background: `linear-gradient(90deg, ${team.color}, transparent)`,
                  opacity: hoveredTeam === team.id ? 1 : 0.4,
                }}
              />

              <div className="flex items-start gap-3">
                <div
                  className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl text-2xl transition-transform group-hover:scale-110"
                  style={{ backgroundColor: team.color + "22" }}
                >
                  {team.logo}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors truncate">
                    {team.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Pick #{team.pickOrder} · {team.needs.slice(0, 3).join(", ")}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-gray-500 line-clamp-2">
                {team.context}
              </p>

              {/* Needs badges */}
              <div className="mt-3 flex flex-wrap gap-1">
                {team.needs.slice(0, 3).map((pos) => (
                  <span
                    key={pos}
                    className="rounded-full bg-gray-700/50 px-2 py-0.5 text-[10px] font-semibold text-gray-400"
                  >
                    {pos}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>

        {/* Footer note */}
        <p className="mt-8 text-center text-xs text-gray-600">
          7 teams · 4 rounds · 30 prospects · 28 picks total
        </p>
      </div>
    </div>
  );
}
