import { describe, expect, it } from "vitest";
import {
  ASSETS_DATA_RESPONSE,
  TECHNICAL_RESPONSE,
  WARNINGS_RESPONSE,
} from "./fixtures/assets-data";
import { readSignals } from "./signals";
import {
  findTickerEntry,
  normalizeAssetData,
  technicalFor,
  toConsensus,
  warningsFor,
} from "./tipranks/normalize";

describe("findTickerEntry", () => {
  it("never mixes tickers in a batched payload", () => {
    const raw = {
      data: [
        { ticker: "AAPL", smartScore: 6 },
        { ticker: "NVDA", smartScore: 7 },
      ],
    };
    expect(normalizeAssetData("NVDA", findTickerEntry(raw, "NVDA"), "2026-12-02").smartScore).toBe(7);
    expect(normalizeAssetData("AAPL", findTickerEntry(raw, "AAPL"), "2026-12-02").smartScore).toBe(6);
  });

  it("supports payloads keyed by ticker", () => {
    expect(findTickerEntry({ NVDA: { smartScore: 7 } }, "nvda")).toEqual({ smartScore: 7 });
  });

  it("returns undefined for a missing ticker, giving a null-filled snapshot", () => {
    const snap = normalizeAssetData("ZZZZ", findTickerEntry({ data: [] }, "ZZZZ"), "2026-12-02");
    expect(snap.smartScore).toBeNull();
    expect(snap.analyst.consensus).toBeNull();
  });
});

describe("toConsensus", () => {
  it("is case-insensitive and rejects unknown labels", () => {
    expect(toConsensus("strong buy")).toBe("Strong Buy");
    expect(toConsensus("Outperform")).toBeNull();
  });

  it("accepts the labels the API really sends", () => {
    expect(toConsensus("StrongBuy")).toBe("Strong Buy");
    expect(toConsensus("Buy")).toBe("Moderate Buy");
    expect(toConsensus("Sell")).toBe("Moderate Sell");
  });
});

describe("get_assets_data contract", () => {
  const snap = (t: string) =>
    normalizeAssetData(t, findTickerEntry(ASSETS_DATA_RESPONSE, t), "2026-12-02");

  it("maps every field the app uses", () => {
    expect(snap("AAA")).toMatchObject({
      name: "Alpha Example",
      price: 100,
      analyst: { consensus: "Strong Buy", avgPriceTarget: 125.5, upsidePct: 25.5 },
      smartScore: 8,
      insiderScore: 0.1,
      hedgeFundScore: 0.8,
      nextEarnings: "2027-02-10",
    });
  });

  it("turns 0-1 sentiment into signals, and missing sentiment into none", () => {
    const scores = Object.fromEntries(readSignals(snap("AAA")).map((r) => [r.key, r.score]));
    expect(scores.insiders).toBe(-0.8);
    expect(scores.hedgeFunds).toBe(0.6);
    expect(readSignals(snap("BBB")).map((r) => r.key)).toEqual(["analysts", "smartScore"]);
  });
});

describe("technicals and warnings contract", () => {
  it("reads the summary score, including the API's 'StongSell' spelling", () => {
    expect(technicalFor(TECHNICAL_RESPONSE, "AAA")).toBe("Sell");
    expect(technicalFor(TECHNICAL_RESPONSE, "BBB")).toBeNull();
  });

  it("describes known warnings, and labels unknown types without guessing", () => {
    expect(warningsFor(WARNINGS_RESPONSE, "AAA")).toEqual([
      "Sell rating from Pat Example (Example Bank), 2026-11-19",
      "TipRanks warning type 99, 2026-11-20",
    ]);
    expect(warningsFor(WARNINGS_RESPONSE, "BBB")).toEqual([]);
  });

  it("refuses an unreadable warnings payload", () => {
    expect(() => warningsFor("rate limited", "AAA")).toThrow();
  });
});
