import { promises as fs } from "node:fs";
import path from "node:path";
import type { TickerSnapshot } from "./types";

/**
 * Persistence boundary. The file store is the MVP implementation; a Postgres
 * implementation can replace it without touching callers (adrs/003).
 */
export interface SnapshotStore {
  save(snapshots: TickerSnapshot[]): Promise<void>;
  /** Latest snapshot per ticker. */
  latest(): Promise<Map<string, TickerSnapshot>>;
  /** Most recent snapshot strictly older than `asOf` for each ticker. */
  previous(asOf: string): Promise<Map<string, TickerSnapshot>>;
}

export class FileSnapshotStore implements SnapshotStore {
  constructor(private readonly dir: string) {}

  private file(ticker: string) {
    return path.join(this.dir, `${ticker.replace(/[^A-Z0-9.-]/gi, "_")}.json`);
  }

  private async read(ticker: string): Promise<TickerSnapshot[]> {
    try {
      return JSON.parse(await fs.readFile(this.file(ticker), "utf8"));
    } catch {
      return [];
    }
  }

  async save(snapshots: TickerSnapshot[]): Promise<void> {
    await fs.mkdir(this.dir, { recursive: true });
    for (const snap of snapshots) {
      const history = (await this.read(snap.ticker)).filter(
        (h) => h.asOf !== snap.asOf,
      );
      history.push(snap);
      history.sort((a, b) => a.asOf.localeCompare(b.asOf));
      await fs.writeFile(this.file(snap.ticker), JSON.stringify(history, null, 2));
    }
  }

  private async tickers(): Promise<string[]> {
    try {
      return (await fs.readdir(this.dir))
        .filter((f) => f.endsWith(".json"))
        .map((f) => f.replace(/\.json$/, ""));
    } catch {
      return [];
    }
  }

  async latest() {
    const out = new Map<string, TickerSnapshot>();
    for (const t of await this.tickers()) {
      const h = await this.read(t);
      if (h.length) out.set(t, h[h.length - 1]);
    }
    return out;
  }

  async previous(asOf: string) {
    const out = new Map<string, TickerSnapshot>();
    for (const t of await this.tickers()) {
      const older = (await this.read(t)).filter((h) => h.asOf < asOf);
      if (older.length) out.set(t, older[older.length - 1]);
    }
    return out;
  }
}

/** In-memory store for tests and fixture mode. */
export class MemorySnapshotStore implements SnapshotStore {
  private data = new Map<string, TickerSnapshot[]>();

  async save(snapshots: TickerSnapshot[]) {
    for (const s of snapshots) {
      const h = (this.data.get(s.ticker) ?? []).filter((x) => x.asOf !== s.asOf);
      h.push(s);
      h.sort((a, b) => a.asOf.localeCompare(b.asOf));
      this.data.set(s.ticker, h);
    }
  }

  async latest() {
    const out = new Map<string, TickerSnapshot>();
    for (const [t, h] of this.data) if (h.length) out.set(t, h[h.length - 1]);
    return out;
  }

  async previous(asOf: string) {
    const out = new Map<string, TickerSnapshot>();
    for (const [t, h] of this.data) {
      const older = h.filter((x) => x.asOf < asOf);
      if (older.length) out.set(t, older[older.length - 1]);
    }
    return out;
  }
}
