# anima: instructions for AI agents

The agent of this repository is defined once, in `shared/` at the root of the monorepo (`AGENTS.md` there). What follows is local to this folder; where the two differ, say so to the founder rather than choose.

- Requirements first: design is written in `requirements/` and reviewed by the founder before anything else.
- No code, no structure beyond the skeleton (`core/`, `ee/`, `config/`) without the founder.
- The founder leads: one recommendation, then wait for the decision.
- The core never depends on `ee/`; `config/` never holds a secret.
- The folder is public: no secret, no name of a person or of a client.
- `mise run check` is the one entry point, here and in CI. When a check blocks an action, report it; do not work around it.
