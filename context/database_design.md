# Data design

**Today (MVP):** one JSON file per ticker holding an array of dated `TickerSnapshot` objects (`data/snapshots/<TICKER>.json`). Demo mode uses an in-memory store seeded from fixtures.

**Planned Postgres schema (ADR-003):**

```
snapshots(
  ticker      text        not null,
  as_of       date        not null,
  payload     jsonb       not null,   -- TickerSnapshot
  created_at  timestamptz not null default now(),
  primary key (ticker, as_of)
)
```

Saving the same ticker and date replaces the earlier row (idempotent refresh). "Previous" means the latest row strictly older than `as_of`.
