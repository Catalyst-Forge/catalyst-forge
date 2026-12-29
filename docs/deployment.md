# Deployment

Every app is a Next.js app, and each one serves its own API through route
handlers, so a deployment is six Node.js apps and nothing else: no Python
service, no database, no reverse proxy of our own. The target is Node.js web
apps on Hostinger; the step-by-step setup there is added once the first app is
live.

## Apps and Domains

| Domain                           | App               | Port in dev |
| -------------------------------- | ----------------- | ----------- |
| `catalystforge.co.id` and `www.` | `apps/web`        | 3000        |
| `hris.catalystforge.co.id`       | `apps/hris`       | 3001        |
| `crm.catalystforge.co.id`        | `apps/crm`        | 3002        |
| `pos.catalystforge.co.id`        | `apps/pos`        | 3003        |
| `ai.catalystforge.co.id`         | `apps/ai-support` | 3004        |
| `company.catalystforge.co.id`    | `apps/company`    | 3005        |

## Old Domain

The sites used to live on `catalystforge.web.id`, with the same subdomains. Its
six websites are still on Hostinger, but only redirect: `public_html/.htaccess`
of each is a copy of `deploy/old-domain.htaccess`, which sends every page to the
same page on `catalystforge.co.id`. They run no Node.js process, and their Git
auto-deploy is off, because a build would replace the redirect with the app.

Keep the old domain registered and its websites in place for as long as the
redirects should work.

The contact form sends from `noreply@catalystforge.co.id` (`CONTACT_FROM`),
through the Resend records in the DNS of `catalystforge.co.id`
(`resend._domainkey`, `rsend` and `send`). The public address is still
`info@catalystforge.web.id`, forwarded by ImprovMX. Before changing it, set up
ImprovMX for the new domain.

## Deploying

Merging to `main` deploys. The `deploy` job in `.github/workflows/ci.yml` runs
after the checks pass, and `scripts/deploy-sites.sh` then goes through the sites
one at a time:

1. It compares `main` with the site's own branch, `deploy/<app>`, and skips the
   site when its build did not change.
2. It pushes `main` to `deploy/<app>`. Hostinger watches that branch and builds.
3. It waits until the site serves the new build before it starts the next one.
   After 8 minutes without a new build it stops, and the job fails.

The sites are not built at the same time because they share one hosting account
(see below). So on Hostinger, connect a website to `deploy/<app>` and never to
`main`, and do not push to the `deploy/*` branches by hand.

After a failed deploy, read the build log in hPanel and fix the cause. The next
merge deploys every site that is still behind. To try again without a new
commit, use the redeploy button in hPanel for the failed site, then start the
`CI` workflow by hand for the others.

## Building One App

The apps share workspace packages (`@repo/ui`, `@repo/config`, `@repo/api`),
so install from the repository root and build through Turbo. The root
`package.json` has a `build:<app>` script for each app, because Hostinger's
build command field only offers the root's scripts:

```bash
npm ci
npm run build:web   # or build:hris, build:crm, build:pos, build:ai-support, build:company
```

Each app is configured with `output: "standalone"`, and its `postbuild` script
(`scripts/prepare-standalone.mjs`) copies `.next/static` and `public` into the
standalone folder, so a build runs on its own:

```bash
HOSTNAME=0.0.0.0 node apps/web/.next/standalone/apps/web/server.js
```

The server listens on `PORT` (default 3000). Set `HOSTNAME=0.0.0.0`: the
standalone server binds to `HOSTNAME`, which some hosts set to the machine's
name.

## Static Demo Apps

`company`, `hris`, `crm` and `pos` have no server code, so they are exported as
static HTML (`output: "export"`, `trailingSlash: true`) into `apps/<app>/out`.
Their `postbuild` script (`scripts/prepare-static.mjs`) writes `out/.htaccess`
with the same security headers the Next.js apps send (from
`next-security-headers.cjs`), a 404 page, and long caching for
`_next/static`. They run no Node.js process when hosted.

On Hostinger, add each as its own website from Git, with these settings:

| Setting          | Value                                          |
| ---------------- | ---------------------------------------------- |
| Branch           | `deploy/hris`                                  |
| Framework preset | Other                                          |
| Node version     | 22.x                                           |
| Root directory   | `./`                                           |
| Package manager  | npm                                            |
| Build command    | `npm run build:hris`                           |
| Output directory | `apps/hris/out`                                |
| Entry file       | empty, so the output is served as static files |

Turn on the host's HTTPS redirect: the generated `.htaccess` leaves it out to
avoid redirect loops behind the host's proxy.

## Hostinger Node.js App Settings

For an app built by Hostinger (shown for `web`; swap the app name):

| Setting          | Value                                             |
| ---------------- | ------------------------------------------------- |
| Branch           | `deploy/web`                                      |
| Framework preset | Other                                             |
| Runtime          | Node.js                                           |
| Node version     | 22.x                                              |
| Root directory   | `./` (the repository root, so workspaces install) |
| Package manager  | npm                                               |
| Build command    | `npm run build:web`                               |
| Output directory | empty                                             |
| Entry file       | `apps/web/.next/standalone/apps/web/server.js`    |
| Env              | `HOSTNAME=0.0.0.0` and the app's values below     |

Do not set `NODE_ENV=production` here: Hostinger applies these values to the
install step too, so npm skips devDependencies and the build fails with
`turbo: command not found`. The standalone `server.js` sets `NODE_ENV` itself.

All websites on the plan share one hosting account and its process limit, also
the ones that are not CatalystForge's. Each Node.js app needs its own process,
which stops after 5 minutes without requests. When the account runs out, apps
that have to start answer `503` or hang, on any of those websites. So keep the
number of Node.js apps low, and do not request all sites at once to test them.

## Environment Variables

Server-only values are read when a request arrives, so they can be changed
without a rebuild. `NEXT_PUBLIC_*` values are baked in at build time.

`apps/web` (see `apps/web/.env.example`):

| Name                                   | Needed for                                                            |
| -------------------------------------- | --------------------------------------------------------------------- |
| `RESEND_API_KEY`                       | Contact form email. Without it `/api/contact` answers 503.            |
| `CONTACT_FROM`                         | Sender, on a domain verified in Resend.                               |
| `CONTACT_TO`                           | Inbox for inquiries; defaults to `catalystforgetechnology@gmail.com`. |
| `NEXT_PUBLIC_GA_ID`                    | Google Analytics, optional.                                           |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console, optional.                                             |

`apps/ai-support` (see `apps/ai-support/.env.example`):

| Name             | Needed for                                                      |
| ---------------- | --------------------------------------------------------------- |
| `GEMINI_API_KEY` | Real AI replies. Without it the chat gives canned demo replies. |
| `GEMINI_MODEL`   | Optional; defaults to `gemini-2.5-flash`.                       |

Leave `NEXT_PUBLIC_API_URL` unset: every app calls its own origin. Set it only
to send an app's API calls to another server.

## API Routes

| Route               | App          | What it does                                                                              |
| ------------------- | ------------ | ----------------------------------------------------------------------------------------- |
| `POST /api/contact` | `web`        | Validates the contact form and sends it through Resend; 5 requests per IP per 10 minutes. |
| `GET /health`       | `web`        | `{"status":"ok"}`, for the uptime monitor.                                                |
| `POST /ai/chat`     | `ai-support` | Gemini reply, or a canned reply when Gemini is not configured or fails.                   |

The rate limit is kept in memory, so it is per server process and resets on a
restart.

## Email Provider

The contact form uses Resend. Verify the sender domain in Resend first, then
set `CONTACT_FROM` to an address on that verified domain.

## Uptime Monitor

`.github/workflows/uptime.yml` checks the live site every 15 minutes from
GitHub Actions. It needs no secrets and no third-party service. A failed check
fails the run, and that failed run is the alert.

What it checks, each with a short timeout and 3 attempts (10 seconds apart) so
a single network blip does not alert:

- `https://catalystforge.co.id/`, `https://www.catalystforge.co.id/`,
  `/about`, `/portfolio` and `/en` return `200`.
- `http://catalystforge.co.id/` answers `301` with a `Location` on
  `https://catalystforge.co.id/`.
- `https://catalystforge.co.id/health` returns `200` and a body containing
  `"status":"ok"`, which proves the `web` server answers requests that are not
  served from a cache.
- The TLS certificate for `catalystforge.co.id` has more than 14 days left.
- In a separate step, `https://{company,hris,crm,pos,ai}.catalystforge.co.id/`
  return `200`. Delete that step if demo downtime should not alert.

Every run writes a table to the run's summary page (Actions tab, open the run).
Failed rows show the URL, the status code or error, and the certificate days
left.

### Who gets the email

For scheduled runs, GitHub emails the person who last changed the `cron` line
of the workflow file, not the whole team. To change who is notified, that
person edits the cron line (for example, moves the minutes) and commits it. The
recipient also needs email enabled for Actions in their GitHub account, under
`Settings -> Notifications -> System`. A run that is started by hand notifies
whoever started it.

An outage that lasts keeps failing every run, so expect one email per failed
run until it is fixed.

### Keeping the schedule running

- GitHub only runs schedules from the default branch (`main`).
- On public repositories GitHub disables scheduled workflows after 60 days
  without repository activity. When that happens the monitor stops silently.
  Re-enable it from the Actions tab: select `Uptime monitor` in the sidebar,
  then `Enable workflow`.
- Scheduled runs can start a few minutes late when GitHub is busy.

### Run it manually

From the Actions tab, select `Uptime monitor`, then `Run workflow`. From a
terminal with the GitHub CLI:

```bash
gh workflow run uptime.yml
gh run watch
```

The thresholds (`ATTEMPTS`, `RETRY_DELAY`, `MIN_CERT_DAYS`) are set in the job's
`env` block at the top of the workflow.
