import path from "node:path";
import { buildBrief } from "./brief";
import { diffSnapshots, sortChanges } from "./diff";
import {
  SAMPLE_TICKERS,
  sampleSnapshots,
} from "./fixtures/sample";
import { summarize } from "./signals";
import { FileSnapshotStore, MemorySnapshotStore, type SnapshotStore } from "./store";
import { TipRanksClient } from "./tipranks/client";
import {
  findTickerEntry,
  normalizeAssetData,
  technicalFor,
  warningsFor,
} from "./tipranks/normalize";
import type { Change, SignalSummary, TickerSnapshot } from "./types";

export type DataSource = "fixtures" | "live";

export function dataSource(): DataSource {
  return process.env.DATA_SOURCE === "live" ? "live" : "fixtures";
}

let memory: MemorySnapshotStore | null = null;

async function store(): Promise<SnapshotStore> {
  if (dataSource() === "live") {
    return new FileSnapshotStore(path.join(process.cwd(), "data", "snapshots"));
  }
  if (!memory) {
    memory = new MemorySnapshotStore();
    await memory.save(sampleSnapshots("yesterday"));
    await memory.save(sampleSnapshots("today"));
  }
  return memory;
}

export interface TickerView {
  snapshot: TickerSnapshot;
  summary: SignalSummary;
  changes: Change[];
  brief: string[];
}

export async function getWatchlistView(): Promise<TickerView[]> {
  const s = await store();
  const latest = await s.latest();
  const views: TickerView[] = [];
  for (const snapshot of latest.values()) {
    const prev = (await s.previous(snapshot.asOf)).get(snapshot.ticker) ?? null;
    const changes = diffSnapshots(prev, snapshot);
    views.push({
      snapshot,
      summary: summarize(snapshot),
      changes,
      brief: buildBrief(snapshot, changes),
    });
  }
  // Most newsworthy first: highest change severity, then fewest agreeing signals.
  return views.sort((a, b) => {
    const sa = Math.max(0, ...a.changes.map((c) => c.severity));
    const sb = Math.max(0, ...b.changes.map((c) => c.severity));
    return sb - sa || a.summary.agreementPct - b.summary.agreementPct;
  });
}

export async function getTickerView(ticker: string): Promise<TickerView | null> {
  const all = await getWatchlistView();
  return all.find((v) => v.snapshot.ticker === ticker.toUpperCase()) ?? null;
}

export async function getChangeFeed(): Promise<Change[]> {
  const views = await getWatchlistView();
  return sortChanges(views.flatMap((v) => v.changes));
}

/**
 * Live refresh: three batched calls for the whole watchlist, then persist. If
 * any call fails nothing is saved, because a half-filled snapshot would show up
 * as false changes in the next diff.
 */
export async function refreshLive(tickers: string[] = SAMPLE_TICKERS) {
  const key = process.env.TIPRANKS_API_KEY ?? "";
  const client = new TipRanksClient(key, Number(process.env.CALL_BUDGET ?? 10));
  try {
    const args = { tickers: tickers.join(",") };
    const assets = await client.callTool("get_assets_data", args);
    const technicals = await client.callTool("get_technical_analysis", args);
    const warnings = await client.callTool("get_assets_warnings", args);
    const asOf = new Date().toISOString().slice(0, 10);
    const snapshots = tickers.map((t) => ({
      ...normalizeAssetData(t, findTickerEntry(assets, t), asOf),
      technical: technicalFor(technicals, t),
      warnings: warningsFor(warnings, t),
    }));
    await new FileSnapshotStore(
      path.join(process.cwd(), "data", "snapshots"),
    ).save(snapshots);
    return { saved: snapshots.length, callsMade: client.callsMade };
  } finally {
    await client.close();
  }
}
