# Signal methodology

All rules live in `app/src/lib/signals.ts` (`THRESHOLDS` and the mapping functions). This is a transparent heuristic for organizing information, not a prediction model and not financial advice.

## Per-signal score (-1 to +1)

| Signal | Rule |
|---|---|
| Analysts | Strong Buy +1, Moderate Buy +0.5, Hold 0, Moderate Sell -0.5, Strong Sell -1 |
| Smart Score | `(score - 5.5) / 4.5`, so 1 maps to -1 and 10 to +1 |
| Insiders (90 days) | Net USD value / $5M, clamped. Net selling is negative. If unknown (live mode): TipRanks 0-1 insider score, `(score - 0.5) / 0.5` |
| Hedge funds | Net share-count change (%) / 10, clamped. If unknown (live mode): TipRanks 0-1 hedge fund score, `(score - 0.5) / 0.5` |
| Bloggers | `(bullish% - 50) / 50` |
| Technicals | Buy +0.6, Neutral 0, Sell -0.6 |

A missing input produces **no reading**; it is never treated as neutral.

## Direction
Score of at least +0.2 is bullish, at most -0.2 is bearish, otherwise neutral.

## Agreement
`net score` is the mean of known readings. `dominant` is its direction. **Agreement %** is the share of known signals whose direction matches the dominant one. Coverage (how many signals had data) is always shown beside it. When the overall direction is neutral, the brief shows bullish, bearish and neutral counts instead of a percentage.

## Conflicts
A conflict exists when at least one signal is strongly bullish (score at least +0.5) and at least one is strongly bearish (at most -0.5). One conflict is reported per strongly bearish signal, listing the bullish signals that disagree with it.

## Changes
Reported between consecutive snapshots: consensus change, Smart Score move (2+ points is high severity), upside shift of 5+ points, new risk warning, overall direction flip, and earnings within 7 days.

## Known limitations
- Insider selling is often routine (scheduled plans, tax withholding), so a bearish insider score is a prompt to look, not a verdict.
- TipRanks documents its sentiment scores only as "0-1". Treating 0.5 as neutral is our assumption.
- Thresholds are judgment calls. They are explicit so they can be challenged and tuned.
- No backtesting has been done. Do not read the agreement score as a forecast.
