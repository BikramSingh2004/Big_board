// lib/ai.js
// Gemini LLM wrapper with prompt builder & retry/exponential backoff
// Server-only — never imported on client side

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
const MAX_RETRIES = 2;
const BASE_DELAY_MS = 1000;

/**
 * Build a concise prompt for the AI pick.
 */
function buildPrompt({ teamName, needs, round, pickNumber, topPlayers }) {
  const playerList = topPlayers
    .map((p) => `  {id:${p.id}, name:"${p.name}", pos:"${p.position}", rank:${p.rank}}`)
    .join("\n");

  return `You are an NFL Draft GM. Pick the best player for this team.

Team: ${teamName}
Needs: ${needs.join(", ")}
Round: ${round}, Pick: ${pickNumber}

Available players (ranked, best first):
${playerList}

Rules:
- Balance talent (lower rank = better) with team needs.
- In early rounds, prioritize top talent. In later rounds, lean toward filling needs.
- Respond with ONLY valid JSON, no markdown, no explanation outside JSON.

Response format (strict JSON, nothing else):
{"playerId": <number>, "reason": "<one sentence>"}`;
}

/**
 * Call Gemini API with retry + exponential backoff.
 * Returns { playerId, reason } or null on failure.
 */
export async function getAIPick({ teamId, teamName, needs, round, pickNumber, topPlayers }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "gemini-dummy-api-key-replace-me") {
    console.log("[AI] No valid GEMINI_API_KEY configured, using fallback.");
    return null;
  }

  const prompt = buildPrompt({ teamName, needs, round, pickNumber, topPlayers });
  const availableIds = new Set(topPlayers.map((p) => p.id));

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1);
        console.log(`[AI] Retry ${attempt}/${MAX_RETRIES} after ${delay}ms`);
        await new Promise((r) => setTimeout(r, delay));
      }

      const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 100,
          },
        }),
        signal: AbortSignal.timeout(10000), // 10s timeout
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error(`[AI] HTTP ${response.status}: ${errText}`);
        continue;
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      console.log(`[AI] Raw response: ${text}`);

      if (!text) continue;

      // Extract JSON from response (handle possible markdown wrapping)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error("[AI] No JSON object found in response");
        continue;
      }

      const parsed = JSON.parse(jsonMatch[0]);

      if (!parsed.playerId || !availableIds.has(parsed.playerId)) {
        console.error(`[AI] Invalid playerId ${parsed.playerId}, not in available set`);
        continue;
      }

      return {
        playerId: parsed.playerId,
        reason: parsed.reason || "AI selection",
      };
    } catch (err) {
      console.error(`[AI] Attempt ${attempt} error:`, err.message);
    }
  }

  console.log("[AI] All attempts failed, returning null for fallback.");
  return null;
}
