# ZyonBot

Discord bot for ZyonMC — Seyfert 5 · Bun · Postgres (Drizzle) · Redis · Components v2.

```
src/
  core/      env, config (IDs), db (schema + migrations), cache, middlewares, client, event pipeline
  shared/    ui (Components v2 helpers), format, roles, time
  modules/   one folder per feature: *.command.ts · *.event.ts · *.component.ts + service/repository
    moderation  tickets  transcripts  logs  automod  suggestions  boosts  verification  panels
```

## Run with Docker (production)

```bash
cp .env.example .env     # fill BOT_TOKEN and POSTGRES_PASSWORD
docker compose up -d --build
```
The image is multi-stage: `deps` (prod deps) → `verify` (typecheck + lint + tests, build fails if any breaks) → `runtime` (non-root, minimal). Migrations run on boot.

## Local development

```bash
docker compose up -d postgres redis   # override file exposes them on 127.0.0.1:5433 / 6380
bun install && bun run dev
```
Schema changes: edit `src/core/db/schema` → `bun run db:generate`.
Scripts: `typecheck`, `lint`, `format`, `test`.

## Conventions

- A feature = a folder in `src/modules`. Files are loaded by suffix, helpers are ignored.
- Gateway events allow one listener, so multi-feature events use `runPipeline` (see `modules/messages`).
- Replies go through `ui.*` (Components v2): `ui.ephemeral(ui.success(...))`.
