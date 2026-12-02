# Development metrics

Only figures that can be checked are listed. As of 2026-12-02.

| Metric | Value | Source |
|---|---|---|
| Tests | 41 passing (unit, contract and grounding eval) | `npm test` |
| CI duration | 24 to 37 seconds over the first two runs | GitHub Actions |
| TipRanks calls spent on mapping live data | 3 of 50 monthly calls | `npm run probe` usage report |
| Calls per live refresh | 3, for the whole watchlist | `app/src/lib/service.ts` |
| AI tools used | Claude, Claude Code | Commit trailers, `docs/ai-workflow.md` |
| Total development time | Not recorded in this repo | |
| Estimate without AI | Not estimated | |

## Defects found

| Defect | Found by |
|---|---|
| One conflict line per bull/bear pair, so near-identical lines | Review |
| Eval flagged documented constants ("90d", "/10") as ungrounded | Grounding eval |
| Probe script did not load `.env.local` | Running it |
| Analyst ratings dropped (`"StrongBuy"` not recognised) | Comparing with a real response |
| Price upside always empty (wrong field name) | Comparing with a real response |
| Misleading "0% of 5 signals point neutral" | Running on saved real responses |
| Eval pattern did not match the new wording | Grounding eval |

## Split of responsibilities

**AI:** most of the code, tests and documentation, diagnosis of the defects above, and recommendations.

**Human:** running the probes with a private key, leaving bloggers out of live mode, approving the wording change and merges, and deploying the demo.

## Process exception
During a GitHub Actions outage on 2026-12-02, one change was merged to `main` before its CI run had started. The same checks had passed locally, and the CI run for that commit passed on its branch later.
