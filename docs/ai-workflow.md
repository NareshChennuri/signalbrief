# AI workflow: how one feature was built

Worked example: the **conflict detector**.

**Problem.** A flat list of signals does not tell an investor when sources disagree, which is the interesting case.

**Approach.**
1. Wrote the requirement in `context/functional_requirements.md` (F3).
2. Considered alternatives: (a) one weighted "buy score", (b) per-signal readings plus explicit conflict flags. Chose (b): a single score hides disagreement, which is the thing worth surfacing.
3. Defined thresholds in one `THRESHOLDS` object so they are reviewable.
4. Implemented against the normalized `TickerSnapshot` type, not raw API data (ADR-002).
5. Wrote tests first for the behaviors: flags strong-vs-strong, ignores mild disagreement, handles missing data.
6. **Review caught a UX flaw.** The first version emitted one conflict per bull/bear pair, so NVDA showed three near-identical lines for one insider signal. Changed to one conflict per bearish signal listing all disagreeing bullish signals, with a test for the grouping.
7. **The eval caught a harness bug,** not an app bug: it flagged "90" (from "90d") and "10" (from "/10") as ungrounded numbers. Fixed by declaring those documented constants, not by loosening the check.

**Takeaway.** AI produced the first draft quickly; the value added was in choosing the design, setting the thresholds, and verifying behavior with tests and an eval.

*Add your own screenshots of the prompts and reviews used for other features here.*
