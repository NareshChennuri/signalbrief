import type { Consensus, TechnicalReading, TickerSnapshot } from "../types";

/**
 * Raw TipRanks payload -> TickerSnapshot.
 *
 * Mapped from real probed responses of get_assets_data, get_technical_analysis
 * and get_assets_warnings. Bloggers are left out of live mode on purpose: that
 * tool takes one ticker per call (adrs/001). Missing data becomes null, never
 * a guess.
 */

type Json = Record<string, unknown>;

const isObj = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);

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

/** The API sends "StrongBuy", and plain "Buy"/"Sell" for the moderate ratings. */
const CONSENSUS_ALIAS: Record<string, Consensus> = {
  buy: "Moderate Buy",
  sell: "Moderate Sell",
};

export function toConsensus(v: unknown): Consensus | null {
  if (typeof v !== "string") return null;
  const key = v.replace(/\s+/g, "").toLowerCase();
  return (
    CONSENSUS.find((c) => c.replace(" ", "").toLowerCase() === key) ??
    CONSENSUS_ALIAS[key] ??
    null
  );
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

const round2 = (n: number | null) => (n === null ? null : Number(n.toFixed(2)));

/** Overall reading for one ticker from a batched get_technical_analysis payload. */
export function technicalFor(raw: unknown, ticker: string): TechnicalReading | null {
  const entry = findTickerEntry(raw, ticker);
  const scores = isObj(entry) ? entry.scores : undefined;
  const summary = isObj(scores) ? scores.summaryScore : undefined;
  return isObj(summary) ? toTechnical(summary.scoreScale) : null;
}

function warningText(w: Json): string {
  const date = typeof w.date === "string" ? w.date.slice(0, 10) : "unknown date";
  const f = isObj(w.fieldsDict) ? w.fieldsDict : {};
  if (typeof f.rating === "string" && typeof f.expertName === "string") {
    const rating = f.rating.charAt(0).toUpperCase() + f.rating.slice(1);
    const firm = typeof f.expertFirm === "string" ? ` (${f.expertFirm})` : "";
    return `${rating} rating from ${f.expertName}${firm}, ${date}`;
  }
  // Only expert-rating warnings have been probed; show others without guessing.
  return `TipRanks warning type ${String(w.warningTypeID ?? "unknown")}, ${date}`;
}

/**
 * Warnings for one ticker from a batched get_assets_warnings payload. Throws on
 * an unreadable payload, so a bad response is never shown as "no warnings".
 */
export function warningsFor(raw: unknown, ticker: string): string[] {
  if (!isObj(raw)) throw new Error("get_assets_warnings returned an unexpected payload");
  const list = Array.isArray(raw.assetWarnings) ? raw.assetWarnings : [];
  return list
    .filter(isObj)
    .filter((w) => String(w.ticker).toUpperCase() === ticker.toUpperCase())
    .map(warningText);
}

/** Map a get_assets_data payload entry; technicals and warnings are merged in by the service. */
export function normalizeAssetData(
  ticker: string,
  raw: unknown,
  asOf: string,
): TickerSnapshot {
  const r: Json = isObj(raw) ? raw : {};
  const upside = num(r.priceTargetUpside);
  return {
    ticker,
    name: typeof r.companyName === "string" ? r.companyName : ticker,
    asOf,
    price: num(r.price),
    analyst: {
      consensus: toConsensus(r.analystConsensus),
      avgPriceTarget: num(r.priceTarget),
      // The API sends a fraction (0.05 = +5%); snapshots store percent.
      upsidePct: upside === null ? null : round2(upside * 100),
    },
    smartScore: num(r.smartScore),
    insiderNetValue90d: null,
    insiderScore: round2(num(r.insiderScore)),
    hedgeFundNetChangePct: null,
    hedgeFundScore: round2(num(r.hedgeFundsScore)),
    bloggerBullishPct: null,
    technical: null,
    nextEarnings:
      typeof r.nextEarningsDate === "string" ? r.nextEarningsDate.slice(0, 10) : null,
    warnings: [],
  };
}
