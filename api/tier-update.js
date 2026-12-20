import { redis, KEY, REGIONS, normalizeTier, normalizeMode, readSecret } from "./_lib.js";

// POST /api/tier-update
// Header:  Authorization: Bearer <TIER_SECRET>   (x-api-key also works)
// Body:    { "player": "Notch", "gamemode": "sword", "tier": "HT3", "region": "EU" }
// Tier "none" removes that gamemode from the player.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST" });
  }

  const expected = process.env.TIER_SECRET;
  if (!expected) return res.status(500).json({ error: "TIER_SECRET is not set on the server" });
  if (readSecret(req) !== expected) return res.status(401).json({ error: "Wrong or missing secret" });

  const body = req.body || {};
  const name = String(body.player ?? body.username ?? body.ign ?? body.name ?? "").trim();
  const mode = normalizeMode(body.gamemode ?? body.mode ?? body.kit);
  const tier = normalizeTier(body.tier ?? body.rank ?? body.result);
  const regionRaw = String(body.region ?? "").trim().toUpperCase();

  if (!/^[A-Za-z0-9_]{2,16}$/.test(name)) return res.status(400).json({ error: "Invalid Minecraft username" });
  if (!mode) return res.status(400).json({ error: "Unknown gamemode" });
  if (tier === null) return res.status(400).json({ error: "Invalid tier. Use HT1-HT5 or LT1-LT5" });

  const id = name.toLowerCase();
  const existing = (await redis.hget(KEY, id)) || { name, tiers: {}, region: "" };
  const player = typeof existing === "string" ? JSON.parse(existing) : existing;

  player.name = name; // keep latest capitalization
  if (tier === "") delete player.tiers[mode];
  else player.tiers[mode] = tier;
  if (REGIONS.includes(regionRaw)) player.region = regionRaw;
  player.updatedAt = Date.now();

  if (Object.keys(player.tiers).length === 0) await redis.hdel(KEY, id);
  else await redis.hset(KEY, { [id]: player });

  return res.status(200).json({ ok: true, player });
}
