import type { TickerSnapshot } from "../types";

/**
 * SAMPLE DATA. Illustrative numbers for well-known tickers so the app can be
 * demoed publicly without a TipRanks key and without redistributing TipRanks
 * data. None of this is real market data. See docs/data-and-licensing.md.
 */
export const SAMPLE_TODAY_DATE = "2026-12-02";
export const SAMPLE_PREV_DATE = "2026-12-01";

type Row = Omit<TickerSnapshot, "asOf">;

const today: Row[] = [
  {
    ticker: "NVDA", name: "NVIDIA", price: 155.4,
    analyst: { consensus: "Strong Buy", avgPriceTarget: 234, upsidePct: 50.6 },
    smartScore: 7, insiderNetValue90d: -18_400_000, hedgeFundNetChangePct: 3.2,
    bloggerBullishPct: 88, technical: "Buy", nextEarnings: "2027-02-24",
    warnings: [],
  },
  {
    ticker: "AAPL", name: "Apple", price: 272.1,
    analyst: { consensus: "Moderate Buy", avgPriceTarget: 291, upsidePct: 6.9 },
    smartScore: 6, insiderNetValue90d: -2_100_000, hedgeFundNetChangePct: -1.4,
    bloggerBullishPct: 71, technical: "Neutral", nextEarnings: "2027-01-29",
    warnings: [],
  },
  {
    ticker: "MSFT", name: "Microsoft", price: 488.2,
    analyst: { consensus: "Strong Buy", avgPriceTarget: 570, upsidePct: 16.8 },
    smartScore: 8, insiderNetValue90d: -900_000, hedgeFundNetChangePct: 2.1,
    bloggerBullishPct: 84, technical: "Buy", nextEarnings: "2027-01-27",
    warnings: [],
  },
  {
    ticker: "GOOGL", name: "Alphabet", price: 292.8,
    analyst: { consensus: "Strong Buy", avgPriceTarget: 335, upsidePct: 14.4 },
    smartScore: 9, insiderNetValue90d: -3_600_000, hedgeFundNetChangePct: 4.8,
    bloggerBullishPct: 90, technical: "Buy", nextEarnings: "2027-02-03",
    warnings: [],
  },
  {
    ticker: "AMZN", name: "Amazon", price: 231.5,
    analyst: { consensus: "Strong Buy", avgPriceTarget: 280, upsidePct: 21.0 },
    smartScore: 7, insiderNetValue90d: -1_200_000, hedgeFundNetChangePct: 0.6,
    bloggerBullishPct: 86, technical: "Neutral", nextEarnings: "2026-12-05",
    warnings: [],
  },
  {
    ticker: "META", name: "Meta Platforms", price: 612.0,
    analyst: { consensus: "Moderate Buy", avgPriceTarget: 725, upsidePct: 18.5 },
    smartScore: 5, insiderNetValue90d: -9_800_000, hedgeFundNetChangePct: -3.9,
    bloggerBullishPct: 64, technical: "Sell", nextEarnings: "2027-01-28",
    warnings: ["Elevated capital expenditure guidance"],
  },
  {
    ticker: "TSLA", name: "Tesla", price: 398.7,
    analyst: { consensus: "Hold", avgPriceTarget: 372, upsidePct: -6.7 },
    smartScore: 4, insiderNetValue90d: -6_300_000, hedgeFundNetChangePct: -5.2,
    bloggerBullishPct: 58, technical: "Neutral", nextEarnings: "2027-01-28",
    warnings: ["High valuation versus earnings"],
  },
  {
    ticker: "JPM", name: "JPMorgan Chase", price: 301.4,
    analyst: { consensus: "Moderate Buy", avgPriceTarget: 330, upsidePct: 9.5 },
    smartScore: 7, insiderNetValue90d: 400_000, hedgeFundNetChangePct: 1.1,
    bloggerBullishPct: 69, technical: "Buy", nextEarnings: "2027-01-13",
    warnings: [],
  },
  {
    ticker: "KO", name: "Coca-Cola", price: 71.2,
    analyst: { consensus: "Moderate Buy", avgPriceTarget: 77, upsidePct: 8.1 },
    smartScore: 6, insiderNetValue90d: 150_000, hedgeFundNetChangePct: 0.3,
    bloggerBullishPct: 61, technical: "Neutral", nextEarnings: "2027-02-10",
    warnings: [],
  },
  {
    ticker: "XOM", name: "Exxon Mobil", price: 112.9,
    analyst: { consensus: "Hold", avgPriceTarget: 117, upsidePct: 3.6 },
    smartScore: 5, insiderNetValue90d: 0, hedgeFundNetChangePct: -0.8,
    bloggerBullishPct: 52, technical: "Sell", nextEarnings: "2027-01-30",
    warnings: [],
  },
];

/** Yesterday differs from today for a few tickers so "what changed" has content. */
const yesterdayOverrides: Record<string, Partial<Row>> = {
  NVDA: { smartScore: 9, analyst: { consensus: "Strong Buy", avgPriceTarget: 220, upsidePct: 41.5 } },
  META: { smartScore: 6, warnings: [], technical: "Neutral" },
  TSLA: { analyst: { consensus: "Moderate Sell", avgPriceTarget: 360, upsidePct: -9.7 } },
  AAPL: { analyst: { consensus: "Strong Buy", avgPriceTarget: 291, upsidePct: 6.9 } },
  XOM: { smartScore: 5 },
};

export const SAMPLE_TICKERS = today.map((r) => r.ticker);

export function sampleSnapshots(
  which: "today" | "yesterday",
): TickerSnapshot[] {
  return today.map((row) => {
    const base: Row =
      which === "yesterday" ? { ...row, ...yesterdayOverrides[row.ticker] } : row;
    return {
      ...base,
      asOf: which === "today" ? SAMPLE_TODAY_DATE : SAMPLE_PREV_DATE,
    };
  });
}
