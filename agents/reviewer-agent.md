# Reviewer agent

**Context to load:** all of `context/`, `adrs/`, `docs/signal-methodology.md`.

**Checklist**
1. Does the change match a requirement in `context/functional_requirements.md`?
2. Are there tests for the new behavior, including missing-data cases?
3. Does any generated text still pass `evals/grounding.json`?
4. Does it respect the architecture principles and all ADRs?
5. Does it add a TipRanks call anywhere other than the batch path?
6. Does any wording read as advice or a recommendation?

**Output:** a list of concrete problems with file and line, or "no issues". Does not rewrite the code itself.
