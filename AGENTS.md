# AGENTS.md

This file is the single source of truth for project conventions, guardrails, and commands. Edit rules here only; `CLAUDE.md` just imports this file.

## Package manager

- Use **pnpm only**. `preinstall` runs `npx only-allow pnpm`, so npm/yarn installs fail by design.
- Never hand-write dependency versions in `package.json`. Install dependencies with `pnpm add <pkg>` or `pnpm add -D <pkg>` so the latest stable versions and the lockfile stay consistent.
- Keep `pnpm-lock.yaml` committed. Approve any new build scripts deliberately (`pnpm approve-builds <pkg>`), which records them in `pnpm-workspace.yaml` under `allowBuilds`.

## Commands

| Command              | Purpose                                |
| -------------------- | -------------------------------------- |
| `pnpm run dev`       | Start Vite dev server (`vite --host`)  |
| `pnpm run build`     | Type-check and build for production    |
| `pnpm run preview`   | Preview the production build           |
| `pnpm run deploy`    | Build and deploy to Cloudflare Workers |
| `pnpm run typecheck` | Type-check only (`tsc --noEmit`)       |
| `pnpm run lint`      | Lint with oxlint                       |
| `pnpm run fmt`       | Format with oxfmt (writes in place)    |
| `pnpm run test`      | Run Vitest once                        |

## Required checks before committing

Run all of these and fix every error before any commit or push:

1. `pnpm run fmt`
2. `pnpm run lint`
3. `pnpm run typecheck`
4. `pnpm run test`
5. `pnpm run build`

## React 19

- Target React 19. Do **not** use `forwardRef`; pass `ref` as a regular prop (function components accept `ref` directly).
- Use function components and hooks. Keep components small and colocated with their tests.
- Tests render with `react-dom/server` (`renderToStaticMarkup`) or `vitest`; the test environment is `node`.

## TypeScript

- Strict mode is mandatory: `strict: true` and `noUncheckedIndexedAccess: true`, plus `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, and `isolatedModules`.
- Do not weaken these compiler options to silence errors. Handle `undefined` from indexed access explicitly.
- Use `import type` for type-only imports.

## Tailwind CSS 4

- Tailwind CSS 4 is integrated through `@tailwindcss/vite` and configured CSS-first in `src/index.css` with `@import "tailwindcss";`.
- There is **no** `tailwind.config.js`. Theme tokens and custom utilities belong in CSS (`@theme`, `@utility`).
- Write mobile-first utilities (`flex`, then `sm:`, `md:` overrides).

## Cloudflare Workers

- Configuration lives in `cloudflare.config.ts` (`defineConfig` from `cf/config`). This template is an assets-only Worker serving the Vite client build as an SPA (`assets.notFoundHandling: "single-page-application"`). Do not add a `wrangler.jsonc` — the Cloudflare Vite plugin 2.x does not read it.
- Worker names (`worker.name`) must be lowercase alphanumeric with hyphens; underscores and uppercase letters are rejected.
- Update `compatibilityDate` when deriving a new project.
- Build and deploy with `cf` (`pnpm run deploy`). Sign in with `cf auth login` or set `CLOUDFLARE_API_TOKEN`. Do not create a `wrangler.jsonc` or mix Wrangler configuration/commands with `cf` in this project.
- When adding server-side Worker code (an `entrypoint`), respect V8 Isolate constraints:
  - No filesystem access, no native Node modules, no long-lived in-memory state between requests. Use Web-standard APIs and Cloudflare bindings (KV, D1, R2, Durable Objects, etc.).
  - Keep request handlers fast — CPU time and memory are strictly limited. Use `waitUntil` for background work.
  - No `eval`/dynamic code generation; isolate reuse means globals can leak across requests.
  - Worker module imports use `import * as entrypoint from "./src/index.ts" with { type: "cf-worker" }` and `@cloudflare/workers-types` provides runtime types.
- Secrets and configuration:
  - Never commit `.dev.vars`, `.env*`, tokens, or credentials (all are git-ignored).
  - Declare secrets as bindings in `cloudflare.config.ts` (`bindings.secret()`) and read them from `env`; use `.dev.vars` locally and `cf deploy --secrets-file` for production.
  - Never hardcode secret values in source code or client bundles. Anything shipped to the browser is public.

## Mobile-first UI

- Design for small screens first; enhance at `sm:`, `md:`, `lg:` breakpoints.
- Use `min-h-dvh` (not `min-h-screen`) so layouts fit mobile browser chrome.
- Keep touch targets at least 44px, avoid horizontal overflow, and include the viewport meta tag in `index.html`.
- Never show secrets or privileged data in client-side code.

## Handoffs and relay prompts

- All handoff documents and relay prompts (交接 / 接力 prompt) must be placed in `docs/handoffs/`. Do not put them elsewhere in the repo.
- Every relay prompt filename must include the exact date and time to the minute, using the format `YYYY-dd-mm-HH-ii-{name}.md`:
  - `YYYY` = year, `dd` = day of month, `mm` = month, `HH` = 24-hour hour, `ii` = minute (two digits each)
  - `{name}` = short kebab-case description of the handoff
  - Example: `2026-27-12-16-31-auth-refactor.md`
- Use the current local time at the moment of writing; do not round or omit the minutes.

## Project layout

- `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/App.test.ts`
- `cloudflare.config.ts` — Cloudflare Worker configuration
- `vite.config.ts`, `vitest.config.ts`, `tsconfig.json`
- `pnpm-workspace.yaml` — pnpm build-script approvals
- `.github/dependabot.yml` — weekly dependency update checks
- `docs/agents/` — per-repo configuration for the engineering skills
- `docs/handoffs/` — handoff and relay prompt documents (minute-precision filenames)

## Agent skills

### Issue tracker

Issues live in GitHub Issues, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default canonical labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
