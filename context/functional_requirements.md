# Functional requirements

- **F1 Watchlist overview.** One row per ticker: dominant direction, agreement %, conflict count, change count. Sorted by newsworthiness.
- **F2 Ticker detail.** Per-signal readings with a visual bar, brief, and changes since the last snapshot.
- **F3 Conflict detection.** Flag when strongly bullish and strongly bearish signals coexist; name them and show their values.
- **F4 Change feed.** Consensus changes, Smart Score moves, upside shifts, new risk warnings, direction flips, earnings within 7 days; ordered by severity.
- **F5 Brief.** 5-6 plain-language lines per ticker, grounded in the data (no invented numbers).
- **F6 Scheduled refresh.** Secret-protected endpoint that fetches data in one batch and stores a dated snapshot.
- **F7 Demo mode.** Fully functional on sample data with zero API calls, clearly labeled as sample data.
- **F8 Missing data.** A ticker or signal with no data shows as unavailable; it never fails the page and is never treated as neutral.
