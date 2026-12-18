# anima

The code of others that we build on is copied here by [Copybara](https://github.com/google/copybara), pinned to one
release each: `copy.bara.sky` says which, and `mise run copybara <workflow>` copies another. Every Monday the platform
opens a pull request for each newer release; the code changes only when it is merged. `.copied` lists the copied
folders, which our checks skip.

- `modules/agentic-memory/adapters/cognee/upstream`: [cognee](https://github.com/topoteretes/cognee)
- `modules/agent-runtime/adapters/librechat/upstream`: [LibreChat](https://github.com/danny-avila/LibreChat)

Each module says what it needs in `contracts/`. An adapter fulfils that contract with the code of others: its own
folder holds our code, and `upstream/` the copy, which Copybara replaces whole, so nothing of ours goes there.

## Working on it

Open the folder in its devcontainer (`.devcontainer/`): the image of the Podman project, as it is, so your computer
needs only Podman, and the stack runs inside as on the server. The first start installs mise, creates your age key if you
have none (`~/.config/sops/age/keys.txt`: keep a copy in your password manager) and runs `mise run setup`.

## The stack

`mise run dev` starts every service of `infrastructure/stack.json`, in its order, as the server does: each is a
Kubernetes YAML that `podman kube play` starts, with the ConfigMaps of its module from `config/local/<module>.yaml`. Then
it watches them: a change to a YAML, a configuration or a secret restarts only what it touches. `mise run down` stops
it; the data stays in its volumes.

Inside the stack the services reach each other by name on the network `anima`, each on the usual port of its upstream:
`postgres:5432`, `mongodb:27017`, `meilisearch:7700`, `cognee:8000`, `rag-api:8000`, `librechat:3080`, `temporal:7233`,
`temporal-ui:8080`. What is reached from outside is in `config/<environment>/ports.json`, and nothing else: on this
computer LibreChat on http://127.0.0.1:3080, cognee on http://127.0.0.1:8000 and Temporal's interface on
http://127.0.0.1:8080, for you alone; in production only Caddy, on 80 and 443, which sends each domain to its service,
and the firewall lets in only SSH, HTTP and HTTPS. To look inside a service, enter its pod: `podman exec -it
postgres-postgres psql -U postgres`.

| Where | What |
| --- | --- |
| `infrastructure/postgres/` | The one Postgres the modules share, and the job that creates the database and user of each |
| `infrastructure/caddy/` | In production, the only way in: HTTPS for each domain |
| `modules/agentic-memory/adapters/cognee/` | cognee: tables and vectors in Postgres, one schema per dataset; graph in Kuzu |
| `modules/agent-runtime/adapters/librechat/` | LibreChat, its MongoDB (a replica set of one), Meilisearch and rag_api |
| `modules/durable-execution/adapters/temporal/` | Temporal: its history and visibility in two databases of Postgres; its web interface |
| `config/<environment>/` | What changes with the environment; `secrets/` holds its secrets, encrypted |
| `infrastructure/server/` | The Ansible playbook that brings a Fedora server to run the same: `mise run server` |

Until our CI builds the images from `upstream/`, the services run the official images of the same releases, pinned by
their digest.

## Secrets

`config/<environment>/secrets/<module>.sops.yaml` holds, for each service of the module, its keys and values, encrypted
by SOPS for the keys in `.sops.yaml`. Nobody needs to read them, people and agents alike:

- `mise run secrets:list`: which exist, and whether each has a value.
- `mise run secrets:set <module> <service> <key>`: sets one from what you pipe in, or type hidden.
- `mise run secrets:generate <module> <service> <key>`: a new random value, which nobody sees; how a password is rotated.
- `mise run secrets:edit <module>`: all of them in your editor, for a person.

`mise run dev` loads a changed secret and restarts the services of its module. The server has its own age key, born
there; `mise run server` tells you how to add it to `.sops.yaml`.

## Licence

All rights reserved: no licence is granted ([LICENSE](LICENSE)). Files taken from others keep their own licence;
`REUSE.toml` says which, and `LICENSES/` holds their texts.
