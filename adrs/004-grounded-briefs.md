# ADR-004: Deterministic briefs first; any LLM text must pass a grounding eval

**Status:** Accepted

## Context
Financial summaries that contain an invented number are worse than no summary. LLM-written text can hallucinate figures.

## Decision
- The default brief is **template-based** (`app/src/lib/brief.ts`); every number it prints comes from the snapshot.
- A grounding test (`app/src/evals.test.ts`, cases in `evals/grounding.json`) fails if a brief contains a number that is not in the source data or a documented derived value.
- An LLM-written brief (`prompts/ticker-brief.v1.md`) is an optional layer. It ships only when it passes the same eval, and it is given the structured data plus the rule "use only numbers present in the input".
- No buy/sell recommendations are produced.

## Consequences
- (+) The product works and is trustworthy without any LLM spend.
- (+) The eval is a reusable gate when prompts or models change.
- (-) Template text is less fluent than LLM text.
- (-) The eval catches invented numbers, not misleading wording. Wording review remains a human task.
