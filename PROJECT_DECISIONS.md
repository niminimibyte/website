# Project Decisions

## 2026-08-16: Static site conversion

### Request

Convert the approved static Noisy Moves site into a production-quality Next.js application while leaving the source site unchanged.

### Preferences and decisions

- Preserve the approved visual design, wording, responsive behavior, metadata, email links, and local assets.
- Use a straightforward current Next.js App Router structure with TypeScript where useful.
- Avoid unnecessary dependencies and keep the page server-rendered because it has no interactive application state.
- Save the finished project in the `Documents/noisy moves/website` folder.
- Include local development and production build instructions.
- Verify the result with available lint, type, build, and rendered viewport checks.

### Implementation rationale

- The single-page site maps cleanly to `app/page.tsx` and `app/layout.tsx`; additional routing or component layers would add structure without reducing complexity.
- The hero uses Next.js image optimization and the Inter typeface uses `next/font`, preserving the approved presentation while improving production delivery.
- Next.js was upgraded to `16.3.1` with matching React `19.2.8` dependencies after the initial version was flagged for a published security issue.
- The deployment origin is set to `https://noisymoves.com` for correct social sharing metadata.

## 2026-08-16: Public GitHub repository

### Request

Rename the project folder to `website` and publish the project as a public GitHub repository.

### Preferences and decisions

- Use `website` as both the local folder name and GitHub repository name.
- Publish under the authenticated GitHub account `niminimibyte`.
- Keep the repository public.
- Exclude local system files, generated build output, dependencies, and environment files.
- Preserve the public-facing work email while excluding private personal information and local filesystem paths.

## 2026-08-17: Cloudflare Workers deployment fix

### Request

Fix the failed Cloudflare Workers deployment and push the correction.

### Decision

- Keep the Cloudflare Worker name aligned with the repository name: `website`.
- Deploy the site as Workers Static Assets from Next.js's `out/` export.
- Avoid OpenNext and Worker service bindings because the website is fully static.
- Keep Cloudflare's existing `npm run build` build command and `npx wrangler deploy` deploy command compatible with the repository.

## 2026-08-17: Editorial website redesign

### Request

Redesign the Noisy Moves website using `https://agency-woad-two.vercel.app/` as visual and motion inspiration while preserving the approved company information and contact details.

### Preferences and decisions

- Treat the reference as inspiration for pacing, editorial scale, full-screen navigation, and motion rather than copying its branding or content.
- Present Noisy Moves as a credible game manufacturing company, not as a campaign for one specific party game.
- Preserve the existing approved company copy and both `nimisha@noisymoves.com` contact links.
- Use product-development and manufacturing imagery without people, hands, faces, crowds, logos, or readable game text.
- Keep the palette restrained, with an ink-and-white foundation and controlled blue, lime, and coral accents.
- Use a cinematic opening, oversized typography, full-width editorial sections, animated marquees, scroll reveals, and an accessible full-screen menu.
- Keep this redesign in an isolated local working copy for review. Do not commit or push it until explicit approval is given.
