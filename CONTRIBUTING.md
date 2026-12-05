# Contributing & Git Workflow

## Branching Strategy

Never push unverified work directly to `main`. All changes should be developed on focused branches and verified locally before merging:

- `main`: Production branch (auto-deploys to Vercel)
- `dev`: Integration branch for testing completed features together before release
- `feat/<feature-name>`: New user-facing features (e.g., `feat/responsive-ui`)
- `fix/<bug-name>`: Bug fixes and hotfixes
- `chore/<task-name>`: Refactoring, linting, documentation, and tooling updates

## Commit Conventions

Use [Conventional Commits](https://www.conventionalcommits.org/) for clear release history:

- `feat:` New capabilities or UI features
- `fix:` Bug fixes
- `refactor:` Code restructuring without changing behavior
- `docs:` Documentation updates (`README.md`, `CONTRIBUTING.md`)
- `chore:` Maintenance, dependencies, lint/typecheck configuration

## Pre-Merge Verification

Before merging any branch into `dev` or `main`, run the full verification suite cleanly with zero errors:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Security Hygiene

- Keep `GEMINI_API_KEY` and any server credentials strictly in `.env.local` (gitignored) or Vercel Project Environment Variables.
- Never expose secrets with `NEXT_PUBLIC_` prefixes or import server-only credentials inside `"use client"` components.
