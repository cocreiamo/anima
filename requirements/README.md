# Requirements

The requirements of the product, written before any code. Every requirement here is **proposed**: the founder reviews them one by one, and nothing is built from them until the founder says so.

- One file per requirement, in SysML v2 (`shared/requirements/requirements-model.md`), in the folder of its feature: `glossary-and-structure`, `data-model`, `api`, `security-boundaries`, `build-guardrails`.
- Those whose rationale begins "Provisional" are decisions the founder has said are still to be designed.
- The sources named `unknown` are the founder's decisions of 2026-12-04, not yet written as decision records in `cocreiamo/architecture`; the check warns until they are.
- `mise run check` validates the model, traces each requirement to its source and checks its language. `mise run requirements:view` renders them as one document in `.cache/views/`.
