# react-cf-template

A minimal, modern starter template for building single-page applications with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS 4**, and **Cloudflare Workers** (static assets).

## Tech stack

- [React 19](https://react.dev/) + TypeScript (strict mode)
- [Vite](https://vite.dev/) with `@vitejs/plugin-react` and `@cloudflare/vite-plugin`
- [Tailwind CSS 4](https://tailwindcss.com/) via `@tailwindcss/vite`
- [Cloudflare Workers](https://workers.cloudflare.com/) static assets with SPA fallback (`cloudflare.config.ts`)
- [Vitest](https://vitest.dev/) for unit tests, [oxlint](https://oxc.rs/) for linting, [oxfmt](https://oxc.rs/) for formatting
- `pnpm` only (enforced via `only-allow`)

## Create a new project from this template

```bash
gh repo create my-app --template atlasman/react-cf-template --public --clone
cd my-app
```

Then either:

- In Claude Code, run `/init-project` — the project skill at `.claude/skills/init-project/SKILL.md` creates the repo if needed and automates renaming, metadata, dependency refresh, GitHub security settings, mattpocock-skills verification, the gates, and the first push; or
- Run `pnpm install` and work through the replacement checklist below by hand.

## Commands

| Command              | Description                                |
| -------------------- | ------------------------------------------ |
| `pnpm run dev`       | Start the Vite dev server (exposed on LAN) |
| `pnpm run build`     | Type-check and build for production        |
| `pnpm run preview`   | Preview the production build locally       |
| `pnpm run deploy`    | Build and deploy to Cloudflare Workers     |
| `pnpm run typecheck` | Run `tsc --noEmit`                         |
| `pnpm run lint`      | Lint with oxlint                           |
| `pnpm run fmt`       | Format with oxfmt                          |
| `pnpm run test`      | Run unit tests with Vitest                 |

## New project checklist

After creating a project from this template, replace or update:

1. **Project name** — `react-cf-template` appears in:
   - `package.json` (`name`)
   - `cloudflare.config.ts` (`worker.name`) — Cloudflare Worker names must be lowercase, may contain digits and hyphens, and **cannot** contain underscores or uppercase letters
   - `index.html` (`<title>` and meta description)
   - `src/App.tsx` (page copy)
   - `README.md` and `AGENTS.md`
2. **`compatibilityDate`** — set it in `cloudflare.config.ts` to the date you create the new project (`YYYY-MM-DD`).
3. **`LICENSE`** — update the copyright year and holder.
4. **Git remote** — the new repo created by `gh repo create --template` already points to `origin`; remove any template-specific metadata if present.
5. **Cloudflare auth** — run `cf auth login` (or set `CLOUDFLARE_API_TOKEN`) before the first deploy. Keep the account ID in the `CLOUDFLARE_ACCOUNT_ID` environment variable rather than committing `accountId` to `cloudflare.config.ts`.
6. **Public repo security** — this template and its derived projects are public: never commit secrets (`.dev.vars`, `.env*`, tokens, account IDs, keys), never put secrets in `VITE_*` env vars, and enable GitHub secret scanning, push protection, and Dependabot security updates:

   ```bash
   gh api -X PUT "repos/{owner}/{repo}/vulnerability-alerts"
   gh api -X PUT "repos/{owner}/{repo}/automated-security-fixes"
   ```

   See the "Public repository and leak prevention" section in [`AGENTS.md`](./AGENTS.md) for the full rules.

## Configuration notes

- `cloudflare.config.ts` is the single source of truth for the Worker (name, compatibility date, asset routing). The Cloudflare Vite plugin 2.x reads this file rather than `wrangler.jsonc`; SPA routing is configured through `assets.notFoundHandling: "single-page-application"`, and the asset directory is automatically the Vite client build output.
- Tailwind CSS 4 is configured CSS-first in `src/index.css` (`@import "tailwindcss";`). There is no `tailwind.config.js`.

## License

[MIT](./LICENSE)
