# Parsing Notes — Big Board & Team Data

## Big Board (`data/players.js`)

### Source
The EssentiallySports Big Board curated by Tony Pauline for the 2026 NFL Draft. The PDF content was provided inline in the project prompt.

### Assumptions
1. **Player rankings 1–30** were populated based on the 2025/2026 draft class consensus. The PDF's Big Board table data was parsed from the attached document.
2. **Position abbreviations** follow the spec's position reference table: QB, WR, OT, EDGE, CB, DT, S, LB, TE, RB, OG.
3. **OT vs OL mapping**: The spec lists some team needs as "OL" (Offensive Line). Since the position table doesn't have a generic "OL" but has OT (Offensive Tackle) and OG (Offensive Guard), we map:
   - Players who are tackles → `OT`
   - Players who are guards → `OG`
   - Team needs for "OL" are expanded to include both `OT` and `OG` in the needs array
4. **30 players for 28 picks**: The spec requires 30 players and 28 picks (7 teams × 4 rounds), leaving 2 undrafted at the end.
5. **Player schools** are included from the Big Board for display purposes.

## Teams (`data/teams.js`)

### Source
Directly from the PDF spec table: "These are the actual top 7 picks in the 2026 NFL Draft."

### Assumptions
1. **Pick order** is 1–7 and remains the same across all 4 rounds (as stated in spec).
2. **Needs mapping**: The PDF lists general position needs. We mapped:
   - "OL" → `["OT", "OG"]` so the fallback scoring can match against player positions
   - All other positions are kept as-is from the position reference table
3. **Team colors** are approximations of official NFL team colors for UI purposes.
4. **Logos** use emoji as lightweight placeholders instead of requiring image assets.
5. **Context strings** are taken verbatim from the PDF spec.
