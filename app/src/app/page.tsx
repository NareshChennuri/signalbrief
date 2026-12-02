import Link from "next/link";
import { dataSource, getChangeFeed, getWatchlistView } from "@/lib/service";
import { DirectionBadge } from "@/components/DirectionBadge";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [views, feed] = await Promise.all([getWatchlistView(), getChangeFeed()]);
  const sample = dataSource() === "fixtures";

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">SignalBrief</h1>
        <p className="text-sm text-zinc-400">
          Where the signals agree, where they conflict, and what changed since
          yesterday.
        </p>
        {sample && (
          <p className="mt-3 inline-block rounded-md bg-amber-500/10 px-3 py-1.5 text-xs text-amber-300 ring-1 ring-amber-500/30">
            Sample data. Illustrative numbers, not real market data. Not
            financial advice.
          </p>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-zinc-400">
            Watchlist
          </h2>
          <div className="overflow-hidden rounded-xl ring-1 ring-zinc-800">
            <table className="w-full text-sm">
              <thead className="bg-zinc-900 text-left text-xs text-zinc-400">
                <tr>
                  <th className="px-3 py-2">Ticker</th>
                  <th className="px-3 py-2">Signal</th>
                  <th className="px-3 py-2">Agreement</th>
                  <th className="px-3 py-2">Conflicts</th>
                  <th className="px-3 py-2">Changes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {views.map((v) => (
                  <tr key={v.snapshot.ticker} className="hover:bg-zinc-900/60">
                    <td className="px-3 py-2">
                      <Link
                        href={`/t/${v.snapshot.ticker}`}
                        className="font-semibold hover:underline"
                      >
                        {v.snapshot.ticker}
                      </Link>
                      <div className="text-xs text-zinc-500">{v.snapshot.name}</div>
                    </td>
                    <td className="px-3 py-2">
                      <DirectionBadge d={v.summary.dominant} />
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {v.summary.agreementPct}%
                      <span className="text-xs text-zinc-500">
                        {" "}
                        of {v.summary.coverage}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      {v.summary.conflicts.length > 0 ? (
                        <span className="text-amber-400">
                          {v.summary.conflicts.length}
                        </span>
                      ) : (
                        <span className="text-zinc-600">0</span>
                      )}
                    </td>
                    <td className="px-3 py-2 tabular-nums">{v.changes.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside>
          <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-zinc-400">
            What changed
          </h2>
          <ul className="space-y-2">
            {feed.slice(0, 12).map((c, i) => (
              <li
                key={i}
                className="rounded-lg bg-zinc-900 px-3 py-2 text-sm ring-1 ring-zinc-800"
              >
                <Link href={`/t/${c.ticker}`} className="font-semibold">
                  {c.ticker}
                </Link>{" "}
                <span className="text-zinc-300">{c.message}</span>
              </li>
            ))}
            {feed.length === 0 && (
              <li className="text-sm text-zinc-500">No changes yet.</li>
            )}
          </ul>
        </aside>
      </div>
    </main>
  );
}
