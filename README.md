English | [Português](README.pt.md)

# front-template-sveltekit

<img src=".github/social-preview.png" alt="front-template-sveltekit: SvelteKit starter, ready to build on." width="860">

[![CI](https://github.com/obrenoalvim/front-template-sveltekit/actions/workflows/ci.yml/badge.svg)](https://github.com/obrenoalvim/front-template-sveltekit/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Production-ready front-end template: SvelteKit 3 (Svelte 5), TypeScript, Tailwind CSS v4, a copy-in UI kit, i18n, dark mode, forms, and a reference CRUD example, all wired against [back-template-spring](https://github.com/obrenoalvim/back-template-spring) over a server-side (BFF) API client. Clone it, point it at a running backend, and start building your first feature instead of your fifth auth integration.

## Contents

- [Stack](#stack)
- [Architecture: why a BFF](#architecture-why-a-bff)
- [Project structure](#project-structure)
- [Getting started (Docker)](#getting-started-docker-recommended)
- [Getting started (without Docker)](#getting-started-without-docker)
- [Environment variables](#environment-variables)
- [Auth](#auth)
- [i18n](#i18n)
- [Requests and logging](#requests-and-logging)
- [Example CRUD resource](#example-crud-resource)
- [SEO](#seo)
- [Testing](#testing)
- [CI/CD](#cicd)
- [Docker](#docker-1)
- [Scripts](#scripts)
- [Using this as a template](#using-this-as-a-template)
- [Design notes and gotchas](#design-notes-and-gotchas)

## Stack

- [SvelteKit](https://svelte.dev/docs/kit) 2 / [Svelte](https://svelte.dev) 5: runes, `adapter-node`
- [TypeScript](https://www.typescriptlang.org): strict mode
- [Tailwind CSS](https://tailwindcss.com) v4
- Copy-in UI kit (`src/lib/components/ui`): Button, Input, Card, Dialog, sortable/paginated Table. Components you own and edit, built on [bits-ui](https://bits-ui.com) + [tailwind-variants](https://www.tailwind-variants.org)
- [Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs): i18n across `en` (default, unprefixed) and `pt` (`/pt/...`), URL-strategy locale routing, language switcher in the header
- [mode-watcher](https://github.com/svecosystem/mode-watcher): light/dark toggle in the header
- [svelte-sonner](https://github.com/wobsoriano/svelte-sonner): toast notifications for auth/form feedback
- [Zod](https://zod.dev) v4: validates env vars at startup; also backs every form schema (locale-aware error messages via Paraglide)
- [sveltekit-superforms](https://superforms.rocks): schema-validated forms across login/register/account/notes
- [Pino](https://getpino.io): structured server-side logging, pretty in dev, JSON in prod
- `src/lib/server/api-client.ts`: the **only** thing that talks to back-template-spring; one `ApiError` shape instead of scattered try/catch
- `/api/notes`: same-origin SvelteKit routes that proxy to Spring's `/api/notes` using the session cookie (see [Architecture](#architecture-why-a-bff))
- [TanStack Query](https://tanstack.com/query): cache/loading/retry for client-side data fetching (notes example)
- `/health`: used by the Docker healthcheck
- [Vitest](https://vitest.dev) + [vitest-browser-svelte](https://github.com/vitest-dev/vitest-browser-svelte): unit/component tests
- [Playwright](https://playwright.dev): E2E coverage for the i18n switch and auth (validation and failure toast always run; register/login/notes CRUD run once a live backend is seeded, see [Testing](#testing))
- ESLint + Prettier (with `prettier-plugin-tailwindcss`)
- Husky + lint-staged: lint/format on commit
- Docker + docker-compose: multi-stage, non-root
- GitHub Actions CI: lint/check/unit/build, Docker image build, and a full E2E run against a real back-template-spring service
- SEO: dynamic per-page meta/OG/Twitter tags + canonical, generated `sitemap.xml`/`robots.txt`, JSON-LD helper, dynamic OG image ([satori](https://github.com/vercel/satori) + [resvg](https://github.com/RazrFalcon/resvg)), `static/llms.txt`

## Architecture: why a BFF

back-template-spring is a stateless bearer-JWT API with **no CORS configuration**, by design: it isn't meant to be called directly from a browser. This template never calls Spring from client-side JS. Instead:

1. Server-side code (form actions, `+server.ts` routes) calls Spring via `src/lib/server/api-client.ts`.
2. On login/refresh, the access and refresh tokens are stored in **httpOnly cookies** set by SvelteKit itself, never exposed to client JS, so an XSS bug can't steal them.
3. `src/hooks.server.ts` decodes the access token cookie on every request to populate `event.locals.user` (a UI hint only: Spring still re-validates the JWT signature on every proxied call, so this is not a security boundary by itself).
4. Client code that needs backend data (e.g. the notes list) calls this app's **own** `/api/notes` routes, which forward the request to Spring server-to-server with the cookie's access token attached.

Net effect: no CORS needed, tokens never touch the browser's JS runtime, and the backend can stay exactly as strict as it already is.

## Project structure

```
src/
  routes/
    +layout.svelte, +layout.server.ts   # header, ModeWatcher/Toaster, QueryClientProvider, session → locals.user
    login/, register/, forgot-password/, reset-password/, verify-email/, logout/
    account/                             # protected: change password, delete account
    notes/                               # protected: reference CRUD example
    api/notes/, api/notes/[id]/          # BFF proxy to Spring's /api/notes
    health/                              # Docker healthcheck
    og/                                  # dynamic OG image (satori + resvg)
    sitemap.xml/, robots.txt/
  lib/
    components/
      ui/                                # copy-in kit, yours to edit
      site-header.svelte, language-switcher.svelte, theme-toggle.svelte
      seo.svelte, json-ld.svelte
    server/
      api-client.ts, spring-types.ts     # the only code that calls Spring
      auth-cookies.ts, session.ts, require-user.ts
      env.ts, logger.ts, api-error-message.ts
    schemas.ts                           # zod schemas (i18n-aware messages)
    notes-client.ts                      # client-side fetch wrapper for /api/notes
    paraglide/                           # generated, do not edit
  hooks.server.ts                        # locale middleware + session resolution + request logging
messages/
  en.json, pt.json
tests/
  i18n.e2e.ts, auth.e2e.ts, notes.e2e.ts
```

## Getting started (Docker, recommended)

Requires a running `back-template-spring` (see that repo's own `docker compose up`).

```bash
cp .env.example .env   # set SPRING_API_URL to wherever back-template-spring is listening
docker compose up -d --build
```

App: [http://localhost:3000](http://localhost:3000).

## Getting started (without Docker)

```bash
cp .env.example .env   # point SPRING_API_URL at your backend
npm install
npm run dev
```

## Environment variables

See `.env.example` for the full, commented list.

| Variable         | Required | Purpose                                                                                                   |
| ---------------- | -------- | --------------------------------------------------------------------------------------------------------- |
| `SPRING_API_URL` | no       | Base URL of back-template-spring; server-only, never sent to the browser. Default `http://localhost:8081` |
| `PUBLIC_APP_URL` | no       | This app's own public URL: canonical links, OG tags, sitemap                                              |
| `LOG_LEVEL`      | no       | pino level: debug/info/warn/error; default `debug` in dev, `info` in prod                                 |

`src/lib/server/env.ts` validates these with Zod on import: a malformed URL fails fast with a readable message.

## Auth

Full flow against Spring's `/auth/*` endpoints, all server-side (see [Architecture](#architecture-why-a-bff)):

- `/register`, `/login`: email/password
- `/verify-email?token=...`, `/forgot-password`, `/reset-password?token=...`
- `/account`: change password, delete account (protected)
- `src/lib/server/require-user.ts`: the single route guard used by every protected route's load function; redirects to `/login?redirectTo=...` if there's no session
- `src/lib/server/session.ts`: resolves `locals.user` from the access-token cookie each request, silently refreshing it against `/auth/refresh` when expired but a refresh token is still valid
- Rate limiting on login/register (5 req/min/IP) is enforced by Spring itself, not duplicated here

## i18n

Locales live in `messages/en.json` / `messages/pt.json`. `en` is the default and unprefixed (`/login`); `pt` is prefixed (`/pt/login`) via Paraglide's `strategy: ["url", "cookie", "baseLocale"]` in `vite.config.ts`. The `"url"` strategy is required for the prefix to actually change the active locale, not just decorate the URL (the scaffolded default omits it). `src/lib/components/language-switcher.svelte` is the header's selector, using `localizeHref`/`getLocale` from the generated `#lib/paraglide/runtime.js`. `src/lib/schemas.ts` exports schema-**factory functions** (not static schemas) so Zod error messages are read from Paraglide at request/validation time, in the current locale, not baked in at module load.

## Requests and logging

- **Server-side logging**: `logger` from `src/lib/server/logger.ts` (Pino). Pretty-printed in `npm run dev`, structured JSON in Docker/prod. `src/hooks.server.ts` logs one line per request (method/path/status/ms) and every unhandled server error.
- **Server → Spring**: always through `apiFetch` in `src/lib/server/api-client.ts`: one `ApiError` shape (`code`/`message`/`details`, matching Spring's `GlobalExceptionHandler`), never a raw `fetch` scattered across route files.
- **Client → this app's own API**: `src/lib/notes-client.ts` is the pattern: plain `fetch` to same-origin `/api/notes` (cookie-authenticated automatically), wrapped in TanStack Query's `createQuery`/`createMutation` in `src/routes/notes/+page.svelte` for cache/loading/retry instead of hand-rolled `$state` + `$effect`.

## Example CRUD resource

`/notes` (`src/routes/notes`, `src/routes/api/notes*`) is a full reference implementation: Spring's `/api/notes` → this app's own `/api/notes` BFF proxy → `notes-client.ts` → TanStack Query → a sortable/paginated `Table`. Copy this shape for your first real feature, then delete `/notes` (both the route and the `api/notes` proxy) once you don't need the reference.

## SEO

`src/lib/components/seo.svelte` renders per-page `<title>`, description, canonical link, and OG/Twitter tags (drop it into any `+page.svelte`, see `src/routes/+page.svelte`). `src/lib/components/json-ld.svelte` renders a JSON-LD `<script>` block from a plain object (values are escaped against script-tag injection). `src/routes/sitemap.xml` and `src/routes/robots.txt` are generated `+server.ts` routes. Add new public paths to `PUBLIC_PATHS` in `sitemap.xml/+server.ts`. `src/routes/og/+server.ts` renders a real PNG per request via satori + resvg, using the bundled `static/fonts/Roboto-Bold.woff` (OFL-licensed, see `static/fonts/Roboto-OFL.txt`). `static/llms.txt` gives AI agents/IDE tools a short, structured summary of the project.

## Testing

- **Unit/component** (`npm run test:unit`): Vitest. `src/lib/schemas.test.ts` (pure validation logic) and `src/lib/components/ui/table.svelte.test.ts` (sort behavior, via vitest-browser-svelte) are the examples.
- **E2E** (`npm run test:e2e`): Playwright, `workers: 1` on purpose: Spring rate-limits `/auth/login` and `/auth/register` to 5 req/min/IP, so parallel workers would trip that limit and flake unrelated tests.
  - `tests/i18n.e2e.ts`: switches locale via the header, checks translated content and the URL prefix
  - `tests/auth.e2e.ts`: client-side validation and failed-login-toast always run (no backend needed); register/login-with-seeded-user run only when `E2E_TEST_EMAIL`/`E2E_TEST_PASSWORD` are set (see CI job below)
  - `tests/notes.e2e.ts`: create/edit/delete a note, gated the same way
  - `playwright.config.ts` reuses an already-running dev server locally (`reuseExistingServer`) or builds+starts one itself in CI

To run the gated tests locally: start back-template-spring, register a user, verify it (dev mode logs the verification link to the Spring console instead of emailing it), then `E2E_TEST_EMAIL=... E2E_TEST_PASSWORD=... npm run test:e2e`.

## CI/CD

`.github/workflows/ci.yml` runs three jobs on every push/PR:

1. **build**: `npm ci`, `npm audit`, lint, `svelte-check`, unit tests, `npm run build`
2. **docker**: builds the production image (`docker/build-push-action`, no push) to catch Dockerfile breakage early
3. **e2e**: checks out `back-template-spring` alongside this repo, brings it up via its own `docker compose`, registers+SQL-verifies a test user, then runs the full Playwright suite against a built-and-started app

Dependabot (`.github/dependabot.yml`) checks npm, GitHub Actions, and the Dockerfile weekly.

## Docker

- `Dockerfile`: multi-stage (`deps` → `build` → `runtime`) on `node:22-alpine`, running as the image's built-in non-root `node` user. The runtime `npm ci` uses `--ignore-scripts` since the `prepare` (Husky) script has nothing to attach to in a container.
- `docker-compose.yml`: a single `app` service (no database here, back-template-spring owns its own Postgres), healthchecked via `/health`. `SPRING_API_URL` defaults to `http://host.docker.internal:8081` so it can reach a Spring container running via that repo's own compose file on the host.

## Scripts

| Script              | Purpose                      |
| ------------------- | ---------------------------- |
| `npm run dev`       | Start dev server             |
| `npm run build`     | Production build             |
| `npm run preview`   | Preview the production build |
| `npm run lint`      | Prettier check + ESLint      |
| `npm run format`    | Format with Prettier         |
| `npm run check`     | `svelte-check`               |
| `npm run test:unit` | Vitest (unit + component)    |
| `npm run test:e2e`  | Playwright E2E               |
| `npm test`          | `test:unit` then `test:e2e`  |

## Using this as a template

1. Click "Use this template" on GitHub
2. Update `package.json` name and this README
3. `cp .env.example .env`, set `SPRING_API_URL` to your backend
4. `npm install && npm run dev`
5. Delete `/notes` (route + `api/notes` proxy) once you've copied its pattern for your own first feature
6. Add/remove locales in `messages/` + `project.inlang/settings.json`'s `locales` array

## Design notes and gotchas

- **Paraglide's default strategy doesn't include `"url"`**: the `sv add paraglide` scaffold ships `strategy: ["cookie", "globalVariable", "baseLocale"]`, so visiting `/pt/login` renders in English until you add `"url"` to the strategy array in `vite.config.ts`. Caught by `tests/i18n.e2e.ts` while building this template; see that test if it ever regresses.
- **SvelteKit's default trailing-slash mode redirects `/pt/` → `/pt`**: `localizeHref('/', { locale: 'pt' })` returns `/pt/`; list the post-redirect canonical URL in `sitemap.xml` (already handled) and assert the non-slash form in tests.
- **A `<Button href={...}>` component, not `<a><Button/></a>`**: nesting an interactive `<button>` inside an `<a>` is invalid HTML and breaks Playwright's `getByRole` (two elements match the same accessible name). `src/lib/components/ui/button.svelte` renders an `<a>` when `href` is passed instead.
- **`novalidate` on every form**: native browser validation (e.g. `type="email"`) can block the `submit` event before `use:enhance`/superforms ever runs, so the app's own (translated, tested) validation messages never appear. Every form in this template sets `novalidate` and relies solely on the Zod schema.
- **Dynamic OG images need a real font file, and variable fonts don't work**: satori's font parser (`@shuding/opentype.js`) throws on a variable-font `fvar` table. `static/fonts/Roboto-Bold.woff` is a static (non-variable) weight, fetched once and cached in `src/routes/og/+server.ts` via the app's own `fetch('/fonts/...')` rather than a filesystem path: a hardcoded path breaks after `adapter-node` moves the build output.
- **Husky's `prepare` script breaks `npm ci --omit=dev` in Docker**: `husky` is itself a devDependency; the runtime stage's production install needs `--ignore-scripts` or the build fails with `husky: not found`.
