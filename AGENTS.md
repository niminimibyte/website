# Noisy Moves Website Agent Guide

## Project

- Use Next.js App Router with TypeScript.
- Keep the site as a fully static export: `output: "export"` and `images.unoptimized` must remain enabled.
- Cloudflare Workers Static Assets serves `./out` through `wrangler.jsonc`; the Worker name is `website`.
- Deployments are push-based from the GitHub repository `niminimibyte/website`. Pushing `main` automatically triggers Cloudflare.

## Workflow

1. Edit only the files required for the task.
2. If dependencies changed, run a clean npm install.
3. Run `npm run lint`.
4. Run `npm run build`.
5. For deployment or configuration changes, run `npm run deploy -- --dry-run`.
6. Commit the intended changes.
7. Push to `main` to deploy.

Do not run a live Wrangler deployment manually unless the user explicitly requests it.

## Constraints

- Do not add OpenNext or `WORKER_SELF_REFERENCE`; this static site needs no server bindings.
- Preserve the generic company design with no people imagery.
- Preserve the work email address: `nimisha@noisymoves.com`.
- Keep secrets, environment files, build output, and dependency directories uncommitted.
- Other agents or the user may be editing the repository. Do not modify, discard, or revert unrelated work.
