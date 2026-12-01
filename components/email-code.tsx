"use client";

import { useState } from "react";
import { sendCode, verifyCode } from "@/lib/auth";

/** Sign in with a 6-digit code sent by email. Confirms the email is real, and links orders to the buyer. */
export default function EmailCode({ intro, onDone }: { intro?: string; onDone?: () => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setBusy(true); setError(null);
    const err = await sendCode(email);
    setBusy(false);
    if (err) setError(err); else { setSent(true); setCode(""); }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    const err = await verifyCode(email, code);
    setBusy(false);
    if (err) setError(err); else onDone?.();
  };

  return (
    <div className="email-code">
      {!sent ? (
        <form onSubmit={send}>
          {intro && <p className="email-code-intro">{intro}</p>}
          <label>Email
            <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          {error && <p className="checkout-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-wide" disabled={busy}>{busy ? "Sending…" : "Email me a code"}</button>
        </form>
      ) : (
        <form onSubmit={verify}>
          <p className="email-code-intro">We&apos;ve sent a 6-digit code to <strong>{email}</strong>. It can take a minute to arrive, so check spam too.</p>
          <label>Code
            <input
              required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6}
              className="code-input" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            />
          </label>
          {error && <p className="checkout-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-wide" disabled={busy || code.length !== 6}>{busy ? "Checking…" : "Confirm"}</button>
          <p className="cart-note">
            <button type="button" className="btn-plain" onClick={() => send()} disabled={busy}>Send a new code</button>
            {" · "}
            <button type="button" className="btn-plain" onClick={() => { setSent(false); setError(null); }}>Use a different email</button>
          </p>
        </form>
      )}
    </div>
  );
}
