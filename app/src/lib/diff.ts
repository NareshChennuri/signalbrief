import { summarize } from "./signals";
import type { Change, TickerSnapshot } from "./types";

const DAY_MS = 86_400_000;

function daysBetween(fromIso: string, toIso: string): number {
  return Math.round(
    (Date.parse(toIso + "T00:00:00Z") - Date.parse(fromIso + "T00:00:00Z")) /
      DAY_MS,
  );
}

/**
 * Compare two snapshots of the same ticker and describe what changed.
 * `prev` may be null (first time we see the ticker): only forward-looking
 * items such as imminent earnings are reported then.
 */
export function diffSnapshots(
  prev: TickerSnapshot | null,
  curr: TickerSnapshot,
): Change[] {
  const changes: Change[] = [];
  const t = curr.ticker;

  if (curr.nextEarnings) {
    const days = daysBetween(curr.asOf, curr.nextEarnings);
    if (days >= 0 && days <= 7) {
      changes.push({
        ticker: t,
        kind: "earnings",
        severity: days <= 2 ? 3 : 2,
        message: `Earnings in ${days} day${days === 1 ? "" : "s"} (${curr.nextEarnings}).`,
      });
    }
  }

  if (!prev) return sortChanges(changes);

  if (
    prev.analyst.consensus &&
    curr.analyst.consensus &&
    prev.analyst.consensus !== curr.analyst.consensus
  ) {
    changes.push({
      ticker: t,
      kind: "consensus",
      severity: 3,
      message: `Analyst consensus moved from ${prev.analyst.consensus} to ${curr.analyst.consensus}.`,
    });
  }

  if (prev.smartScore !== null && curr.smartScore !== null) {
    const delta = curr.smartScore - prev.smartScore;
    if (Math.abs(delta) >= 2) {
      changes.push({
        ticker: t,
        kind: "smartScore",
        severity: 3,
        message: `Smart Score ${delta > 0 ? "rose" : "fell"} from ${prev.smartScore} to ${curr.smartScore}.`,
      });
    } else if (Math.abs(delta) === 1) {
      changes.push({
        ticker: t,
        kind: "smartScore",
        severity: 1,
        message: `Smart Score ${delta > 0 ? "rose" : "fell"} from ${prev.smartScore} to ${curr.smartScore}.`,
      });
    }
  }

  if (prev.analyst.upsidePct !== null && curr.analyst.upsidePct !== null) {
    const delta = curr.analyst.upsidePct - prev.analyst.upsidePct;
    if (Math.abs(delta) >= 5) {
      changes.push({
        ticker: t,
        kind: "upside",
        severity: 2,
        message: `Upside to average target ${delta > 0 ? "widened" : "narrowed"} by ${Math.abs(delta).toFixed(1)} points (now ${curr.analyst.upsidePct.toFixed(1)}%).`,
      });
    }
  }

  const prevWarnings = new Set(prev.warnings);
  for (const w of curr.warnings) {
    if (!prevWarnings.has(w)) {
      changes.push({
        ticker: t,
        kind: "warning",
        severity: 3,
        message: `New risk warning: ${w}`,
      });
    }
  }

  const before = summarize(prev);
  const after = summarize(curr);
  if (before.dominant !== after.dominant) {
    changes.push({
      ticker: t,
      kind: "direction",
      severity: 3,
      message: `Overall signal flipped from ${before.dominant} to ${after.dominant}.`,
    });
  }

  return sortChanges(changes);
}

export function sortChanges(changes: Change[]): Change[] {
  return [...changes].sort((a, b) => b.severity - a.severity);
}
