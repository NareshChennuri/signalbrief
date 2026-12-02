/**
 * First thing to run with a real key (set in .env.local):  npm run probe
 *
 * 1. Lists the server's tools with their input schemas (free).
 * 2. Calls each tool named on the command line (default: get_assets_data) for
 *    NVDA and AAPL and saves the raw responses to data/raw/:
 *      npm run probe get_technical_analysis get_assets_warnings
 * 3. Prints the remaining quota (get_my_usage is free).
 *
 * Costs 1 tool call of the monthly quota per tool named.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { TipRanksClient } from "../src/lib/tipranks/client";

async function main() {
  const args = process.argv.slice(2);
  const names = args.length ? args : ["get_assets_data"];
  // +1 for the free get_my_usage call.
  const client = new TipRanksClient(process.env.TIPRANKS_API_KEY ?? "", names.length + 1);
  try {
    const tools = await client.listTools();
    const dir = path.join(process.cwd(), "data", "raw");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, "tools.json"), JSON.stringify(tools, null, 2));
    console.log(`${tools.length} tools; schemas saved to data/raw/tools.json`);

    // Check names first: a misspelled tool could still cost a call.
    const unknown = names.filter((n) => !tools.some((t) => t.name === n));
    if (unknown.length) throw new Error(`Unknown tools: ${unknown.join(", ")}`);

    for (const name of names) {
      const raw = await client.callTool(name, { tickers: "NVDA,AAPL" });
      await fs.writeFile(path.join(dir, `${name}.json`), JSON.stringify(raw, null, 2));
      console.log(`Saved data/raw/${name}.json`);
    }
    console.log("Usage:", await client.callTool("get_my_usage", {}));
  } finally {
    await client.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
