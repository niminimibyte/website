// Serves the static site, and passes /sb/* through to the Supabase project.
//
// Some Indian networks block *.supabase.co, so buyers on them couldn't sign in,
// see which box numbers are free, or pay. Going through noisymoves.com/sb/
// keeps everything on our own domain, which those networks don't block.
// Everything else is the static export in ./out, served as before.
const SUPABASE = "https://xfnmdnmhucqnycvrafvs.supabase.co";
const PREFIX = "/sb/";

const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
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
