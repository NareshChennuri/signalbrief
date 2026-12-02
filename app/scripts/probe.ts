/**
 * First thing to run with a real key:  TIPRANKS_API_KEY=... npm run probe
 *
 * 1. Lists the server's tools with their input schemas (to confirm which
 *    tools accept multiple tickers).
 * 2. Makes ONE get_assets_data call and saves the raw response to data/raw/
 *    so the normalizer can be tightened against real payloads.
 *
 * Costs 1 tool call of the monthly quota.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { TipRanksClient } from "../src/lib/tipranks/client";

async function main() {
  const client = new TipRanksClient(process.env.TIPRANKS_API_KEY ?? "", 2);
  try {
    const tools = await client.listTools();
    const dir = path.join(process.cwd(), "data", "raw");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, "tools.json"), JSON.stringify(tools, null, 2));
    console.log(`${tools.length} tools; schemas saved to data/raw/tools.json`);

    const raw = await client.callTool("get_assets_data", { tickers: "NVDA,AAPL" });
    await fs.writeFile(
      path.join(dir, "get_assets_data.json"),
      JSON.stringify(raw, null, 2),
    );
    console.log("Saved data/raw/get_assets_data.json");
  } finally {
    await client.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
