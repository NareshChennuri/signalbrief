# Infrastructure

## Demo deployment (sample data, no secrets)
Deploy `app/` to Vercel with `DATA_SOURCE=fixtures` (the default). No environment secrets are needed and no TipRanks calls are made.

## Live mode (private)
Blocked on the Postgres store (ADR-003), because serverless hosts do not keep local files. Plan:
- Neon Postgres, `DATABASE_URL` as a host secret.
- Vercel Cron or a GitHub Actions workflow calling `POST /api/refresh` with `Authorization: Bearer $CRON_SECRET`.
- Environment: `DATA_SOURCE=live`, `TIPRANKS_API_KEY`, `CALL_BUDGET`, `CRON_SECRET`.

## Quota planning
Free plan = 50 calls/month. If one batched refresh costs N calls, the free plan supports about 50 / N refreshes a month. Measure N with `npm run probe` before scheduling anything.

## CI (to add)
GitHub Actions: `npm ci --legacy-peer-deps`, `npm run typecheck`, `npm test`, `npm run build` on every pull request.
