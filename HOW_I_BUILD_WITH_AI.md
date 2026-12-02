# How I build with AI

How SignalBrief was built: what AI did, what I decided, and how the result was checked. AI wrote most of the code, tests and documentation, including the first draft of this page. Commits made with Claude Code carry a `Co-Authored-By` line.

## Requirements
The project starts from a user and a decision, not a feature list: one investor deciding what to look at each morning. Requirements and explicit non-goals (no trading, no recommendations) are written down in `context/`.

## Context engineering
`context/` holds the standing context for AI sessions: requirements, coding standards, architecture principles, and a glossary so terms like "agreement" and "conflict" mean one thing everywhere. Prompts are versioned in `prompts/`. Role definitions in `agents/` give each role duties and hard limits.

## Decisions
AI proposes options with a recommendation, and I decide. Significant choices are recorded as ADRs, including the downsides.

Example: blogger sentiment needs one API call per ticker, which is 10 extra calls per refresh on a 50-call monthly plan. The AI recommended leaving it out of live mode, I agreed, and ADR-001 records why.

## Verification
- **Unit and contract tests** pin behavior. The contract tests use real TipRanks response shapes with invented values.
- **A grounding eval** rejects any brief containing a number that is not in the data or a documented derived value.
- **CI** runs the typecheck, tests and build on every push.

## Worked example: connecting live data
The first version of the TipRanks adapter was written before anyone had seen a real response.

1. I ran `npm run probe` with my own key to save one real response.
2. Comparing it with the adapter showed two silent failures. The API sends `"StrongBuy"`, not `"Strong Buy"`, so analyst ratings were dropped. The price upside was under a different field name, and it was a fraction rather than a percentage.
3. The AI replaced the guessed field names with the confirmed ones and added contract tests.
4. A second probe covered technicals and warnings. All of this cost 3 of the 50 monthly calls.
5. Running the new code on the saved responses produced the line "0% of 5 signals point neutral". It was correct under the rules but misleading. I approved a rewrite that shows the counts instead.
6. The grounding eval then failed on the new wording. The cause was a broken pattern in the eval itself, so the pattern was fixed and the check was not loosened.

**Lesson:** defensive parsing that returns `null` hides mapping mistakes. Check an adapter against a real response early.

## Open assumptions
TipRanks documents its insider and hedge fund scores only as "0-1". Treating 0.5 as neutral was the AI's proposal and has not been validated. It is listed as a limitation in `docs/signal-methodology.md`.

## Cost
The scarce resource is API quota, not tokens. Calls are batched, stored as snapshots and capped by a hard budget. Development and the public demo use sample data and make no calls.

## Security
API keys stay server-side and out of git. The refresh endpoint requires a secret. Tool output is parsed into typed fields and treated as untrusted data. See `docs/ai-governance.md`.

## What I would not delegate
The final say on what to build, which data is safe to publish, and how API quota is spent.
