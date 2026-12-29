# Next.js 16.5.3 upgrade

<!-- next-upgrade: latest; path="." -->

Status: done

## Goal

Upgrade Next.js from 16.4.2 to exactly 16.5.3 and keep
`experimental.agentUpgrade` set to `"latest"` (already configured).

## Scope

Update the pinned dependency, its lockfile and the documented installed version.
Preserve all other dependency pins and configuration. Do not adopt Future Defaults
or run codemods.

## Duplicate checks

- No equivalent work in local or remote branches, commits, stashes or worktrees.
- `gh pr list --state open`: no open PRs, before and after the upgrade.

## Verification

- `pnpm add --save-exact next@16.5.3` and `pnpm install --frozen-lockfile`: passed.
- `pnpm exec next --version`: `Next.js v16.5.3`.
- `pnpm lint`: passed, 530 files (one existing info in `row-focus.ts`).
- `pnpm exec next typegen`, then `pnpm typecheck`: passed.
- `pnpm test`: 109 files and 1,752 tests passed; none skipped, including DB tests.
  A first run failed because the local Postgres was not running.
- `pnpm build`: passed. A first run failed because the shell had inherited
  `NODE_ENV=development`; the passing run had it unset.
- Production server, throwaway local user: 12 protected pages in `en` and `de`
  returned 200, trade export 200. Without a session: export and cron 401.
- Browser: dashboard → decline setup guide → save plan → journal → analytics →
  progress → new trade form → German dashboard. No console messages. The
  throwaway user was deleted through the app's own delete-user endpoint.
- `next dev`: starts; home and login 200, dashboard redirects without a session.
- Ran on Node.js 26.14.0; the documented Node.js 24 runtime was not exercised.

## Review

- Direct dependency changes are limited to Next.js. Transitive changes are its own
  packages, the new `@next/safe-image-optimization`, sharp/libvips,
  `@swc/helpers`, `semver` and `baseline-browser-mapping`.
- `next dev` 16.5 adds a managed `nextjs-agent-upgrade` block to `AGENTS.md` while
  `agentUpgrade` is enabled, and re-creates it when removed.
