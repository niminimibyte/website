import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Both values are public by design (Row Level Security protects the data), so
// the live project's values are the defaults. Build variables can override them.
// Never put a secret or service-role key here.
const PROJECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xfnmdnmhucqnycvrafvs.supabase.co";

/**
 * On the live site (and Cloudflare previews) every Supabase call goes through our own
 * domain at /sb/, which worker/index.js passes on to Supabase. Some Indian networks
 * block *.supabase.co outright, which broke sign-in, stock and payment for buyers on them.
 * Local development talks to Supabase directly.
 */
function supabaseUrl(): string {
  if (typeof window === "undefined") return PROJECT_URL;
  const host = window.location.hostname;
  if (host === "noisymoves.com" || host.endsWith(".noisymoves.com") || host.endsWith(".workers.dev")) {
    return `${window.location.origin}/sb`;
  }
  return PROJECT_URL;
}
const url = supabaseUrl();
// Keep the saved sign-in under the project's usual key, whichever address is used.
const storageKey = `sb-${new URL(PROJECT_URL).hostname.split(".")[0]}-auth-token`;
export const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_s0aK93A3xawWuJOqATEohw_GPyUmHNq";

let client: SupabaseClient | null = null;

export function isBackendConfigured(): boolean {
  return Boolean(url && anonKey);
}

export function supabase(): SupabaseClient {
  if (!url || !anonKey) throw new Error("Supabase is not configured yet.");
  client ??= createClient(url, anonKey, { auth: { persistSession: true, detectSessionInUrl: true, storageKey } });
  return client;
}

export function functionsUrl(name: string): string {
  return `${url}/functions/v1/${name}`;
}
