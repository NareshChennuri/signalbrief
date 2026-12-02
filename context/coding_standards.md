# Coding standards

- TypeScript strict mode. No `any`; parse unknown data with explicit guards.
- Business logic (`signals`, `diff`, `brief`) is pure and has no I/O.
- Raw API data is converted at the adapter boundary only (`tipranks/normalize.ts`).
- Thresholds and magic numbers live in named constants with a comment on why.
- Every behavior change comes with a test; every new generated-text path comes with an eval case.
- Pages are server components that read from the service layer; they never import the MCP client.
- Prefer small files with one responsibility. Comments explain why, not what.
