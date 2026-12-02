# AI governance

| Area | Policy |
|---|---|
| **Prompt versioning** | Prompts live in `prompts/` with a version suffix (`ticker-brief.v1.md`). A change creates a new file; the old one stays for comparison. |
| **Evaluation** | `evals/grounding.json` + `app/src/evals.test.ts`. Generated text must contain no number absent from the source data. Runs with the normal test suite. |
| **Cost controls** | Deterministic briefs by default (zero LLM cost). A hard TipRanks call budget (`CALL_BUDGET`) per refresh. LLM briefs, when added, run once per ticker per nightly batch and are cached with the snapshot, never per page view. |
| **Rate limits** | Free TipRanks plan: 10 calls/min, 50/month. The client counts calls and refuses past its budget. |
| **Security** | API key server-side only. `/api/refresh` requires a bearer secret and refuses to run unless `DATA_SOURCE=live`. `.env*` git-ignored. Tool output is treated as data: it is parsed into typed fields and never executed or fed back as instructions. |
| **PII** | No personal data is collected. The watchlist is a list of public tickers. Real holdings and balances are not stored in this repository. |
| **Human review** | AI-generated code is reviewed against `agents/reviewer-agent.md` and covered by tests before merge. |
