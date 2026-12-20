import { Redis } from "@upstash/redis";

// Works with the Upstash integration names (UPSTASH_*) and the Vercel KV names (KV_*)
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});

export const KEY = "sentra:players";

export const GAMEMODES = ["axe", "crystal", "sword", "mace", "nethpot", "smp", "uhc", "diapot"];
export const REGIONS = ["NA", "EU", "AS", "SA", "AU", "AF", "ME"];

// Points per tier (MCTiers-style scale)
export const TIER_POINTS = {
  HT1: 60, LT1: 44,
  HT2: 28, LT2: 16,
  HT3: 10, LT3: 6,
  HT4: 4, LT4: 3,
  HT5: 2, LT5: 1,
};

// Higher number = better. Used to rank inside one gamemode.
export const TIER_ORDER = Object.keys(TIER_POINTS).reduce((acc, t, i, arr) => {
  acc[t] = arr.length - i;
  return acc;
}, {});

export const TITLES = [
  [400, "Combat Master"],
  [250, "Combat Ace"],
  [100, "Combat Specialist"],
  [50, "Combat Cadet"],
  [10, "Combat Novice"],
  [0, "Rookie"],
];

export function titleFor(points) {
  return TITLES.find(([min]) => points >= min)[1];
}

export function pointsFor(tiers = {}) {
  return Object.values(tiers).reduce((sum, t) => sum + (TIER_POINTS[t] || 0), 0);
}

// "ht3", "High Tier 3", "HT-3" -> "HT3". Returns "" for none, null for invalid.
export function normalizeTier(input) {
  if (input === undefined || input === null) return null;
  const s = String(input).trim().toUpperCase().replace(/[\s_-]+/g, "");
  if (["", "NONE", "NA", "N/A", "UNRANKED", "REMOVE", "0"].includes(s)) return "";
  const m = s.match(/^(HIGHTIER|HT|LOWTIER|LT)(\d)$/);
  if (!m) return null;
  const prefix = m[1].startsWith("H") ? "HT" : "LT";
  const tier = prefix + m[2];
  return TIER_POINTS[tier] ? tier : null;
}

export function normalizeMode(input) {
  const s = String(input || "").trim().toLowerCase().replace(/[\s_-]+/g, "");
  const aliases = { crystalpvp: "crystal", cpvp: "crystal", netherite: "nethpot", nethop: "nethpot", netheritepot: "nethpot", diamondpot: "diapot", diamondpotion: "diapot", dpot: "diapot" };
  const mode = aliases[s] || s;
  return GAMEMODES.includes(mode) ? mode : null;
}

export function readSecret(req) {
  const auth = req.headers["authorization"] || "";
  return (
    (auth.startsWith("Bearer ") ? auth.slice(7) : auth) ||
    req.headers["x-api-key"] ||
    req.headers["x-tier-secret"] ||
    (req.body && (req.body.secret || req.body.apiKey)) ||
    ""
  );
}
