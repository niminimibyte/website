// Serves the static site, and passes two paths through to outside services:
//
// /sb/*      -> the Supabase project. Some Indian networks block *.supabase.co,
//               so buyers on them couldn't sign in, see which box numbers are
//               free, or pay. Going through noisymoves.com/sb/ keeps everything
//               on our own domain, which those networks don't block.
// /ingest/*  -> PostHog analytics, for the same reason, and so ad blockers
//               don't leave holes in the numbers.
//
// Everything else is the static export in ./out, served as before.
const SUPABASE = "https://xfnmdnmhucqnycvrafvs.supabase.co";
const PREFIX = "/sb/";

// Must match NEXT_PUBLIC_POSTHOG_REGION ("us" unless the account is in the EU).
const POSTHOG_REGION = "us";
const POSTHOG_API = `https://${POSTHOG_REGION}.i.posthog.com`;
const POSTHOG_ASSETS = `https://${POSTHOG_REGION}-assets.i.posthog.com`;
const INGEST = "/ingest/";

async function posthog(request, url, ctx) {
  const path = url.pathname.slice(INGEST.length - 1);
  const isAsset = path.startsWith("/static/") || path.startsWith("/array/");
  const target = (isAsset ? POSTHOG_ASSETS : POSTHOG_API) + path + url.search;

  if (isAsset) {
    const cache = caches.default;
    const hit = await cache.match(request);
    if (hit) return hit;
    const res = await fetch(target);
    if (res.ok) ctx.waitUntil(cache.put(request, res.clone()));
    return res;
  }

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("cookie");
  for (const h of [...headers.keys()]) if (h.startsWith("cf-")) headers.delete(h);
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) headers.set("x-forwarded-for", ip); // so visitor cities are right
  return fetch(target, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer(),
  });
}

const worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith(INGEST)) return posthog(request, url, ctx);
    if (!url.pathname.startsWith(PREFIX)) return env.ASSETS.fetch(request);

    const target = SUPABASE + url.pathname.slice(PREFIX.length - 1) + url.search;
    const headers = new Headers(request.headers);
    headers.delete("host");
    for (const h of [...headers.keys()]) if (h.startsWith("cf-")) headers.delete(h);
    // Same request, new address. This also carries realtime websocket upgrades.
    return fetch(new Request(target, {
      method: request.method,
      headers,
      body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
      redirect: "manual",
    }));
  },
};

export default worker;
