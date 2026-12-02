# SignalBrief

[![CI](https://github.com/NareshChennuri/signalbrief/actions/workflows/ci.yml/badge.svg)](https://github.com/NareshChennuri/signalbrief/actions/workflows/ci.yml)

A daily pre-trade research brief for a personal stock watchlist, built on the [TipRanks MCP server](https://mcp.tipranks.com/).

Investors rarely lack data. They lack a fast way to see **whether the signals agree**. SignalBrief pulls analyst consensus, Smart Score, insider activity, hedge-fund moves, blogger sentiment and technicals into one view and answers three questions per ticker:

1. **Do the signals agree?** An agreement score from transparent, documented rules.
2. **Where do they conflict?** For example: analysts and bloggers bullish while insiders are selling.
3. **What changed since yesterday?** Consensus moves, Smart Score shifts, new risk warnings, earnings within a week.

**[Live demo](https://app-mu-five-87.vercel.app/)** (sample data)

> The public demo runs on **sample data** (illustrative numbers for well-known tickers). It does not redistribute TipRanks data. SignalBrief summarizes signals and does not give financial advice.

## Status

| Area | State |
|---|---|
| Signal engine, conflict detection, change detection | Done, unit-tested |
| Grounding eval for generated briefs | Done (`evals/`, runs in CI) |
| Sample-data demo (Next.js UI) | Done |
| TipRanks MCP client with call-budget guard | Done |
| TipRanks response mapping (live mode) | Done for analysts, Smart Score, insiders, hedge funds, technicals, warnings and earnings. Blogger sentiment is sample-data only, to save quota (ADR-001) |
| Postgres store, LLM-written briefs, nightly cron | Planned (ADR-003) |

## Run it

```bash
cd app
npm install --legacy-peer-deps
npm run dev          # http://localhost:3000, sample data, zero API calls
npm test             # unit and contract tests, including the grounding eval
```

Live mode (spends TipRanks quota, free plan = 50 calls/month):

```bash
cp .env.example .env.local   # set DATA_SOURCE=live and TIPRANKS_API_KEY
npm run probe                # 1 call: saves raw payloads to data/raw/
```

## Repository map

This repo is organized to show the engineering process, not only the code.

| Folder | What it holds |
|---|---|
| [`app/`](app) | Next.js + TypeScript application |
| [`context/`](context) | Permanent context given to AI agents (requirements, standards, glossary) |
| [`agents/`](agents) | Agent role definitions with responsibilities and hard limits |
| [`prompts/`](prompts) | Versioned prompts |
| [`adrs/`](adrs) | Architecture Decision Records |
| [`architecture/`](architecture) | Context, container and sequence diagrams (Mermaid) |
| [`evals/`](evals) | Evaluation cases for generated output |
| [`docs/`](docs) | Methodology, AI workflow, governance, data licensing, metrics |
| [`infrastructure/`](infrastructure) | Deployment and scheduling notes |

Start with [`HOW_I_BUILD_WITH_AI.md`](HOW_I_BUILD_WITH_AI.md).

## Key design decisions

- **Quota-aware by design.** The free plan allows 50 tool calls a month, so calls happen in a scheduled batch, never per page view, and a hard call budget guards every client instance ([ADR-001](adrs/001-batch-and-cache-api-calls.md)).
- **Normalized snapshot model.** Signals, diffing and UI never see raw TipRanks payloads, so API changes touch one adapter ([ADR-002](adrs/002-normalized-snapshot-model.md)).
- **Rules, not a black box.** Every scoring threshold is in one file and documented in [`docs/signal-methodology.md`](docs/signal-methodology.md).
- **Grounded text.** Briefs may only contain numbers that exist in the data; this is tested ([ADR-004](adrs/004-grounded-briefs.md)).
