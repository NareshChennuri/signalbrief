import { describe, expect, it } from "vitest";
import { findTickerEntry, normalizeAssetData, toConsensus } from "./tipranks/normalize";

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
});
