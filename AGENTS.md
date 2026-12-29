# AGENTS.md

Instructions for OpenAI Codex CLI and other coding agents working in this
repository.

## Project Overview

This repository is a Turborepo monorepo for the Catalyst Forge product
ecosystem. It contains public marketing sites, product demo apps, shared
frontend packages. There is no separate backend: each app serves its own API
through Next.js route handlers.

### Apps

- `apps/web`: main CatalystForge public site and portfolio. The default
  Indonesian experience is served from `/`; the English experience is under
  `/en` through `app/[locale]`, `messages/*.json`, and `lib/i18n.ts`.
- `apps/company`: company profile site with about, operations, governance,
  sustainability, and contact pages.
- `apps/hris`: HRIS product demo with dashboard, employees, attendance,
  payroll, performance, and settings routes.
- `apps/crm`: CRM product demo with dashboard, accounts, pipeline, reports,
  tasks, and settings routes.
- `apps/pos`: POS product demo with dashboard, sale, inventory, transactions,
  reports, and settings routes.
- `apps/ai-support`: AI support console with conversations, knowledge,
  analytics, settings, and chat integration.

All apps use Next.js App Router, TypeScript, Tailwind CSS, `lucide-react`, and
workspace packages where needed. `web`, `company`, and `ai-support` also use
`framer-motion`. Product/demo apps use `recharts` for charts.

### API Routes and Packages

- API routes live in the app that uses them, as route handlers:
  `apps/web/app/api/contact` (contact form email through Resend),
  `apps/web/app/health` (uptime check) and `apps/ai-support/app/ai/chat`
  (Gemini when `GEMINI_API_KEY` is set, mock replies otherwise). Their logic is
  in `apps/web/lib/contact.ts` and `apps/ai-support/lib/ai-chat.ts`.
- `packages/api`: shared fetch client and React hooks. Endpoint-specific modules
  are intentionally present and should be filled with typed wrappers as the API
  matures.
- `packages/ui`: shared React UI components and utilities exported as
  `@repo/ui/*` and `@repo/ui/lib/*`.
- `packages/config`: shared site/project constants.
- `packages/eslint-config`: shared ESLint flat configs.
- `packages/typescript-config`: shared TypeScript presets.
- `docs`: deployment notes (`docs/deployment.md`) and marketing material.

## Turborepo

Turborepo coordinates builds, linting, type checks, and dev servers across
`apps/*` and `packages/*`.

- `build` depends on upstream package builds via `dependsOn: ["^build"]`.
- `build` includes `.env*` in task inputs and caches `.next/**` except
  `.next/cache/**`.
- `lint` and `check-types` depend on upstream package tasks.
- `dev` is persistent and uncached.
- Keep workspace scripts consistent so `turbo run <task>` works from the repo
  root.
- Prefer filtered commands for one app/package, for example
  `npx turbo run check-types --filter=web`.

## Commands

Run from the repo root unless a task explicitly requires another directory.

- Install: `npm install`
- Dev all workspaces: `npm run dev`
- Dev one app:
  - `npm run dev:web` on port `3000`
  - `npm run dev:hris` on port `3001`
  - `npm run dev:crm` on port `3002`
  - `npm run dev:pos` on port `3003`
  - `npm run dev:ai-support` on port `3004`
  - `npm run dev:company` on port `3005`
- Build: `npm run build`
- Lint: `npm run lint`
- Type check: `npm run check-types`
- Format TypeScript/Markdown: `npm run format`
- Test: `npm test` (runs each workspace's `test` script through Turbo; `web`
  uses Vitest)

## Architecture Rules

- Keep app-specific UI in `apps/<app>/components` until it is reused across
  apps; then move it to `packages/ui`.
- Keep shared API clients, API hooks, and shared API response types in
  `packages/api`.
- `crm`, `hris`, `pos`, and `ai-support` already depend on `@repo/api`; route
  reusable API calls through that package.
- `web` and `company` are public marketing sites and do not currently depend on
  `@repo/api`. App-local one-off form submissions may use a local helper or a
  relative/proxied endpoint, but reusable API access should be promoted to
  `packages/api` and the app dependency/`transpilePackages` should be updated.
- Keep packages independent from `apps/*`; packages must never import app code.
- Next apps are configured for `output: "standalone"`, shared security headers
  from `next-security-headers.cjs`, and root output tracing. Keep these aligned
  when changing app-level Next config.
- Route handlers in `app/**/route.ts` should stay thin: parse the request,
  read `process.env`, and call a function in the app's `lib/` that takes its
  environment and `fetch` as arguments, so it can be tested without Next.js.
- Route handlers run on the server; keep secrets in server-only env vars (no
  `NEXT_PUBLIC_` prefix) and read them inside the handler, not at module scope.

## Environment and Deployment

- API calls go to the app's own origin. `NEXT_PUBLIC_API_URL` is optional and
  only overrides that.
- Server-only env values: `RESEND_API_KEY`, `CONTACT_FROM`, `CONTACT_TO`
  (`web`) and `GEMINI_API_KEY`, `GEMINI_MODEL` (`ai-support`). Each app has an
  `.env.example`; list new env values there, in `turbo.json` `globalEnv`, and
  in `docs/deployment.md`.
- Do not commit `.env` files or secrets.
- Merging to `main` deploys the changed apps, one at a time, through the
  `deploy/<app>` branches. Do not push to those branches by hand.
- `docs/deployment.md` documents domains, builds and environment variables;
  each app is deployed as its own Node.js app.

## Dependency Rules

Do not install or add these dependencies:

- Any `@tanstack/*` package, including TanStack Query and TanStack Table.
- External data fetching/cache libraries such as SWR, Apollo Client, Relay, RTK
  Query, urql, axios, ky, got, or superagent.
- External table/data-grid libraries such as AG Grid, MUI Data Grid, React
  Table, Handsontable, or DataTables.
- External chart libraries other than `recharts`.
- Additional UI component libraries such as MUI, Chakra UI, Mantine, Ant Design,
  Radix Themes, or shadcn scaffolding.
- Additional icon libraries. Use `lucide-react`.

Use Next.js/standard `fetch` through local wrappers and `@repo/api`. Build
tables manually with React state, `@repo/ui`, `clsx`/`cn`, and Tailwind CSS. Use
`recharts` for charts.

## Naming Conventions

- Files and folders: kebab-case.
- React components: PascalCase exports from kebab-case files, for example
  `CustomerTable` from `customer-table.tsx`.
- React hooks: `useSomething` in camelCase.
- TypeScript variables/functions: camelCase.
- TypeScript types/interfaces: PascalCase.
- Constants: UPPER_SNAKE_CASE only for true constants and environment keys.
- API paths: lowercase kebab-case or stable resource names, for example
  `/api/employees`.

## Git Rules

Use concise conventional commit messages:

- `feat(web): add localized service section`
- `fix(api): handle empty employee list`
- `refactor(ui): simplify badge variants`
- `docs(root): update agent instructions`
- `chore(deps): update lockfile`

Keep scopes aligned with workspace names or domains: `web`, `company`, `crm`,
`hris`, `pos`, `ai-support`, `api`, `ui`, `config`, `deploy`, or
`docs`.

## Pre-Commit Checklist

- Run `npm run lint` for frontend/package changes.
- Run `npm run check-types` for TypeScript changes.
- Run `npm run build` when touching shared packages, Next.js config, deploy
  config, or cross-app behavior.
- Run `npm test` when changing logic that has tests, and add tests for new API
  route logic.
- For API route changes, start the app with `npm run dev:<app>` and call the
  changed routes.
- Confirm reusable API calls go through `@repo/api`.
- Confirm no forbidden dependencies were added to any `package.json`.
- Confirm reusable UI belongs in `packages/ui`, not duplicated across apps.
- Confirm shared API response types live in `packages/api`.
- Confirm `.env` secrets are not committed.
