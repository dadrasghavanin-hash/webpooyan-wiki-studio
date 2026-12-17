# Webpooyan Wiki Studio

Persian-first structured documentation studio. Current milestone: 0.2 private pilot.

## Deployment

[Cloudflare Pages + Supabase setup](docs/CLOUDFLARE-SUPABASE.md)

- React/Vite on Pages, Supabase Auth + Data API + PostgreSQL with RLS.
- Private per-user document/folder tree, generic JSON content, revision history and typed document relations.
- No separate Express service is required for this pilot. The legacy API scaffold remains in apps/api and must not be exposed publicly.
- MCP, external DB/Swagger verification, shared workspaces and full schema enforcement are planned, not operational.

## Local web development

Node 22. Configure a new Supabase project using the setup guide. Copy apps/web/.env.example to apps/web/.env.local, set the public URL/key, then run from the root:

```sh
npm install
npm run dev -w @webpooyan/web
node --experimental-strip-types --test apps/web/tests/model.test.mjs
npm run build -w @webpooyan/web
```

This pilot is not production-ready. Never use a secret/service-role key in the web build.
