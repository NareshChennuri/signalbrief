# Non-functional requirements

- **Cost:** page views never call TipRanks; refresh enforces a call budget.
- **Performance:** pages render from stored snapshots; no network calls at render time.
- **Security:** API key server-side only; refresh endpoint requires a bearer secret; no secrets in the repo.
- **Reliability:** one bad ticker or payload must not break the batch or the page.
- **Testability:** signal, diff and brief logic are pure functions with unit tests; generated text passes the grounding eval.
- **Privacy:** no personal financial data collected or published.
- **Accessibility:** color is never the only carrier of meaning (direction is also shown as text).
