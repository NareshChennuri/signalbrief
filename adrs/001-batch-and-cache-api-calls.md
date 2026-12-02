# ADR-001: Batch and cache API calls

**Status:** Accepted

## Context
The TipRanks MCP free plan allows 50 tool calls per month and 10 per minute. Paid plans start at 1,000 calls per month. A UI that calls the API on every page view would exhaust the free quota in minutes and would behave unpredictably under rate limits.

## Decision
- All TipRanks calls happen in a **scheduled batch job** (`POST /api/refresh`, secret-protected), never in the request path of a page.
- Results are stored as dated **snapshots**; the UI reads only from the store.
- `TipRanksClient` enforces a **hard call budget** per instance and refuses further calls.
- Tools that accept several tickers are called **once for the whole watchlist** (confirmed for `get_assets_data`, `get_technical_analysis` and `get_assets_warnings`: 3 calls per refresh).
- **Blogger sentiment is left out of live mode.** Its tool takes one ticker per call, so a 10-stock watchlist would add 10 calls per refresh.
- A `fixtures` data source serves sample data with zero API calls for development, tests and the public demo.

## Consequences
- (+) Predictable cost; the app cannot burn quota by accident.
- (+) Snapshots enable the "what changed" feature for free.
- (+) Fast pages: no network calls at render time.
- (-) Data is as fresh as the last batch, not real time. Acceptable for a daily brief; not for intraday trading.
- (-) Requires storage and a scheduler.
