"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { isBackendConfigured, supabase } from "./supabase";

/** The signed-in customer, if any. `undefined` while loading. */
export function useSession(): Session | null | undefined {
  const [session, setSession] = useState<Session | null | undefined>(() => (isBackendConfigured() ? undefined : null));
  useEffect(() => {
    if (!isBackendConfigured()) return;
    const db = supabase();
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}

/** Emails a 6-digit sign-in code. Creates the customer account on first use. */
export async function sendCode(email: string): Promise<string | null> {
  const { error } = await supabase().auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true } });
  if (!error) return null;
  if (/rate|seconds/i.test(error.message)) return "Please wait a minute before asking for another code.";
  return "We couldn't send a code to that email. Please check it and try again.";
}

export async function verifyCode(email: string, code: string): Promise<string | null> {
  const { error } = await supabase().auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" });
  return error ? "That code didn't work. Check the latest email from us, or ask for a new code." : null;
}

export async function signOut() {
  await supabase().auth.signOut();
}
