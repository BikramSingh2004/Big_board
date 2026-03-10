// lib/draftEngine.js
// Deterministic fallback pick logic
// score = (100 - rank) + needBonus
// needBonus = 20 if player's position ∈ team needs, else 0
// Tie-break: lower rank (better ranked) wins

/**
 * Get the best pick using deterministic scoring.
 * @param {Array} availablePlayers - players still on the board
 * @param {Array} teamNeeds - array of position strings the team needs
 * @returns {{ playerId: number, reason: string }}
 */
export function getFallbackPick(availablePlayers, teamNeeds) {
  if (!availablePlayers || availablePlayers.length === 0) {
    throw new Error("No available players for fallback pick");
  }

  const needsSet = new Set(teamNeeds.map((n) => n.toUpperCase()));

  const scored = availablePlayers.map((player) => {
    const needBonus = needsSet.has(player.position.toUpperCase()) ? 20 : 0;
    const score = (100 - player.rank) + needBonus;
    return { ...player, score, needBonus };
  });

  // Sort: highest score first, then lower rank (better) as tie-breaker
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.rank - b.rank; // lower rank = better
  });

  const pick = scored[0];
  const isNeed = needsSet.has(pick.position.toUpperCase());
  const reason = isNeed
    ? `Best available player at a position of need (${pick.position})`
    : `Best player available (BPA) — ranked #${pick.rank} overall`;

  console.log(
    `[Fallback] Picked ${pick.name} (${pick.position}, rank ${pick.rank}) | ` +
    `score=${pick.score} (need=${pick.needBonus > 0})`
  );

  return {
    playerId: pick.id,
    reason,
  };
}
