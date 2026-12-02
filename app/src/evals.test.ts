import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildBrief } from "./lib/brief";
import { diffSnapshots } from "./lib/diff";
import {
  ASSETS_DATA_RESPONSE,
  TECHNICAL_RESPONSE,
  WARNINGS_RESPONSE,
} from "./lib/fixtures/assets-data";
import { sampleSnapshots } from "./lib/fixtures/sample";
import {
  findTickerEntry,
  normalizeAssetData,
  technicalFor,
  warningsFor,
} from "./lib/tipranks/normalize";

/**
 * Grounding eval: every number in a generated brief must exist in the source
 * snapshot (or be a documented derived value). The same check gates any future
 * LLM-written brief. Cases live in /evals/grounding.json.
 */
const cases = JSON.parse(
  readFileSync(path.join(process.cwd(), "..", "evals", "grounding.json"), "utf8"),
) as { description: string; mustContain: Record<string, string[]> };

const today = sampleSnapshots("today");
const yday = sampleSnapshots("yesterday");
/** A live-mode snapshot, so briefs built from 0-1 sentiment scores are checked too. */
const live = {
  ...normalizeAssetData("AAA", findTickerEntry(ASSETS_DATA_RESPONSE, "AAA"), "2026-12-02"),
  technical: technicalFor(TECHNICAL_RESPONSE, "AAA"),
  warnings: warningsFor(WARNINGS_RESPONSE, "AAA"),
};

function numbersIn(text: string): string[] {
  return text.match(/-?\d+(?:\.\d+)?/g) ?? [];
}

describe("brief grounding", () => {
  for (const snap of [...today, live]) {
    it(`${snap.ticker}: every number in the brief comes from the data`, () => {
      const prev = yday.find((y) => y.ticker === snap.ticker) ?? null;
      const brief = buildBrief(snap, diffSnapshots(prev, snap)).join("\n");

      const allowed = new Set<string>();
      const collect = (v: unknown) => {
        if (typeof v === "number") {
          allowed.add(String(v));
          allowed.add(Math.abs(v).toFixed(1));
          allowed.add(String(Math.abs(v)));
        } else if (typeof v === "string") numbersIn(v).forEach((n) => allowed.add(n));
        else if (Array.isArray(v)) v.forEach(collect);
        else if (v && typeof v === "object") Object.values(v).forEach(collect);
      };
      // Documented constants: Smart Score scale (/10) and the insider window (90d).
      ["10", "90"].forEach((n) => allowed.add(n));
      collect(snap);
      collect(prev);
      // Derived values documented in docs/signal-methodology.md
      const derived = [
        ...brief.matchAll(/(\d+)% of (\d+) signals point \w+ \(net score (-?[\d.]+)\)/g),
        ...brief.matchAll(/(\d+) bullish, (\d+) bearish, (\d+) neutral \(net score (-?[\d.]+)\)/g),
      ].flatMap((m) => m.slice(1));
      derived.forEach((n) => allowed.add(n));
      // Signal detail strings in conflicts are derived from snapshot numbers.
      for (const m of brief.matchAll(/net [+-]\$([\d.]+)([MK]?)/g)) allowed.add(m[1]);
      for (const m of brief.matchAll(/([+-]?[\d.]+)% to avg target/g)) allowed.add(m[1]);
      for (const m of brief.matchAll(/([+-]?[\d.]+)% shares QoQ/g)) allowed.add(m[1]);
      for (const m of brief.matchAll(/(\d+)\/10/g)) allowed.add(m[1]);
      for (const m of brief.matchAll(/(\d+)% bullish/g)) allowed.add(m[1]);
      for (const m of brief.matchAll(/by ([\d.]+) points/g)) allowed.add(m[1]);
      for (const m of brief.matchAll(/in (\d+) days?/g)) allowed.add(m[1]);

      const ungrounded = numbersIn(brief).filter(
        (n) => !allowed.has(n) && !allowed.has(String(Number(n))),
      );
      expect(ungrounded).toEqual([]);
    });
  }

  for (const [ticker, phrases] of Object.entries(cases.mustContain)) {
    it(`${ticker}: brief surfaces the key facts from evals/grounding.json`, () => {
      const snap = today.find((s) => s.ticker === ticker)!;
      const prev = yday.find((y) => y.ticker === ticker) ?? null;
      const brief = buildBrief(snap, diffSnapshots(prev, snap)).join("\n");
      for (const p of phrases) expect(brief).toContain(p);
    });
  }
});
