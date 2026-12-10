"use client";

import { useState, type FormEvent } from "react";
import { track } from "@/lib/analytics";
import { supabase } from "@/lib/supabase";

/** A one-line waitlist for game No. 03. Emails go to the waitlist table through join_waitlist(). */
export default function Waitlist() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("sending");
    const { error } = await supabase().rpc("join_waitlist", { p_email: email.trim() });
    if (!error) track("waitlist_joined");
    setState(error ? "error" : "done");
  };

  if (state === "done") return <p className="wl-done" role="status">You&apos;re on the list. We&apos;ll reach out when it drops.</p>;

  return (
    <form className="wl" onSubmit={submit}>
      <label htmlFor="wl-email" className="wl-label">Want to know more? Drop your email and we&apos;ll reach out when the game drops.</label>
      <div className="wl-row">
        <input id="wl-email" type="email" required autoComplete="email" placeholder="you@example.com" value={email}
          onChange={(e) => { setEmail(e.target.value); if (state === "error") setState("idle"); }} />
        <button type="submit" className="btn" disabled={state === "sending"}>{state === "sending" ? "Adding…" : "Keep me posted"}</button>
      </div>
      {state === "error" && <p className="wl-error" role="alert">That didn&apos;t go through. Check the email and try again.</p>}
    </form>
  );
}
