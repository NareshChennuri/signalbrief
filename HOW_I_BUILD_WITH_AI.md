# How I build with AI

This describes the process used for SignalBrief. Edit it so it matches how **you** actually work; a hiring manager will probe it in an interview.

## Requirement analysis
I start from a user and a decision, not a feature list. Here: one investor deciding what to look at each morning. Requirements are written down first (`context/business_requirements.md`, `functional_requirements.md`) with explicit non-goals (no trading, no recommendations).

## Context engineering
Standing context lives in `context/` and is given to the AI at the start of every session: requirements, coding standards, architecture principles, and a domain glossary so terms like "agreement" and "conflict" mean one thing everywhere. Prompts are versioned in `prompts/`.

## Agent design
Responsibilities are separated into role definitions in `agents/` (architect, backend, frontend, security, reviewer), each with duties and hard limits ("never call the API from a page render"). Separate roles review each other's output.

## Architecture reviews
Significant choices are recorded as ADRs with alternatives and consequences (`adrs/`). AI proposes options; I choose, and the ADR records why, including the downsides.

## Verification process
Nothing is accepted on the AI's say-so. Behavior is pinned by unit tests; generated text is gated by a grounding eval (no number may appear that is not in the data). Reviews and evals have caught real defects (see `docs/ai-workflow.md`).

## Cost optimization
The biggest cost here is API quota, not tokens: batch and cache every call, hard call budgets, fixtures for development. LLM text is generated once per snapshot, never per page view.

## Security reviews
API keys server-side only; refresh endpoint behind a secret; tool output treated as untrusted data, parsed into typed fields; no personal financial data in the repo. See `docs/ai-governance.md`.

## What I would not delegate
Choosing what to build, the scoring thresholds, security decisions, and deciding what is safe to publish.
