import type { Consensus, TechnicalReading, TickerSnapshot } from "../types";

/**
 * Raw TipRanks payload -> TickerSnapshot.
 *
 * STATUS: the exact response shapes of the TipRanks tools are NOT yet
 * confirmed. This adapter parses defensively and returns null for anything it
 * cannot find. The first real task with a live key is `npm run probe`, which
 * saves raw responses to data/raw/, after which these mappers are tightened
 * against real payloads and covered by contract tests.
 */

type Json = Record<string, unknown>;

const isObj = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Find the first value for any of the candidate keys, searching nested objects. */
export function pick(obj: unknown, keys: string[], depth = 4): unknown {
  if (!isObj(obj) || depth < 0) return undefined;
  for (const k of keys) if (k in obj && obj[k] != null) return obj[k];
  for (const v of Object.values(obj)) {
    const hit = Array.isArray(v)
      ? v.map((x) => pick(x, keys, depth - 1)).find((x) => x !== undefined)
      : pick(v, keys, depth - 1);
    if (hit !== undefined) return hit;
  }
  return undefined;
}

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v.replace(/[$,%\s]/g, "")) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

const CONSENSUS: Consensus[] = [
  "Strong Buy",
  "Moderate Buy",
  "Hold",
  "Moderate Sell",
  "Strong Sell",
];

export function toConsensus(v: unknown): Consensus | null {
  if (typeof v !== "string") return null;
  const hit = CONSENSUS.find((c) => c.toLowerCase() === v.trim().toLowerCase());
  return hit ?? null;
}

export function toTechnical(v: unknown): TechnicalReading | null {
  if (typeof v !== "string") return null;
  const s = v.toLowerCase();
  if (s.includes("buy")) return "Buy";
  if (s.includes("sell")) return "Sell";
  if (s.includes("neutral") || s.includes("hold")) return "Neutral";
  return null;
}

/**
 * Locate the entry for one ticker inside a (possibly batched) payload: either
 * an object keyed by ticker, or an object/array item whose ticker/symbol field
 * matches. Returns undefined when absent so callers never mix tickers up.
 */
export function findTickerEntry(raw: unknown, ticker: string, depth = 4): unknown {
  if (depth < 0) return undefined;
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const hit = findTickerEntry(item, ticker, depth - 1);
      if (hit !== undefined) return hit;
    }
    return undefined;
  }
  if (!isObj(raw)) return undefined;
  const id = raw.ticker ?? raw.symbol;
  if (typeof id === "string" && id.toUpperCase() === ticker.toUpperCase()) return raw;
  for (const [k, v] of Object.entries(raw)) {
    if (k.toUpperCase() === ticker.toUpperCase() && v != null) return v;
  }
  for (const v of Object.values(raw)) {
    const hit = findTickerEntry(v, ticker, depth - 1);
    if (hit !== undefined) return hit;
  }
  return undefined;
}

/** Map a get_assets_data payload entry for one ticker. Other sources merge in later. */
export function normalizeAssetData(
  ticker: string,
  raw: unknown,
  asOf: string,
): TickerSnapshot {
  return {
    ticker,
    name: String(pick(raw, ["name", "companyName"]) ?? ticker),
    asOf,
    price: num(pick(raw, ["price", "lastPrice"])),
    analyst: {
      consensus: toConsensus(pick(raw, ["consensus", "analystConsensus"])),
      avgPriceTarget: num(pick(raw, ["avgPriceTarget", "averagePriceTarget", "priceTarget"])),
      upsidePct: num(pick(raw, ["upside", "upsidePct", "upsidePercent"])),
    },
    smartScore: num(pick(raw, ["smartScore", "smart_score"])),
    insiderNetValue90d: null,
    hedgeFundNetChangePct: null,
    bloggerBullishPct: null,
    technical: null,
    nextEarnings: ((): string | null => {
      const v = pick(raw, ["nextEarnings", "nextEarningsDate"]);
      return typeof v === "string" ? v.slice(0, 10) : null;
    })(),
    warnings: [],
  };
}
