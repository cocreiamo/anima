# Anima

The product of the organization: a database on PostgreSQL that every brand runs on, released as one container image.

- `core/` is open source under AGPL-3.0-or-later. It builds and passes its checks without `ee/`.
- `ee/` is the enterprise part, under its own licence (the PolyForm Free Trial License, decided by the founder). It is empty until the licence text is added to `LICENSES/`.
- `config/` is the declarative description of an instance, checked by a schema. It never holds a secret.
- `requirements/` holds the requirements, proposed and under review by the founder. Nothing is built before they are agreed.
- What is still to decide or do is in the one backlog, `work/` at the root of the monorepo, with `scope: anima`.

`mise run check` is the one entry point, here and in CI.
