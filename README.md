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

`config/<environment>/kustomization.yaml` says what runs: the infrastructure, the adapters of each module, the
configuration of each module (`config/<environment>/<module>.yaml`) and what changes there, such as the ports. Each
adapter is a Kustomize Component that brings its pods and declares what it needs from the infrastructure: its database,
its bucket, its step of the backup. `mise run dev` renders it with kustomize and starts every pod at once, as the server
does: there is no order, each pod waits by itself (an init container) for what it needs, and its probes say when it is
up. Then it watches the folders: a change restarts only the pods it touches. `mise run down` stops it; the data stays in
its volumes. Podman runs the liveness and startup probes; the readiness probes are there for Kubernetes. Podman runs
them from systemd timers: in the devcontainer, which has no systemd, `mise run dev` runs them while it watches.

Inside the stack the services reach each other by name on the network `anima`, each on the usual port of its upstream:
`postgres:5432`, `mongodb:27017`, `meilisearch:7700`, `object-storage:8333` (S3), `embeddings:80`, `cognee:8000`,
`rag-api:8000`, `librechat:3080`, `temporal:7233`, `temporal-ui:8080`, `mailpit:1025` (SMTP). Only the environment
opens a port outside, with a `hostPort`: on this computer, for you alone on 127.0.0.1, LibreChat on
http://127.0.0.1:3080, cognee on :8000, Temporal's interface on :8080, the object storage's on :8888 and Mailpit's on
:8025; in production only Caddy, on 80 and 443, and the firewall lets in only SSH, HTTP and HTTPS. To look inside a
service, enter its pod: `podman exec -it postgres-postgres psql -U postgres`.

Claude Sonnet talks in LibreChat; Claude Haiku extracts cognee's knowledge graph. The embeddings are made here, offline,
by one small multilingual model (intfloat/multilingual-e5-small) that cognee and rag_api share. On this computer no
mail leaves: Mailpit takes it.

| Where | What |
| --- | --- |
| `infrastructure/postgres/` | The one Postgres the modules share, and the job that creates the databases the adapters declare |
| `infrastructure/object-storage/` | SeaweedFS: the S3 the modules share, a bucket and its keys for each adapter that declares one |
| `infrastructure/backup/` | The daily backup to an S3 outside the server: databases dumped, buckets mirrored, restic snapshots |
| `infrastructure/offsite/` | On this computer, Cloudflare R2 simulated, with SeaweedFS |
| `infrastructure/mailpit/` | On this computer, the mail that goes nowhere |
| `infrastructure/caddy/` | In production, the only way in: HTTPS for each domain |
| `modules/agentic-memory/adapters/cognee/` | cognee: tables and vectors in Postgres, one schema per dataset; graph in Kuzu; files in its bucket |
| `modules/agentic-memory/adapters/text-embeddings-inference/` | The embeddings, offline, for cognee and rag_api |
| `modules/agent-runtime/adapters/librechat/` | LibreChat, its MongoDB (a replica set of one), Meilisearch and rag_api; files in its bucket |
| `modules/durable-execution/adapters/temporal/` | Temporal: its history and visibility in two databases of Postgres; its web interface |
| `config/<environment>/` | What runs there and what changes; `secrets/` holds its secrets, encrypted |
| `infrastructure/server/` | The Ansible playbook that brings a Fedora server to run the same: `mise run server` |

## Backup

`mise run backup` backs the stack up now; on the server a systemd timer runs the same job every day. It dumps Postgres
and MongoDB and stores them with restic, encrypted and deduplicated, as a snapshot; it mirrors every bucket, keeping
what changes or goes away in a folder of its time. Where it goes is in `config/<environment>/backup.yaml`, its keys in
`secrets/backup.sops.yaml`: in production Cloudflare R2, on this computer `infrastructure/offsite/`, a SeaweedFS that
stands in for it with the same S3 API. Production keeps 7 daily, 4 weekly and 12 monthly snapshots, and a year of the
files' history; this computer keeps the last 3 and a day.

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
