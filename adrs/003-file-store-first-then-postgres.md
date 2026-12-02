# ADR-003: Start with a file/memory store behind an interface, move to Postgres later

**Status:** Accepted (MVP). Postgres planned.

## Context
The data is small (about a dozen tickers, one snapshot a day). A single user needs history for diffs, not a database cluster. Adding Postgres on day one adds setup, migrations and hosting before any user value exists.

## Decision
- Define a `SnapshotStore` interface (`save`, `latest`, `previous`).
- Ship `FileSnapshotStore` (live mode, local JSON) and `MemorySnapshotStore` (demo and tests).
- Move to Postgres (Neon) with Drizzle when the app is deployed to a serverless host, where the local filesystem is not durable.

## Consequences
- (+) Fastest path to a working, testable product.
- (+) The interface makes the later migration a one-class change.
- (-) File storage does not survive on serverless hosts, so deployment of live mode is blocked until the Postgres store exists. The sample-data demo is unaffected.
