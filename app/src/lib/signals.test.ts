import { describe, expect, it } from "vitest";
import { buildBrief } from "./brief";
import { diffSnapshots } from "./diff";
import { directionOf, findConflicts, readSignals, summarize } from "./signals";
import { sampleSnapshots } from "./fixtures/sample";
import type { TickerSnapshot } from "./types";

const base = (over: Partial<TickerSnapshot> = {}): TickerSnapshot => ({
  ticker: "TEST",
  name: "Test Co",
  asOf: "2026-12-02",
  price: 100,
  analyst: { consensus: null, avgPriceTarget: null, upsidePct: null },
  smartScore: null,
  insiderNetValue90d: null,
  hedgeFundNetChangePct: null,
  bloggerBullishPct: null,
  technical: null,
  nextEarnings: null,
  warnings: [],
  ...over,
});

describe("directionOf", () => {
  it("uses a neutral band", () => {
    expect(directionOf(0.19)).toBe("neutral");
    expect(directionOf(0.2)).toBe("bullish");
    expect(directionOf(-0.2)).toBe("bearish");
  });
});

describe("readSignals", () => {
  it("skips signals with missing data", () => {
    expect(readSignals(base())).toHaveLength(0);
    const r = readSignals(base({ smartScore: 10 }));
    expect(r).toHaveLength(1);
    expect(r[0].score).toBe(1);
  });

  it("clamps extreme values to [-1, 1]", () => {
    const r = readSignals(base({ insiderNetValue90d: -50_000_000 }));
    expect(r[0].score).toBe(-1);
  });
});

describe("summarize", () => {
  it("returns an empty summary when nothing is known", () => {
    const s = summarize(base());
    expect(s.coverage).toBe(0);
    expect(s.conflicts).toEqual([]);
  });

  it("computes agreement as the share of signals matching the dominant direction", () => {
    const s = summarize(
      base({
        analyst: { consensus: "Strong Buy", avgPriceTarget: 120, upsidePct: 20 },
        smartScore: 9,
        technical: "Sell",
      }),
    );
    expect(s.dominant).toBe("bullish");
    expect(s.coverage).toBe(3);
    expect(s.agreementPct).toBe(67);
  });
});

describe("findConflicts", () => {
  it("flags strong bullish vs strong bearish signals", () => {
    const readings = readSignals(
      base({
        analyst: { consensus: "Strong Buy", avgPriceTarget: 150, upsidePct: 50 },
        insiderNetValue90d: -18_000_000,
      }),
    );
    const c = findConflicts(readings);
    expect(c).toHaveLength(1);
    expect(c[0].bullish).toEqual(["analysts"]);
    expect(c[0].bearish).toBe("insiders");
  });

  it("groups several bullish signals against one bearish signal", () => {
    const readings = readSignals(
      base({
        analyst: { consensus: "Strong Buy", avgPriceTarget: 150, upsidePct: 50 },
        bloggerBullishPct: 90,
        insiderNetValue90d: -18_000_000,
      }),
    );
    const c = findConflicts(readings);
    expect(c).toHaveLength(1);
    expect(c[0].bullish).toEqual(["analysts", "bloggers"]);
  });

  it("does not flag mild disagreement", () => {
    const readings = readSignals(
      base({ smartScore: 6, insiderNetValue90d: -500_000 }),
    );
    expect(findConflicts(readings)).toHaveLength(0);
  });
});

describe("diffSnapshots", () => {
  it("reports consensus and Smart Score changes", () => {
    const prev = base({
      analyst: { consensus: "Strong Buy", avgPriceTarget: 100, upsidePct: 5 },
      smartScore: 9,
    });
    const curr = base({
      analyst: { consensus: "Hold", avgPriceTarget: 100, upsidePct: 5 },
      smartScore: 6,
    });
    const kinds = diffSnapshots(prev, curr).map((c) => c.kind);
    expect(kinds).toContain("consensus");
    expect(kinds).toContain("smartScore");
  });

  it("flags a new risk warning but not an existing one", () => {
    const prev = base({ warnings: ["old"] });
    const curr = base({ warnings: ["old", "new"] });
    const w = diffSnapshots(prev, curr).filter((c) => c.kind === "warning");
    expect(w).toHaveLength(1);
    expect(w[0].message).toContain("new");
  });

  it("flags imminent earnings even without a previous snapshot", () => {
    const curr = base({ nextEarnings: "2026-12-04" });
    const c = diffSnapshots(null, curr);
    expect(c).toHaveLength(1);
    expect(c[0].kind).toBe("earnings");
    expect(c[0].severity).toBe(3);
  });

  it("reports nothing when nothing changed", () => {
    expect(diffSnapshots(base(), base())).toEqual([]);
  });
});

describe("sample fixtures", () => {
  it("produce at least one conflict and one change for the demo", () => {
    const today = sampleSnapshots("today");
    const yday = sampleSnapshots("yesterday");
    const conflicts = today.flatMap((s) => summarize(s).conflicts);
    const changes = today.flatMap((s, i) => diffSnapshots(yday[i], s));
    expect(conflicts.length).toBeGreaterThan(0);
    expect(changes.length).toBeGreaterThan(0);
  });
});

describe("brief headline", () => {
  const strongBuy = { consensus: "Strong Buy", avgPriceTarget: null, upsidePct: null } as const;

  it("says signals are split when bulls and bears cancel out", () => {
    const s = base({ analyst: strongBuy, insiderNetValue90d: -5_000_000 });
    expect(buildBrief(s)[0]).toBe(
      "Signals are split: 1 bullish, 1 bearish, 0 neutral (net score 0).",
    );
  });

  it("does not call all-neutral signals split", () => {
    expect(buildBrief(base({ technical: "Neutral" }))[0]).toBe(
      "No clear direction: 0 bullish, 0 bearish, 1 neutral (net score 0).",
    );
  });

  it("keeps the agreement percentage when there is a direction", () => {
    expect(buildBrief(base({ analyst: strongBuy }))[0]).toBe(
      "100% of 1 signals point bullish (net score 1).",
    );
  });
});
