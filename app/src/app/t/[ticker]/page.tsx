import Link from "next/link";
import { notFound } from "next/navigation";
import { getTickerView } from "@/lib/service";
import type { Direction } from "@/lib/types";

export const dynamic = "force-dynamic";

const bar: Record<Direction, string> = {
  bullish: "bg-emerald-500",
  bearish: "bg-rose-500",
  neutral: "bg-zinc-500",
};

export default async function TickerPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  const view = await getTickerView(ticker);
  if (!view) notFound();
  const { snapshot: s, summary, changes, brief } = view;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <Link href="/" className="text-sm text-zinc-400 hover:underline">
        ← Watchlist
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">
        {s.ticker}{" "}
        <span className="text-base font-normal text-zinc-400">{s.name}</span>
      </h1>
      <p className="text-sm text-zinc-500">
        As of {s.asOf}
        {s.price !== null && <> · price ${s.price}</>}
        {s.nextEarnings && <> · next earnings {s.nextEarnings}</>}
      </p>

      <section className="mt-6 rounded-xl bg-zinc-900 p-4 ring-1 ring-zinc-800">
        <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-zinc-400">
          Brief
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {brief.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-zinc-400">
          Signals
        </h2>
        <div className="space-y-3">
          {summary.readings.map((r) => (
            <div key={r.key}>
              <div className="flex justify-between text-sm">
                <span>{r.label}</span>
                <span className="text-zinc-400">{r.detail}</span>
              </div>
              <div className="relative mt-1 h-2 rounded bg-zinc-800">
                <div className="absolute left-1/2 top-0 h-2 w-px bg-zinc-600" />
                <div
                  className={`absolute top-0 h-2 rounded ${bar[r.direction]}`}
                  style={{
                    left: r.score >= 0 ? "50%" : `${50 + r.score * 50}%`,
                    width: `${Math.abs(r.score) * 50}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {changes.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-zinc-400">
            Changes since last snapshot
          </h2>
          <ul className="space-y-2 text-sm">
            {changes.map((c, i) => (
              <li key={i} className="rounded-lg bg-zinc-900 px-3 py-2 ring-1 ring-zinc-800">
                {c.message}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
