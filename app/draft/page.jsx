"use client";

// app/draft/page.jsx — Main Draft UI
// 3-column layout with full draft state management via useReducer
// Orchestrates AI picks with a robust sequential loop, handles user picks, end-of-draft summary

import { useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { players as allPlayers } from "@/data/players";
import { teams } from "@/data/teams";
import CurrentPick from "@/components/CurrentPick";
import DraftBoard from "@/components/DraftBoard";
import PlayerList from "@/components/PlayerList";
import TeamPanel from "@/components/TeamPanel";

const TOTAL_ROUNDS = 4;
const TOTAL_TEAMS = 7;
const TOTAL_PICKS = TOTAL_ROUNDS * TOTAL_TEAMS; // 28
const SORTED_PLAYERS = [...allPlayers].sort((a, b) => a.rank - b.rank);

// ─── Helper: compute state values ─────────────────────────
function getPickInfo(pickIndex) {
  return {
    round: Math.floor(pickIndex / TOTAL_TEAMS) + 1,
    pickInRound: (pickIndex % TOTAL_TEAMS) + 1,
    team: teams[pickIndex % TOTAL_TEAMS],
    overallPick: pickIndex + 1,
  };
}

// ─── Draft Content (needs Suspense for useSearchParams) ─────
function DraftContent() {
  const searchParams = useSearchParams();
  const userTeamId = parseInt(searchParams.get("team")) || 1;
  const userTeam = teams.find((t) => t.id === userTeamId);

  // ─── State (using useState for simplicity and ref for loop) ─
  const [picks, setPicks] = useState([]);
  const [availablePlayers, setAvailablePlayers] = useState(SORTED_PLAYERS);
  const [currentPickIndex, setCurrentPickIndex] = useState(0);
  const [isAiPicking, setIsAiPicking] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [draftComplete, setDraftComplete] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  // Refs to access latest state inside async loops without stale closures
  const stateRef = useRef({
    picks: [],
    availablePlayers: SORTED_PLAYERS,
    currentPickIndex: 0,
    draftComplete: false,
  });
  const mountedRef = useRef(true);
  const aiLoopRunning = useRef(false);

  // Keep ref in sync with state
  useEffect(() => {
    stateRef.current = { picks, availablePlayers, currentPickIndex, draftComplete };
  }, [picks, availablePlayers, currentPickIndex, draftComplete]);

  // Cleanup on unmount
  useEffect(() => () => { mountedRef.current = false; }, []);

  // Current pick info (for display)
  const { round: currentRound, pickInRound: currentPickInRound, team: currentTeam } =
    currentPickIndex < TOTAL_PICKS ? getPickInfo(currentPickIndex) : getPickInfo(TOTAL_PICKS - 1);
  const isUserTurn = !draftComplete && currentTeam?.id === userTeamId;

  // ─── Toast Helpers ──────────────────────────────────────
  const addToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [{ id, message, type }, ...prev].slice(0, 5));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  // ─── Make a Pick (shared by AI and user) ────────────────
  const makePick = useCallback((playerId, reason) => {
    const s = stateRef.current;
    const player = s.availablePlayers.find((p) => p.id === playerId);
    if (!player || s.draftComplete) return null;

    const info = getPickInfo(s.currentPickIndex);
    const newPick = {
      overallPick: info.overallPick,
      round: info.round,
      pickInRound: info.pickInRound,
      teamId: info.team.id,
      playerId: player.id,
      playerName: player.name,
      playerPosition: player.position,
      playerSchool: player.school,
      playerRank: player.rank,
      reason: reason || "",
    };

    const newAvailable = s.availablePlayers.filter((p) => p.id !== playerId);
    const nextIndex = s.currentPickIndex + 1;
    const complete = nextIndex >= TOTAL_PICKS;

    // Update state
    setPicks((prev) => [...prev, newPick]);
    setAvailablePlayers(newAvailable);
    setCurrentPickIndex(nextIndex);
    if (complete) {
      setDraftComplete(true);
      setShowSummary(true);
    }

    // Update ref immediately so the AI loop can read latest values
    stateRef.current = {
      picks: [...s.picks, newPick],
      availablePlayers: newAvailable,
      currentPickIndex: nextIndex,
      draftComplete: complete,
    };

    return { newPick, player, team: info.team, complete };
  }, []);

  // ─── AI Pick Loop ──────────────────────────────────────
  const runAiLoop = useCallback(async () => {
    if (aiLoopRunning.current) return;
    aiLoopRunning.current = true;
    setIsAiPicking(true);

    while (mountedRef.current) {
      const s = stateRef.current;
      if (s.draftComplete || s.currentPickIndex >= TOTAL_PICKS) break;

      const team = teams[s.currentPickIndex % TOTAL_TEAMS];
      if (team.id === userTeamId) break; // User's turn — stop AI loop

      // Simulate thinking delay (1–2s)
      await new Promise((r) => setTimeout(r, 1200 + Math.random() * 800));
      if (!mountedRef.current) break;

      // Prepare payload
      const teamPicks = s.picks.filter((p) => p.teamId === team.id);
      const draftedPositions = teamPicks.map((p) => p.playerPosition);
      const remainingNeeds = team.needs.filter((n) => !draftedPositions.includes(n));
      const needsToSend = remainingNeeds.length > 0 ? remainingNeeds : team.needs;
      const topPlayers = [...s.availablePlayers]
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 10)
        .map((p) => ({ id: p.id, name: p.name, position: p.position, rank: p.rank, school: p.school }));

      const round = Math.floor(s.currentPickIndex / TOTAL_TEAMS) + 1;
      const pickNumber = (s.currentPickIndex % TOTAL_TEAMS) + 1;

      let pickResult = null;

      try {
        const response = await fetch("/api/ai-pick", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamId: team.id,
            needs: needsToSend,
            round,
            pickNumber,
            topPlayers,
          }),
        });

        if (!mountedRef.current) break;
        const data = await response.json();

        if (data.playerId) {
          const valid = s.availablePlayers.some((p) => p.id === data.playerId);
          if (valid) {
            pickResult = makePick(data.playerId, data.reason || "AI selection");
          }
        }
      } catch (err) {
        console.error("AI pick API error:", err);
      }

      // Fallback: pick BPA if API failed or returned invalid
      if (!pickResult && s.availablePlayers.length > 0) {
        const bpa = s.availablePlayers[0]; // already sorted by rank
        pickResult = makePick(bpa.id, "Best player available (fallback)");
      }

      if (pickResult) {
        addToast(
          `${pickResult.team.shortName} select ${pickResult.player.name} (${pickResult.player.position})`,
          "ai"
        );
      }

      // Small gap between AI picks for UI breathing room
      await new Promise((r) => setTimeout(r, 200));
    }

    if (mountedRef.current) {
      setIsAiPicking(false);
    }
    aiLoopRunning.current = false;
  }, [userTeamId, makePick, addToast]);

  // ─── Auto-trigger AI loop when it's not user's turn ─────
  useEffect(() => {
    if (draftComplete) return;
    const team = teams[currentPickIndex % TOTAL_TEAMS];
    if (team.id !== userTeamId && !aiLoopRunning.current) {
      runAiLoop();
    }
  }, [currentPickIndex, userTeamId, draftComplete, runAiLoop]);

  // ─── User Pick Handler ──────────────────────────────────
  function handleUserPick(player) {
    if (!isUserTurn || isAiPicking) return;
    const result = makePick(player.id, "User selection");
    if (result) {
      addToast(`You selected ${player.name} (${player.position})!`, "user");
      // After user picks, check if next pick is AI and start loop
      const nextTeam = teams[(currentPickIndex + 1) % TOTAL_TEAMS];
      if (nextTeam && nextTeam.id !== userTeamId && !result.complete) {
        // Small delay then start AI loop
        setTimeout(() => {
          if (mountedRef.current && !aiLoopRunning.current) {
            runAiLoop();
          }
        }, 500);
      }
    }
  }

  // ─── Render ──────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex flex-col">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-blue-500/5 blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col h-screen p-3 gap-3">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-1">
          <a href="/" className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
            ← Change Team
          </a>
          <span className="text-xs text-gray-600">
            Drafting as: <span className="font-semibold text-emerald-400">{userTeam?.name}</span>
          </span>
        </div>

        {/* Current pick header */}
        <CurrentPick
          round={currentRound}
          pick={currentPickInRound}
          team={currentTeam}
          isUserTurn={isUserTurn}
          totalPicks={TOTAL_PICKS}
          currentPickNumber={currentPickIndex}
        />

        {/* 3-column layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[280px_1fr_300px] gap-3 min-h-0">
          {/* Left: Draft Board */}
          <div className="hidden lg:flex">
            <DraftBoard picks={picks} teams={teams} />
          </div>

          {/* Middle: Big Board */}
          <PlayerList
            players={availablePlayers}
            isUserTurn={isUserTurn}
            onSelectPlayer={handleUserPick}
            userTeamNeeds={userTeam?.needs || []}
          />

          {/* Right: Team Panel */}
          <div className="hidden lg:flex">
            <TeamPanel teams={teams} picks={picks} userTeamId={userTeamId} />
          </div>
        </div>

        {/* Mobile: Draft Board & Team Panel toggle (small screens) */}
        <div className="lg:hidden grid grid-cols-2 gap-3" style={{ maxHeight: "35vh" }}>
          <DraftBoard picks={picks} teams={teams} />
          <TeamPanel teams={teams} picks={picks} userTeamId={userTeamId} />
        </div>
      </div>

      {/* ─── Toast Container ─────────────────────────────── */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-slide-in rounded-lg px-4 py-3 text-sm font-medium shadow-xl backdrop-blur border ${
              toast.type === "user"
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                : "bg-blue-500/20 text-blue-300 border-blue-500/30"
            }`}
          >
            <div className="flex items-center gap-2">
              <span>{toast.type === "user" ? "✅" : "🤖"}</span>
              <span>{toast.message}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Draft Complete Summary Modal ────────────────── */}
      {showSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="max-w-4xl w-full max-h-[85vh] overflow-y-auto rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-2xl custom-scrollbar">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-extrabold text-white">🏆 Draft Complete!</h2>
              <p className="text-gray-400 mt-1">4 rounds · 28 picks · Here are the results</p>
            </div>

            {/* Team rosters */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
              {teams.map((team) => {
                const teamPicks = picks.filter((p) => p.teamId === team.id);
                const isUser = team.id === userTeamId;
                return (
                  <div
                    key={team.id}
                    className={`rounded-xl border p-4 ${
                      isUser
                        ? "border-emerald-500/40 bg-emerald-500/5"
                        : "border-gray-700/50 bg-gray-800/30"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">{team.logo}</span>
                      <h3 className="text-sm font-bold text-white">{team.shortName}</h3>
                      {isUser && (
                        <span className="ml-auto text-[10px] font-bold text-emerald-400">YOU</span>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {teamPicks.map((pick) => (
                        <div key={pick.overallPick} className="flex items-center gap-2 text-xs">
                          <span className="text-gray-600 font-mono w-5">R{pick.round}</span>
                          <span className="text-white font-medium truncate flex-1">{pick.playerName}</span>
                          <span className="text-gray-500">{pick.playerPosition}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Undrafted players */}
            {availablePlayers.length > 0 && (
              <div className="rounded-xl border border-gray-700/50 bg-gray-800/30 p-4 mb-6">
                <h3 className="text-sm font-bold text-gray-300 mb-2">
                  Undrafted Prospects ({availablePlayers.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {availablePlayers.map((p) => (
                    <span
                      key={p.id}
                      className="rounded-full bg-gray-700/50 px-3 py-1 text-xs text-gray-400"
                    >
                      #{p.rank} {p.name} ({p.position})
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowSummary(false)}
                className="rounded-lg bg-gray-800 px-6 py-2.5 text-sm font-semibold text-gray-300 hover:bg-gray-700 transition-colors"
              >
                View Draft Board
              </button>
              <a
                href="/"
                className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
              >
                New Draft
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Page Wrapper with Suspense ────────────────────────────
export default function DraftPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-950 flex items-center justify-center">
          <div className="text-gray-400 animate-pulse">Loading draft...</div>
        </div>
      }
    >
      <DraftContent />
    </Suspense>
  );
}
