# Architecture principles

1. **Never call the API from a render path.** Fetch in batch, store, read.
2. **One normalized model.** Everything past the adapter depends on `TickerSnapshot` only.
3. **Missing is not neutral.** Absence of data is reported as absence.
4. **Interfaces at I/O boundaries** (`SnapshotStore`) so storage can change without touching logic.
5. **Explainable over clever.** Rules a user can read beat a score they cannot explain.
6. **Fail small.** A bad ticker degrades one row, not the page.
7. **Record decisions.** Significant choices get an ADR with downsides.
