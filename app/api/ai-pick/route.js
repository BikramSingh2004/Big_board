// app/api/ai-pick/route.js
// POST /api/ai-pick — server-only AI pick endpoint
// Never exposes API keys to frontend

import { getAIPick } from "@/lib/ai";
import { getFallbackPick } from "@/lib/draftEngine";
import { teams } from "@/data/teams";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    const { teamId, needs, round, pickNumber, topPlayers } = body;

    // Validate input
    if (!teamId || !needs || !round || !pickNumber || !topPlayers?.length) {
      return NextResponse.json(
        { error: "Missing required fields: teamId, needs, round, pickNumber, topPlayers" },
        { status: 400 }
      );
    }

    const team = teams.find((t) => t.id === teamId);
    const teamName = team?.name || `Team ${teamId}`;

    // Limit to top 10 available players by rank for token efficiency
    const sortedPlayers = [...topPlayers].sort((a, b) => a.rank - b.rank).slice(0, 10);

    console.log(
      `\n[API] Round ${round}, Pick ${pickNumber} — ${teamName} is on the clock ` +
      `(${sortedPlayers.length} players available)`
    );

    // Try AI pick first
    let result = await getAIPick({
      teamId,
      teamName,
      needs,
      round,
      pickNumber,
      topPlayers: sortedPlayers,
    });

    let usedFallback = false;

    // Validate AI result — player must be in the available list
    if (result) {
      const isValid = sortedPlayers.some((p) => p.id === result.playerId);
      if (!isValid) {
        console.error(`[API] AI returned invalid player ID ${result.playerId}, falling back`);
        result = null;
      }
    }

    // Fallback if AI failed
    if (!result) {
      usedFallback = true;
      console.log("[API] Using deterministic fallback");
      result = getFallbackPick(sortedPlayers, needs);
    }

    console.log(
      `[API] Result: ${usedFallback ? "FALLBACK" : "AI"} → ` +
      `playerId=${result.playerId}, reason="${result.reason}"`
    );

    return NextResponse.json({
      playerId: result.playerId,
      reason: result.reason,
      usedFallback,
    });
  } catch (error) {
    console.error("[API] Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
