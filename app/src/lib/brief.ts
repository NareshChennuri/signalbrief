import { summarize } from "./signals";
import type { Change, TickerSnapshot } from "./types";

/**
 * Deterministic, template-based brief. It is the default and the grounding
 * baseline: every number it prints comes straight from the snapshot.
 * An LLM-written brief (prompts/ticker-brief.v1.md) is an optional layer that
 * must pass the same grounding eval (evals/grounding.test.ts).
 */
export function buildBrief(
  snapshot: TickerSnapshot,
  changes: Change[] = [],
): string[] {
  const s = summarize(snapshot);
  const lines: string[] = [];

  for (const w of snapshot.warnings) lines.push(`Risk: ${w}`);

  if (s.coverage === 0) {
    lines.push("No signal data is available for this ticker.");
    return lines;
  }

  lines.push(
    `${s.agreementPct}% of ${s.coverage} signals point ${s.dominant} (net score ${s.netScore}).`,
  );

  for (const c of s.conflicts) lines.push(`Conflict: ${c.message}`);

  if (snapshot.analyst.avgPriceTarget !== null && snapshot.price !== null) {
    lines.push(
      `Average analyst target $${snapshot.analyst.avgPriceTarget} vs price $${snapshot.price}.`,
    );
  }

  for (const c of changes.slice(0, 3)) lines.push(`Changed: ${c.message}`);

  return lines;
}
