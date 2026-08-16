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
npm start
```

## Project decisions

- Use Next.js App Router with TypeScript.
- Load Inter through `next/font` with the same weights as the source site.
- Preserve the original markup structure and CSS behavior instead of redesigning components.
- Keep the hero and favicon under `public/assets` and retain their original public paths.
- Keep all in-page anchors and both `mailto:nimisha@noisymoves.com` links unchanged.
