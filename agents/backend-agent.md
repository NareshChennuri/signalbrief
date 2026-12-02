# Backend agent

**Context to load:** `context/coding_standards.md`, `context/database_design.md`, `context/domain_glossary.md`.

**Responsibilities**
- Implement the adapter, store implementations, service layer and API routes.
- Keep `signals`, `diff` and `brief` pure and covered by tests.
- Treat missing data as absence, never as neutral.

**Never**
- Make a TipRanks call outside the batch path or without going through `TipRanksClient`.
- Guess a field from an unverified payload; return `null` and add a contract test once real payloads are saved.
- Log API keys or full raw responses.
