# Webpooyan Wiki Studio

A schema-driven documentation workspace for structured product and software specifications.

## Current milestone

This repository is being initialized as the foundation for the Webpooyan Wiki Studio MVP. The first implementation milestone focuses on:

- A Persian-first, RTL web workspace.
- A generic document tree that supports folders, documents, and nested pages.
- JSONB-backed schemas and content, without hard-coding the product to forms or databases.
- Document revisions and typed relations.
- A REST API and a future MCP adapter.
- Automated checks and a portable deployment model.

## Architecture

- **Web:** React + TypeScript + Vite.
- **API:** Node.js + Express + TypeScript.
- **Contracts:** shared Zod schemas.
- **Database:** PostgreSQL, using JSONB for extensible document schemas and content.
- **MCP:** planned as a separate adapter over the same application services.

## Local development

Requirements: Node.js 20+ and PostgreSQL 15+.

1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Create the database and apply `database/schema.sql`.
3. Install dependencies with `npm install`.
4. Start both apps with `npm run dev`.

The web app runs at `http://localhost:5173`; the API runs at `http://localhost:4000`.

## Important

This is an early development scaffold, not a production-ready deployment. Authentication, authorization, external database connections, Swagger verification, MCP tools, and production hardening are planned milestones. Do not expose the API publicly with real data until authentication and authorization are implemented.

See [docs/ROADMAP.md](docs/ROADMAP.md) for the implementation sequence.
