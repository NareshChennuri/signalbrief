import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const ENDPOINT = "https://mcp.tipranks.com/mcp/";

/**
 * Thin wrapper over the TipRanks hosted MCP server (Streamable HTTP, API key
 * as a Bearer token). Server-side only: the key must never reach the browser.
 *
 * Quota note: the free plan allows 50 tool calls/month and 10/minute, so every
 * call goes through this class, which counts calls and enforces a budget.
 */
export class TipRanksClient {
  private client: Client | null = null;
  private calls = 0;

  constructor(
    private readonly apiKey: string,
    /** Hard cap on tool calls for this client instance. */
    private readonly callBudget = 20,
  ) {
    if (!apiKey) throw new Error("TIPRANKS_API_KEY is not set");
  }

  get callsMade() {
    return this.calls;
  }

  private async connect(): Promise<Client> {
    if (this.client) return this.client;
    const transport = new StreamableHTTPClientTransport(new URL(ENDPOINT), {
      requestInit: { headers: { Authorization: `Bearer ${this.apiKey}` } },
    });
    const client = new Client({ name: "signalbrief", version: "0.1.0" });
    await client.connect(transport);
    this.client = client;
    return client;
  }

  /** Listing tools does not count against the tool-call quota (verify in docs). */
  async listTools() {
    const c = await this.connect();
    return (await c.listTools()).tools;
  }

  /** Call a tool and return its parsed JSON payload (or raw text if not JSON). */
  async callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    if (this.calls >= this.callBudget) {
      throw new Error(
        `Call budget of ${this.callBudget} reached; refusing to call ${name}`,
      );
    }
    this.calls += 1;
    const c = await this.connect();
    const res = await c.callTool({ name, arguments: args });
    const content = (res.content ?? []) as Array<{ type: string; text?: string }>;
    const text = content
      .filter((p) => p.type === "text" && typeof p.text === "string")
      .map((p) => p.text as string)
      .join("\n");
    if (res.isError) throw new Error(`${name} failed: ${text.slice(0, 300)}`);
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  async close() {
    await this.client?.close();
    this.client = null;
  }
}
