# Revenue Leak Detector

AI-powered SaaS that identifies exactly where a business is losing money and gives a step-by-step action plan to fix it.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/revenue-leak-detector run dev` — run the frontend (port 20366, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run typecheck:libs` — rebuild lib declarations (run after changing `lib/db` schema)
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind v4 + Shadcn UI + Framer Motion + Recharts
- Auth: Clerk (Google OAuth + email), Clerk proxy middleware on Express
- API: Express 5 (port 8080)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → `@workspace/api-client-react`)
- Build: esbuild (CJS bundle)
- Routing: wouter

## Where things live

- `lib/db/src/schema/` — DB schema (businessProfiles, revenueLeaks, diagnoses, actions, impactRecords, adEntries, collections, integrations)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/` — generated React Query hooks + Zod schemas (do not edit manually)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, onboarding, dashboard, leaks, diagnoses, actions, impact, ads, collections, integrations)
- `artifacts/revenue-leak-detector/src/pages/` — All frontend pages
- `artifacts/revenue-leak-detector/src/components/layout/AppLayout.tsx` — Main authenticated layout/sidebar

## Architecture decisions

- Contract-first: OpenAPI spec → Orval codegen → typed hooks & Zod schemas used everywhere
- Clerk proxy: all `/__clerk` requests proxied from Express to Clerk via `http-proxy-middleware` so frontend Clerk uses same domain
- JSON columns in Postgres: `emotionalTriggers`, `supportingActions`, `adIds` stored as JSON strings — parse/stringify in route handlers
- Auth middleware: `requireAuth` in `routes/auth.ts` — extracts userId from Clerk session claims, attaches to `req.userId`
- Seed data: 5 ad entries + 5 revenue leaks + 5 actions + 2 diagnoses + 3 impact records pre-loaded for demo

## Product

- **Landing page** — marketing page with hero, social proof, feature highlights, CTA
- **Onboarding** — 4-step flow: role selection, business profile, goals, integration setup
- **Dashboard** — revenue health score, top leaks, best next action, AI executive summary, recent activity
- **Revenue Leaks** — AI-detected leaks by severity/type with filtering; CRUD
- **Diagnoses** — Deep AI analysis for each leak (what/why/impact/fix)
- **Action Plan** — Kanban-style task board with effort/priority/expected recovery
- **Ad Intelligence** — Ad library with platform filtering, trending ads, AI breakdown (hook/CTA/triggers)
- **Collections** — Save and organize ads into typed collections
- **Impact Tracking** — Record before/after metrics; Recharts line chart visualization
- **Integrations** — Connect Meta Ads, Google Ads, Shopify, Stripe, etc.
- **Settings** — Business profile + dark/light mode toggle

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After changing `lib/db` schema files, run `pnpm run typecheck:libs` before typechecking artifact packages — stale lib declarations cause false TS2305 errors
- Do not run `pnpm dev` at workspace root — run workflows individually via Replit
- `adIds`, `emotionalTriggers`, `supportingActions` are JSON strings in DB; always parse on read, stringify on write

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Clerk setup: `artifacts/api-server/src/app.ts` (proxy middleware) + `artifacts/revenue-leak-detector/src/App.tsx` (ClerkProvider)
