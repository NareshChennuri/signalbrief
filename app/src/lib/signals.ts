import type {
  Conflict,
  Consensus,
  Direction,
  SignalKey,
  SignalReading,
  SignalSummary,
  TickerSnapshot,
} from "./types";

/**
 * Transparent rules, not a black box. Every threshold lives in THRESHOLDS so a
 * reviewer can read and challenge it. See docs/signal-methodology.md.
 */
export const THRESHOLDS = {
  /** |score| below this is treated as neutral. */
  neutralBand: 0.2,
  /** |score| at/above this counts as a "strong" view for conflict detection. */
  strong: 0.5,
  /** Insider net value (USD) that saturates the score at +/-1. */
  insiderSaturationUsd: 5_000_000,
  /** Hedge fund net change (%) that saturates the score at +/-1. */
  hedgeFundSaturationPct: 10,
  /** Neutral point of TipRanks 0-1 sentiment scores. Assumed: the API docs give only the range. */
  sentimentMidpoint: 0.5,
} as const;

const CONSENSUS_SCORE: Record<Consensus, number> = {
  "Strong Buy": 1,
  "Moderate Buy": 0.5,
  Hold: 0,
  "Moderate Sell": -0.5,
  "Strong Sell": -1,
};

const clamp = (n: number, lo = -1, hi = 1) => Math.min(hi, Math.max(lo, n));

export function directionOf(score: number): Direction {
  if (score >= THRESHOLDS.neutralBand) return "bullish";
  if (score <= -THRESHOLDS.neutralBand) return "bearish";
  return "neutral";
}

function usd(n: number): string {
  const sign = n < 0 ? "-" : "+";
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(0)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

function reading(
  key: SignalKey,
  label: string,
  score: number,
  detail: string,
): SignalReading {
  const s = Number(clamp(score).toFixed(2));
  return { key, label, score: s, direction: directionOf(s), detail };
}

/** TipRanks 0-1 sentiment -> -1..+1. */
const fromSentiment = (v: number) =>
  (v - THRESHOLDS.sentimentMidpoint) / THRESHOLDS.sentimentMidpoint;

/** Convert one snapshot into per-signal readings. Missing data => no reading. */
export function readSignals(s: TickerSnapshot): SignalReading[] {
  const out: SignalReading[] = [];

  if (s.analyst.consensus) {
    const upside =
      s.analyst.upsidePct !== null
        ? `, ${s.analyst.upsidePct >= 0 ? "+" : ""}${s.analyst.upsidePct.toFixed(1)}% to avg target`
        : "";
    out.push(
      reading(
        "analysts",
        "Analysts",
        CONSENSUS_SCORE[s.analyst.consensus],
        `${s.analyst.consensus}${upside}`,
      ),
    );
  }

  if (s.smartScore !== null) {
    // 1..10 -> -1..+1 (5.5 is the midpoint)
    out.push(
      reading(
        "smartScore",
        "Smart Score",
        (s.smartScore - 5.5) / 4.5,
        `${s.smartScore}/10`,
      ),
    );
  }

  if (s.insiderNetValue90d !== null) {
    out.push(
      reading(
        "insiders",
        "Insiders (90d)",
        s.insiderNetValue90d / THRESHOLDS.insiderSaturationUsd,
        `net ${usd(s.insiderNetValue90d)}`,
      ),
    );
  } else if (s.insiderScore != null) {
    out.push(
      reading(
        "insiders",
        "Insiders",
        fromSentiment(s.insiderScore),
        `TipRanks score ${s.insiderScore}`,
      ),
    );
  }

  if (s.hedgeFundNetChangePct !== null) {
    out.push(
      reading(
        "hedgeFunds",
        "Hedge funds",
        s.hedgeFundNetChangePct / THRESHOLDS.hedgeFundSaturationPct,
        `${s.hedgeFundNetChangePct >= 0 ? "+" : ""}${s.hedgeFundNetChangePct.toFixed(1)}% shares QoQ`,
      ),
    );
  } else if (s.hedgeFundScore != null) {
    out.push(
      reading(
        "hedgeFunds",
        "Hedge funds",
        fromSentiment(s.hedgeFundScore),
        `TipRanks score ${s.hedgeFundScore}`,
      ),
    );
  }

  if (s.bloggerBullishPct !== null) {
    out.push(
      reading(
        "bloggers",
        "Bloggers",
        (s.bloggerBullishPct - 50) / 50,
        `${s.bloggerBullishPct}% bullish`,
      ),
    );
  }

  if (s.technical) {
    const score = s.technical === "Buy" ? 0.6 : s.technical === "Sell" ? -0.6 : 0;
    out.push(reading("technicals", "Technicals", score, s.technical));
  }

  return out;
}

/** Short noun used in sentences, e.g. "insiders" rather than "Insiders (90d)". */
const NOUN: Record<SignalKey, string> = {
  analysts: "analysts",
  smartScore: "the Smart Score",
  insiders: "insiders",
  hedgeFunds: "hedge funds",
  bloggers: "bloggers",
  technicals: "technicals",
};

/**
 * One conflict per strongly bearish signal, listing every strongly bullish
 * signal that disagrees with it (and vice versa when bulls are the minority
 * view is not distinguished: the pairing is symmetric in meaning).
 */
export function findConflicts(readings: SignalReading[]): Conflict[] {
  const strongBulls = readings.filter((r) => r.score >= THRESHOLDS.strong);
  const strongBears = readings.filter((r) => r.score <= -THRESHOLDS.strong);
  if (strongBulls.length === 0) return [];
  return strongBears.map((bear) => ({
    bullish: strongBulls.map((b) => b.key),
    bearish: bear.key,
    message: `${strongBulls
      .map((b) => `${NOUN[b.key]} (${b.detail})`)
      .join(", ")} lean bullish, but ${NOUN[bear.key]} (${bear.detail}) lean bearish.`,
  }));
}

export function summarize(s: TickerSnapshot): SignalSummary {
  const readings = readSignals(s);
  const coverage = readings.length;

  if (coverage === 0) {
    return {
      ticker: s.ticker,
      readings,
      netScore: 0,
      agreementPct: 0,
      dominant: "neutral",
      conflicts: [],
      coverage,
    };
  }

  const netScore = Number(
    (readings.reduce((sum, r) => sum + r.score, 0) / coverage).toFixed(2),
  );
  const dominant = directionOf(netScore);
  const agreeing = readings.filter((r) => r.direction === dominant).length;

  return {
    ticker: s.ticker,
    readings,
    netScore,
    agreementPct: Math.round((agreeing / coverage) * 100),
    dominant,
    conflicts: findConflicts(readings),
    coverage,
  };
}
