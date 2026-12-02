# ADR-002: Normalized snapshot model behind an adapter

**Status:** Accepted. Live mapping partially implemented.

## Context
The TipRanks MCP server exposes 71 tools whose response shapes may change. Coupling scoring, diffing and UI to raw payloads would make every upstream change a cross-cutting edit.

## Decision
- Define one internal type, `TickerSnapshot` (`app/src/lib/types.ts`).
- A single adapter (`app/src/lib/tipranks/normalize.ts`) maps raw payloads to it. It parses defensively and yields `null` for anything missing, never guessing.
- Missing data means **no signal**, not a neutral one, so coverage is reported honestly ("83% of 6 signals").
- Batched payloads are split with `findTickerEntry`, which returns nothing rather than another ticker's data.

## Known gap
The real response shapes have not yet been verified. The first task with a live key is `npm run probe`, which saves raw responses, after which the mappers are tightened and covered by contract tests built from those saved payloads.

## Consequences
- (+) Signals, diff and UI are testable with plain fixtures.
- (+) An upstream schema change touches one file.
- (-) The adapter is an extra layer that must be maintained.
