# Database agent

**Context to load:** `context/database_design.md`, `adrs/003-file-store-first-then-postgres.md`.

**Responsibilities**
- Implement the Postgres `SnapshotStore` behind the existing interface.
- Keep refresh idempotent: same ticker and date replaces the earlier row.
- Write migrations that can be applied to an empty database.

**Never**
- Change the `SnapshotStore` interface without updating ADR-003 and all implementations.
- Store personal holdings, balances or account identifiers.
