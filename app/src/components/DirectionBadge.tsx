import type { Direction } from "@/lib/types";

const dirStyle: Record<Direction, string> = {
  bullish: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30",
  bearish: "bg-rose-500/15 text-rose-400 ring-rose-500/30",
  neutral: "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30",
};

export function DirectionBadge({ d }: { d: Direction }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${dirStyle[d]}`}>
      {d}
    </span>
  );
}
