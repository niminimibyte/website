import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Both values are public by design (Row Level Security protects the data).
// Set them in Cloudflare's build settings; never put the service-role key here.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

export function isBackendConfigured(): boolean {
  return Boolean(url && anonKey);
}

export function supabase(): SupabaseClient {
  if (!url || !anonKey) throw new Error("Supabase is not configured yet.");
  client ??= createClient(url, anonKey, { auth: { persistSession: true, detectSessionInUrl: true } });
  return client;
}

export function functionsUrl(name: string): string {
  return `${url}/functions/v1/${name}`;
}
