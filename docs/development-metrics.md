# Development metrics

Fill these in with your **real** numbers. Invented figures are easy for a hiring manager to spot and cost more credibility than they add.

| Metric | Value |
|---|---|
| Total development time | _hours, from your own log_ |
| Estimate without AI assistance | _your honest estimate and how you derived it_ |
| AI tools used | Claude (design review, first drafts, tests) _add others you actually used_ |
| Tests | 31 passing (unit tests plus grounding eval) |
| Defects caught by review or tests before merge | 2 so far (conflict spam; eval constant handling), see `docs/ai-workflow.md` |

## Split of responsibilities

**AI drafted:** boilerplate, API client, first versions of tests and docs.

**Human owned:** what to build and for whom, signal rules and thresholds, quota strategy, security decisions, data licensing, what gets published.
