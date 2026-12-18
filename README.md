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

The secrets of each environment are in `config/<environment>/secrets.sops.yaml`: Kubernetes Secrets that SOPS
encrypts for the keys in `.sops.yaml`. `mise run secrets:edit [local|production]` opens them decrypted.

## Licence

All rights reserved: no licence is granted ([LICENSE](LICENSE)). Files taken from others keep their own licence;
`REUSE.toml` says which, and `LICENSES/` holds their texts.
