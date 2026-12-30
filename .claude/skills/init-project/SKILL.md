---
name: init-project
description: Initialize a new project from react-cf-template — create from template or use the current clone, rename the project, refresh metadata and dependencies, enable GitHub security, verify mattpocock-skills setup, run the gates, and push.
disable-model-invocation: true
---

# Initialize a project from react-cf-template

Run this in a clone created with `--template atlasman/react-cf-template`, or from an empty parent directory. All project conventions (pnpm only, public-repo leak rules, required gates) live in `AGENTS.md`; follow them throughout.

## 1. Confirm inputs

Inspect `git remote -v`, `package.json`, and the current directory name first. If the current repo is `atlasman/react-cf-template` itself, stop and confirm the user means to change the template, not derive a project.

Use AskUserQuestion to confirm:

- **Mode** — `use current clone` when the cwd is already a template-derived repo; otherwise `create from template`.
- **Project name** — must match `^[a-z0-9][a-z0-9-]*$` (Cloudflare Worker naming: lowercase letters, digits, hyphens; no underscores or uppercase). Offer the current folder or target repo name as the recommended option; the user can type another name via Other.
- **Local parent path** (create mode only) — default `~/workspace`.
- **Visibility** (create mode only) — `public` recommended; `private` allowed.
- **mattpocock-skills** — verify per-repo setup now (recommended) or skip.

Done when: mode, valid project name, path and visibility (create mode), and the skills choice are confirmed.

## 2. Create and enter the project

Create mode only. If `<parent>/<name>` already exists and is non-empty, stop and ask for another path.

```bash
cd <parent>
gh repo create <name> --template atlasman/react-cf-template --public --description "<description>" --clone
cd <parent>/<name>
```

Use `--private` instead of `--public` when the user chose private.

Then run `pnpm install` in both modes.

Done when: the cwd is the new repo root, `git remote -v` points at the new repository, and `pnpm install` succeeded.

## 3. Replace template identity

Find every occurrence with `rg -n 'react-cf-template'`, then update:

- `package.json` — `name`
- `cloudflare.config.ts` — `worker.name`
- `index.html` — `<title>` and meta description
- `src/App.tsx` — page copy
- `src/App.test.ts` — assertions (they reference the old name)
- `README.md` — rewrite for the new project
- `AGENTS.md` — title and project-name mentions

Keep `atlasman/react-cf-template` only where the user wants to credit template provenance.

Done when: `rg -n 'react-cf-template'` shows no stale references in code or config (only intentional provenance, if any).

## 4. Refresh metadata and dependencies

- `cloudflare.config.ts` — set `compatibilityDate` to today's date (`YYYY-MM-DD`).
- `LICENSE` — set the current year and copyright holder from `git config user.name`.
- Update dependencies through pnpm, never by hand-editing versions: `pnpm update --latest`.
- If an upgrade breaks a gate, fix the breakage. If it cannot be fixed within scope, revert that upgrade (`git checkout -- package.json pnpm-lock.yaml`) and report it rather than weakening checks.

Done when: the date and license are current, the lockfile matches `package.json`, and no version was hand-written.

## 5. GitHub security and identity

Set the repo-local noreply commit email:

```bash
git config user.email "$(gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"')"
```

Enable Dependabot alerts and security updates for the new repo:

```bash
gh api -X PUT "repos/{owner}/{repo}/vulnerability-alerts"
gh api -X PUT "repos/{owner}/{repo}/automated-security-fixes"
```

Confirm `gh api repos/{owner}/{repo} --jq '.security_and_analysis'` shows `secret_scanning` and `secret_scanning_push_protection` enabled. Create the triage labels listed in `docs/agents/triage-labels.md` that the repo lacks (use `gh label list` to check, then `gh label create <label>`).

Done when: the noreply email is set, both security API calls succeeded, scanning settings are confirmed, and all five triage labels exist.

## 6. Verify mattpocock-skills setup

The template already ships the per-repo setup: `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`, `docs/agents/domain.md`, and the `## Agent skills` block in `AGENTS.md`. Verify all four are present and keep them intact.

If any is missing, or the user wants a different issue tracker than GitHub, invoke the `mattpocock-skills:setup-matt-pocock-skills` skill and follow it.

Done when: the setup files are verified present, or the setup skill has completed.

## 7. Run the gates

Run in this order and require exit 0 for each:

```bash
pnpm run fmt
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
```

Fix every failure. Keep the checks intact: leave `tsconfig.json` strictness, lint rules, and test assertions unchanged to make a gate pass. Optionally run `pnpm exec cf deploy --dry-run` to validate the Worker config without credentials.

Done when: all five commands exit 0.

## 8. Commit, push, and report

```bash
git add -A
git commit -m "chore(init): initialize <name> from react-cf-template" \
  -m "Initialize <name> from react-cf-template.

- Set cloudflare.config.ts compatibilityDate to today
- Configure repo-local commit identity and GitHub security settings
- Install dependencies with pnpm and build-script approvals
- Pass all required checks (fmt, lint, typecheck, test, build)"
git push -u origin main
```

Report to the user: repository URL, local path, installed dependency versions, gate results, GitHub security settings, and skills setup status. Confirm `git status` is clean and `main` tracks `origin/main`.

Done when: the new commit is pushed and the report is delivered.

## Guardrails

- Apply the leak-prevention rules in `AGENTS.md` (`## Public repository and leak prevention`): never commit `.dev.vars`, `.env*`, tokens, account IDs, or keys; keep secrets out of `VITE_*` variables.
- Keep `cloudflare.config.ts` as the only Worker config; do not add `wrangler.jsonc`.
- Leave existing pushed git history untouched unless the user explicitly asks to rewrite it.
