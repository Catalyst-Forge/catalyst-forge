<p align="center">
  <img src="./apps/web/public/logoBackground.png" alt="CatalystForge logo" width="220" />
</p>

<h1 align="center">CatalystForge</h1>

<p align="center"><strong>Building Digital Solutions</strong></p>

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white" />
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white" />
  <img alt="Turborepo" src="https://img.shields.io/badge/Turborepo-2.9-EF4444?logo=turborepo&logoColor=white" />
</p>

## Overview

CatalystForge is a digital solution company focused on building practical, scalable software for business operations, customer engagement, HR processes, sales workflows, and corporate digital presence.

This repository is the CatalystForge product ecosystem in one Turborepo monorepo. It contains multiple Next.js applications, each serving its own API through route handlers, shared UI components, shared API wrappers, and centralized development configuration.

The platform is designed for enterprise and corporate clients, especially organizations that need reliable internal systems, customer-facing applications, and maintainable technology foundations.

## Monorepo Structure

```text
portofolio cv/
|-- apps/
|   |-- ai-support/          AI chatbot and support application
|   |-- company/             Company landing page
|   |-- crm/                 Customer relationship management app
|   |-- hris/                Human resources information system app
|   |-- pos/                 Point-of-sale and sales operations app
|   `-- web/                 Main CatalystForge website and portfolio
|
|-- packages/
|   |-- api/                 Shared API client, endpoint wrappers, and types
|   |-- config/              Shared site and application configuration
|   |-- eslint-config/       Shared ESLint configuration
|   |-- typescript-config/   Shared TypeScript configuration
|   `-- ui/                  Shared React UI components
|
|-- package.json             Workspace scripts and Turborepo commands
|-- package-lock.json        npm lockfile
|-- turbo.json               Turborepo task pipeline
`-- README.md
```

## Apps

| App          | Description                                                       | Stack                                        |
| ------------ | ----------------------------------------------------------------- | -------------------------------------------- |
| `ai-support` | AI chatbot and support interface for customer service workflows.  | Next.js, TypeScript, Tailwind CSS, Gemini    |
| `company`    | Company landing page for corporate presentation and lead capture. | Next.js, TypeScript, Tailwind CSS            |
| `crm`        | Customer relationship management app for pipelines and clients.   | Next.js, TypeScript, Tailwind CSS, Recharts  |
| `hris`       | HR and employee management app for operational workflows.         | Next.js, TypeScript, Tailwind CSS, Recharts  |
| `pos`        | Point-of-sale app for transactions, inventory, and reporting.     | Next.js, TypeScript, Tailwind CSS, Recharts  |
| `web`        | Main CatalystForge marketing website and portfolio.               | Next.js App Router, TypeScript, Tailwind CSS |

## Packages

| Package                   | Description                                                               |
| ------------------------- | ------------------------------------------------------------------------- |
| `@repo/api`               | Shared API client, typed endpoint wrappers, and API response interfaces.  |
| `@repo/config`            | Shared project and site configuration.                                    |
| `@repo/eslint-config`     | Shared ESLint rules for apps and packages.                                |
| `@repo/typescript-config` | Shared TypeScript presets for Next.js apps and React packages.            |
| `@repo/ui`                | Shared React components, UI utilities, and reusable interface primitives. |

## Tech Stack

| Layer      | Technology                             |
| ---------- | -------------------------------------- |
| Frontend   | Next.js App Router, React, TypeScript  |
| API        | Next.js route handlers in each app     |
| Monorepo   | Turborepo, npm workspaces              |
| Deployment | Node.js web apps (Hostinger)           |
| Styling    | Tailwind CSS, `clsx`, `tailwind-merge` |
| Icons      | `lucide-react`                         |
| Charts     | `recharts`                             |

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm 10.9.2 or compatible npm version
- pnpm support is not configured; this repository currently uses
  `package-lock.json` and `npm@10.9.2`.

### Clone the Repository

```bash
git clone <repository-url>
cd "portofolio cv"
```

### Install Dependencies

```bash
npm install
```

### Set Up Environment Variables

Create local `.env.local` files from the examples of the apps you run:

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/ai-support/.env.example apps/ai-support/.env.local
```

Every app works without them: the contact form answers that email is not
configured, and the AI chat gives canned demo replies.

### Run Development Servers

Run all workspace dev servers through Turborepo:

```bash
npm run dev
```

Run one app only:

```bash
npm run dev:web
npm run dev:crm
npm run dev:hris
npm run dev:pos
npm run dev:ai-support
npm run dev:company
```

## Development Commands

| Command                               | Description                                    |
| ------------------------------------- | ---------------------------------------------- |
| `npm run dev`                         | Start all app/package dev tasks through Turbo. |
| `npm run dev:web`                     | Start only the main website app.               |
| `npm run dev:crm`                     | Start only the CRM app.                        |
| `npm run dev:hris`                    | Start only the HRIS app.                       |
| `npm run dev:pos`                     | Start only the POS app.                        |
| `npm run dev:ai-support`              | Start only the AI support app.                 |
| `npm run dev:company`                 | Start only the company landing page app.       |
| `npm run build`                       | Build all apps and packages through Turbo.     |
| `npm run lint`                        | Lint all configured workspaces.                |
| `npm run check-types`                 | Run TypeScript checks across workspaces.       |
| `npm run format`                      | Format TypeScript, TSX, and Markdown files.    |
| `npm --workspace web run build`       | Build a specific app directly.                 |
| `npm --workspace web run check-types` | Type-check a specific app directly.            |
| `npm --workspace @repo/ui run lint`   | Lint a specific shared package directly.       |
| `npm run test`                        | Run every workspace's tests through Turbo.     |

## Environment Variables

Never commit `.env` files. Keep secrets in local environment files or the hosting panel's environment settings.

### Server-Only

Read by route handlers when a request arrives, so they never reach the browser.

| Variable         | App          | Description                                                           |
| ---------------- | ------------ | --------------------------------------------------------------------- |
| `RESEND_API_KEY` | `web`        | Resend API key for contact form email.                                |
| `CONTACT_FROM`   | `web`        | Sender address on a domain verified in Resend.                        |
| `CONTACT_TO`     | `web`        | Inbox for inquiries; defaults to `catalystforgetechnology@gmail.com`. |
| `GEMINI_API_KEY` | `ai-support` | Google Gemini API key; without it the chat uses demo replies.         |
| `GEMINI_MODEL`   | `ai-support` | Optional Gemini model; defaults to `gemini-2.5-flash`.                |

### Frontend Apps

| Variable                               | Description                                                                                           |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`                  | Optional. Sends `@repo/api` and contact form calls to another server instead of the app's own origin. |
| `NEXT_PUBLIC_GA_ID`                    | Optional Google Analytics measurement ID for conversion data.                                         |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional Google Search Console verification token.                                                    |
| `NEXT_LOCALE`                          | Browser cookie used by the website language switcher.                                                 |

App-specific environment variables should be documented in each app as they are introduced.

## Deployment

Each app is deployed as its own Node.js app on its own (sub)domain, and serves
its own API routes, so there is no separate backend to run. See
`docs/deployment.md` for domains, build commands, environment variables and the
uptime monitor.

## Contributing

Please follow the conventions in the scoped `AGENTS.md` files before making changes:

- `AGENTS.md` for global monorepo rules.
- `apps/AGENTS.md` for frontend app rules.
- `packages/AGENTS.md` for shared package rules.

Commit messages should use concise conventional commits:

```text
feat(web): add localized company profile page
fix(api): handle empty employee response
refactor(ui): simplify button variants
docs(root): update public README
```

Pull request expectations:

- Describe the business or technical purpose of the change.
- Link related issues or project notes when available.
- Include screenshots for UI changes.
- Run the relevant lint, type-check, and build commands before review.
- Do not add forbidden dependencies such as TanStack Query, TanStack Table, external table libraries, external fetch libraries, or additional icon/UI libraries.

## License

MIT License placeholder. Add the full license text before publishing this repo
as an open-source package.
