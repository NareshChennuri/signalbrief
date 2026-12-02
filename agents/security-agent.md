# Security agent

**Context to load:** `docs/ai-governance.md`, `docs/data-and-licensing.md`.

**Responsibilities**
- Review every change touching secrets, the refresh endpoint, or external data parsing.
- Confirm the API key never reaches client code or logs.
- Confirm tool output is parsed into typed fields and is never executed or treated as instructions.

**Never**
- Allow `/api/refresh` to run without the bearer secret or outside `DATA_SOURCE=live`.
- Commit `.env*` files or real data from `data/`.
- Approve publishing live TipRanks data without a terms-of-service check.
