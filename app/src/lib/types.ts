/**
 * Normalized domain model. Everything downstream of the TipRanks adapter
 * (signals, diff, UI) depends ONLY on these types, never on raw MCP payloads.
 * See adrs/002-normalized-snapshot-model.md.
 */

export type Consensus =
  | "Strong Buy"
  | "Moderate Buy"
  | "Hold"
  | "Moderate Sell"
  | "Strong Sell";

export type TechnicalReading = "Buy" | "Neutral" | "Sell";

export interface TickerSnapshot {
  ticker: string;
  name: string;
  /** ISO date (YYYY-MM-DD) the snapshot was taken. */
  asOf: string;
  price: number | null;
  analyst: {
    consensus: Consensus | null;
    avgPriceTarget: number | null;
    /** Percent upside to the average price target, e.g. 12.5 */
    upsidePct: number | null;
  };
  /** TipRanks Smart Score, 1-10. */
  smartScore: number | null;
  /** Net insider buying (+) / selling (-) over the last 90 days, in USD. */
  insiderNetValue90d: number | null;
  /** TipRanks insider sentiment, 0-1. Used when the USD figure is unknown. */
  insiderScore?: number | null;
  /** Net change in hedge-fund share count last quarter, percent. */
  hedgeFundNetChangePct: number | null;
  /** TipRanks hedge-fund sentiment, 0-1. Used when the share change is unknown. */
  hedgeFundScore?: number | null;
  /** Share of financial bloggers that are bullish, 0-100. */
  bloggerBullishPct: number | null;
  technical: TechnicalReading | null;
  /** ISO date of next earnings, if known. */
  nextEarnings: string | null;
  /** Risk warnings attached to the ticker. */
  warnings: string[];
}

export type Direction = "bullish" | "bearish" | "neutral";

export type SignalKey =
  | "analysts"
  | "smartScore"
  | "insiders"
  | "hedgeFunds"
  | "bloggers"
  | "technicals";

export interface SignalReading {
  key: SignalKey;
  label: string;
  /** -1 (very bearish) to +1 (very bullish). */
  score: number;
  direction: Direction;
  detail: string;
}

export interface Conflict {
  /** All strongly bullish signals that disagree with `bearish`. */
  bullish: SignalKey[];
  bearish: SignalKey;
  message: string;
}

export interface SignalSummary {
  ticker: string;
  readings: SignalReading[];
  /** Mean of known signal scores, -1..+1. */
  netScore: number;
  /** Percent of known signals pointing the same way as the dominant direction. */
  agreementPct: number;
  dominant: Direction;
  conflicts: Conflict[];
  /** How many signals had data. */
  coverage: number;
}

export type ChangeKind =
  | "consensus"
  | "smartScore"
  | "upside"
  | "warning"
  | "earnings"
  | "direction";

export interface Change {
  ticker: string;
  kind: ChangeKind;
  /** Higher = more important; used for sorting the feed. */
  severity: 1 | 2 | 3;
  message: string;
}
