# Infrastructure

## Demo deployment (sample data, no secrets)
Deploy `app/` to Vercel with `DATA_SOURCE=fixtures` (the default). No environment secrets are needed and no TipRanks calls are made.

## Live mode (private)
Blocked on the Postgres store (ADR-003), because serverless hosts do not keep local files. Plan:
- Neon Postgres, `DATABASE_URL` as a host secret.
- Vercel Cron or a GitHub Actions workflow calling `POST /api/refresh` with `Authorization: Bearer $CRON_SECRET`.
- Environment: `DATA_SOURCE=live`, `TIPRANKS_API_KEY`, `CALL_BUDGET`, `CRON_SECRET`.

## Quota planning
Free plan = 50 calls/month. One refresh costs 3 batched calls, so the free plan supports 16 refreshes a month: enough for about three a week, not for a nightly run.

## CI
`.github/workflows/ci.yml` runs `npm ci --legacy-peer-deps`, `npm run typecheck`, `npm test` and `npm run build` on every push. It uses sample data and no secrets.
