import { NextResponse } from "next/server";
import { dataSource, refreshLive } from "@/lib/service";

/**
 * Called by the nightly cron (Vercel Cron / GitHub Actions). Protected by a
 * shared secret so the public cannot burn the TipRanks quota.
 */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (dataSource() !== "live") {
    return NextResponse.json(
      { error: "DATA_SOURCE is not 'live'; refusing to spend API calls" },
      { status: 409 },
    );
  }
  try {
    return NextResponse.json(await refreshLive());
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "refresh failed" },
      { status: 502 },
    );
  }
}
