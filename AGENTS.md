# For agents working in anima

- **Secrets:** `mise run secrets:list` shows which exist and whether each is set; `mise run secrets:set <module>
  <service> <key>` sets one from stdin; `mise run secrets:generate <module> <service> <key>` gives one a random value,
  which is how a password is rotated. Never read a value: do not decrypt the files of `config/*/secrets/`, do not print a
  Secret, a mounted file under `/run/secrets` or the environment of a container. What you read reaches the model.
- **The stack:** `mise run dev` starts it in the devcontainer and restarts what you change; `mise run down` stops it.
  Which services, in which order: `infrastructure/stack.json`. They reach each other by name on the usual port of each
  upstream; only `config/<environment>/ports.json` opens a port outside, bound to 127.0.0.1 on this computer. To look
  inside a service, use `podman exec` in its pod; publish nothing else.
- **upstream/ folders** hold the code of others, copied by Copybara (`copy.bara.sky`): never edit them. Our code of an
  adapter goes beside its `upstream/`.
