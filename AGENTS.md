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

## Public repository and leak prevention

This repository and every project derived from this template are **public**. Treat everything committed—code, config, docs, tests, fixtures, commit messages, issues, PRs, and handoff docs—as permanently public. Git history is public and may already be cloned, cached, or forked; assume it cannot be reliably scrubbed.

- **Never commit secrets or credentials**: API tokens (e.g. `CLOUDFLARE_API_TOKEN`), private keys, passwords, cookies/session data, OAuth client secrets, database connection strings, `.npmrc` auth tokens, or SSH keys.
- **Never hardcode identifiers or private context**: no real Cloudflare resource IDs or account IDs (set `CLOUDFLARE_ACCOUNT_ID` in the environment instead of `accountId` in `cloudflare.config.ts`), internal hostnames, private URLs, customer/user data, or real data in tests and fixtures (use fakes and placeholders).
- **Client bundles are public**: Vite inlines `import.meta.env.VITE_*` values into the shipped JavaScript. Never give a secret a `VITE_` prefix and never import secret values into anything under `src/`. Only values safe for anyone to read belong in client env vars.
- **Cloudflare secrets**: declare secret bindings in `cloudflare.config.ts` with `bindings.secret()`, keep local values in `.dev.vars`, and pass production values with `cf deploy --secrets-file` or CI secrets. Never hardcode secrets in source.
- **Never commit ignored files**: `.dev.vars*`, `.env*` (except `.env.example`, which holds placeholders only), `.claude/settings.local.json`, `.idea/`, `.vscode/*` (except `extensions.json`), `.cloudflare/`, `.wrangler/`, `dist/`, `coverage/`, and `node_modules/` are git-ignored. Do not bypass `.gitignore` with `git add -f`.
- **Handoff docs are public too**: files in `docs/handoffs/` are committed like any other document. Scrub credentials, internal links, and private context before writing them.
- **Commit identity**: for public repos, prefer a GitHub noreply email or a project alias as the git author rather than a personal email address.
- **Before every commit / push**: review `git status` and `git diff --cached`, and confirm no secret or private value is staged. GitHub secret scanning and push protection are a backstop, not a substitute for review.
- **If a secret is ever committed or pushed**: rotate/revoke it immediately. Removing it from commits or rewriting history is secondary—the exposed credential must be treated as compromised because public history may already be copied.

### GitHub settings for derived public projects

After creating a project from this template, verify these settings (public repos get secret scanning and push protection by default):

```bash
# Enable Dependabot vulnerability alerts and security updates
gh api -X PUT "repos/{owner}/{repo}/vulnerability-alerts"
gh api -X PUT "repos/{owner}/{repo}/automated-security-fixes"
```

Also confirm in GitHub Settings → Code security: secret scanning, push protection, Dependabot alerts, and Dependabot security updates are enabled; Actions default workflow permissions are read-only; and there are no unnecessary collaborators, deploy keys, or webhooks. Store CI credentials only in GitHub Actions secrets.

## Mobile-first UI

- Design for small screens first; enhance at `sm:`, `md:`, `lg:` breakpoints.
- Use `min-h-dvh` (not `min-h-screen`) so layouts fit mobile browser chrome.
- Keep touch targets at least 44px, avoid horizontal overflow, and include the viewport meta tag in `index.html`.
- Never show secrets or privileged data in client-side code.

## Commit messages

- Every commit message must follow [Conventional Commits](https://www.conventionalcommits.org/): `<type>(<scope>): <description>`.
- Both `type` and `scope` are **mandatory** — never omit the scope, even for `docs`, `chore`, or `ci`.
  - Allowed `type` values: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
  - `scope` = short lowercase name of the affected area (e.g. `app`, `ui`, `worker`, `config`, `deps`, `docs`, `ci`).
- The `description` is a concise imperative summary in the subject line.
- The commit **body is mandatory** and must describe the change in detail: what changed, why it changed, and any notable implementation or migration notes. Separate the body from the subject with a blank line.
- Example:

  ```text
  feat(ui): add responsive navigation bar

  Add a mobile-first navigation component with a collapsible menu. The bar
  adapts at `md:` to a horizontal layout, keeps touch targets at 44px, and
  is covered by a renderToStaticMarkup test.

  Refactor App to host the new navigation and update the existing snapshot.
  ```

## Handoffs and relay prompts

- All handoff documents and relay prompts (交接 / 接力 prompt) must be placed in the current project's `docs/handoffs/` directory. Do not put them elsewhere in the repo.
- Every relay prompt filename must include the exact date and time to the minute, using the format `YYYY-mm-dd-HH-ii-{filename}.md`:
  - `YYYY` = year, `mm` = month, `dd` = day of month, `HH` = 24-hour hour, `ii` = minute (two digits each, zero-padded)
  - `{filename}` = short kebab-case description of the handoff
  - Example: `2026-12-30-11-24-fixed-bug.md`
- Use the current local time at the moment of writing; do not round or omit the minutes.

## Project layout

- `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/App.test.ts`
- `cloudflare.config.ts` — Cloudflare Worker configuration
- `vite.config.ts`, `vitest.config.ts`, `tsconfig.json`
- `pnpm-workspace.yaml` — pnpm build-script approvals
- `.github/dependabot.yml` — weekly dependency update checks
- `docs/agents/` — per-repo configuration for the engineering skills
- `docs/handoffs/` — handoff and relay prompt documents (minute-precision filenames)
- `.claude/skills/init-project/` — `/init-project` skill that initializes a new project derived from this template

## Agent skills

### Issue tracker

Issues live in GitHub Issues, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default canonical labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
