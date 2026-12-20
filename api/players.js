import { redis, KEY, TIER_ORDER, normalizeMode, pointsFor, titleFor } from "./_lib.js";

// GET /api/players                -> overall ranking
// GET /api/players?mode=sword     -> ranking inside one gamemode
// GET /api/players?name=Notch     -> one player
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=30");

  const all = (await redis.hgetall(KEY)) || {};
  let players = Object.values(all).map((p) => (typeof p === "string" ? JSON.parse(p) : p));
  players = players.map((p) => {
    const points = pointsFor(p.tiers);
    return { ...p, points, title: titleFor(points) };
  });

  const { name, mode: modeRaw } = req.query;

  if (name) {
    const p = players.find((x) => x.name.toLowerCase() === String(name).toLowerCase());
    return p ? res.status(200).json(p) : res.status(404).json({ error: "Player not found" });
  }

  const mode = normalizeMode(modeRaw);
  if (mode) {
    players = players
      .filter((p) => p.tiers[mode])
      .sort((a, b) => TIER_ORDER[b.tiers[mode]] - TIER_ORDER[a.tiers[mode]] || a.updatedAt - b.updatedAt);
  } else {
    players.sort((a, b) => b.points - a.points || a.updatedAt - b.updatedAt);
  }

  return res.status(200).json(players.map((p, i) => ({ ...p, rank: i + 1 })));
}
