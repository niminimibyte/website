# Noisy Moves Next.js Site

App Router conversion of the Noisy Moves static site. The conversion preserves the source site's copy, responsive layout, visual styling, anchors, contact links, metadata, hero artwork, and favicon.

## Run locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Production build

```bash
npm run build
```

The static production site is generated in `out/`.

## Cloudflare Workers

The project deploys as Cloudflare Workers Static Assets, without a server-side
Worker or OpenNext service bindings.

```bash
npm run build
npm run deploy
```

## Project decisions

- Use Next.js App Router with TypeScript.
- Load Inter through `next/font` with the same weights as the source site.
- Preserve the original markup structure and CSS behavior instead of redesigning components.
- Keep the hero and favicon under `public/assets` and retain their original public paths.
- Keep all in-page anchors and both `mailto:nimisha@noisymoves.com` links unchanged.
- Export the site as static files because it does not use server-side Next.js features.
