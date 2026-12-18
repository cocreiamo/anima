# anima

The code of others that we build on is copied here by [Copybara](https://github.com/google/copybara), pinned to one
release each: `copy.bara.sky` says which, and `mise run copybara <workflow>` copies another. Every Monday the platform
opens a pull request for each newer release; the code changes only when it is merged. `.copied` lists the copied
folders, which our checks skip.

- `modules/agentic-memory/adapters/cognee/upstream`: [cognee](https://github.com/topoteretes/cognee)
- `modules/agent-runtime/adapters/librechat/upstream`: [LibreChat](https://github.com/danny-avila/LibreChat)

Each module says what it needs in `contracts/`. An adapter fulfils that contract with the code of others: its own
folder holds our code, and `upstream/` the copy, which Copybara replaces whole, so nothing of ours goes there.

## Licence

All rights reserved: no licence is granted ([LICENSE](LICENSE)). Files taken from others keep their own licence;
`REUSE.toml` says which, and `LICENSES/` holds their texts.
