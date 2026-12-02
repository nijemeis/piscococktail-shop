"use client";

import { useState, useTransition } from "react";
import { subscribeNewsletter } from "@/app/actions/newsletter";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await subscribeNewsletter(email);
          setMsg(r.ok ? { ok: true, text: "Dank je! Je staat op de lijst." } : { ok: false, text: r.error });
          if (r.ok) setEmail("");
        });
      }}
    >
      <label htmlFor="nl-email" className="sr-only">E-mailadres</label>
      <input id="nl-email" type="email" required className="input-pill" placeholder="jouw@email.nl" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      <button type="submit" className="btn btn-dark" disabled={pending}>{pending ? "Even geduld…" : "Inschrijven"}</button>
      {msg && <p className="msg" role="status" style={{ color: msg.ok ? "var(--ok)" : "var(--red)" }}>{msg.text}</p>}
    </form>
  );
}
