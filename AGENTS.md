# For agents working in anima

- **Secrets:** `mise run secrets:list` shows which exist and whether each is set; `mise run secrets:set <module>
  <service> <key>` sets one from stdin; `mise run secrets:generate <module> <service> <key>` gives one a random value,
  which is how a password is rotated. Never read a value: do not decrypt the files of `config/*/secrets/`, do not print a
  Secret, a mounted file under `/run/secrets` or the environment of a container. What you read reaches the model.
- **The stack:** `mise run dev` starts it in the devcontainer and restarts what you change; `mise run down` stops it.
  What runs: `config/<environment>/kustomization.yaml` (`kustomize build config/local` shows it all). An adapter is a
  Component: its pods, and what it declares for the infrastructure (database, bucket, backup step) beside them. No start
  order: a pod waits for what it needs with an init container, and has startup, readiness and liveness probes. Services
  reach each other by name on the usual port of each upstream; only a `hostPort` in the environment opens one outside,
  on 127.0.0.1 on this computer. To look inside a service, use `podman exec` in its pod; publish nothing else.
  Podman is not Kubernetes in one way that bites: it names the volume of an `emptyDir` after it, so two pods whose
  emptyDirs share a name share the volume. Give each emptyDir a name of its own (the render fails otherwise).
- **upstream/ folders** hold the code of others, copied by Copybara (`copy.bara.sky`): never edit them. Our code of an
  adapter goes beside its `upstream/`.
