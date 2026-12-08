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

- Do not add OpenNext or `WORKER_SELF_REFERENCE`. The only Worker code is `worker/index.js`, which proxies `/sb/*` to Supabase (some Indian networks block `*.supabase.co`); everything else is served from the static export.
- Preserve the generic company design with no people imagery.
- Preserve the work email address: `nimisha@noisymoves.com`.
- Keep secrets, environment files, build output, and dependency directories uncommitted.
- Other agents or the user may be editing the repository. Do not modify, discard, or revert unrelated work.

## Media sources

Nimisha's photo and video albums are the source for all site media (gallery moments, product shots, anything new). Use these whenever content needs making:

- BLURT!: https://photos.app.goo.gl/RFCwi3r2hEpXkLns7
- 50 Shades of Blue: https://photos.app.goo.gl/HuG4CBkBxXTEzrJp7

These are Google Photos shared albums. Cloud agent sessions can't open Google Photos (the network blocks it), so ask Nimisha to copy what's needed into a Google Drive folder (readable through the Drive connector) or into a folder on her Mac that the session can reach. Pick only the strong moments: movement and expressions, not loud audio. Crop, trim and grade before adding, and keep clips silent by default.
