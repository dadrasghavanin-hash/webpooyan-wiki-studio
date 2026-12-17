# Cloudflare Pages + Supabase (private pilot)

## Architecture
React/Vite on Cloudflare Pages; Supabase Auth + PostgREST + PostgreSQL.
The former Express app is retained as legacy scaffold, NOT publicly deployed.
No new SDK dependency: the pilot uses the documented Auth/Data REST endpoints
with a publishable key and a signed-in user's access token. Tokens live only in
memory; reload/expiry requires signing in again. No service-role key in the browser.

## 1. Supabase
Create a NEW free project (not your product's operational database). Run
[database/supabase-bootstrap.sql](../database/supabase-bootstrap.sql) once in
SQL Editor. It creates separate studio_* tables, explicit grants, RLS,
same-owner foreign keys and an atomic revision trigger. The script is a bootstrap,
not a CLI migration. It is intentionally not rerunnable. Verify tables and RLS.
In Authentication > Users, create a confirmed test email/password user.
Disable public signups in Auth settings for this private pilot.
Copy the project URL and publishable API key from the project's Connect/API Keys
panel. Do not copy secret/service_role keys into Pages, source code, or chat.

## 2. Cloudflare Pages
Go to Workers & Pages > Create application > Pages > Import an existing Git
repository. Authorize GitHub for only dadrasghavanin-hash/webpooyan-wiki-studio.
Settings:
- Production branch: main
- Framework preset: None (custom)
- Root directory: repository root (leave empty)
- Build command: npm install && npm run build -w @webpooyan/web
- Build output directory: apps/web/dist
- NODE_VERSION: 22
- VITE_SUPABASE_URL: your project URL
- VITE_SUPABASE_PUBLISHABLE_KEY: your publishable key
Use the Free plan. Configure production variables before building; disable
preview builds or configure a separate test backend before enabling them.
Save and deploy. Git integration auto-deploys new pushes to main by default.
No Express start command, server or Render account is needed.

## 3. Smoke test
Open the Pages URL; sign in using the confirmed test account. Create a folder,
a child document, edit JSON and provide a change reason, see history, link two
documents, log out and back in. Create a separate test account: verify it cannot
see or modify the first account's documents (test direct API access too).
Confirm a logged-out user receives no document rows. Check the CI and Pages
build logs before treating the deployment as tested. Do not use real confidential
data until access controls and integration tests have been reviewed.

## Scope
Private per-user workspaces only; not organizational sharing/RBAC. The UI can
store generic JSON objects for schemas/content, not validate arbitrary JSON Schema.
Document parent is set on creation; move, delete, shared workspaces, rich schema
editor, semantic diff, Swagger/DB connectors and MCP remain future work.
The relation history is not yet versioned. No auto-deploy of SQL changes yet;
review and apply schema changes separately. Supabase and Pages quotas apply.
