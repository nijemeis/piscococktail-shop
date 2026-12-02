"use client";

import { useActionState } from "react";
import { lookupOrder, type LookupState } from "@/app/actions/order-lookup";

export function OrderLookupForm({ number = "" }: { number?: string }) {
  const [state, action, pending] = useActionState<LookupState, FormData>(lookupOrder, {});
  return (
    <form action={action} className="f-grid" key={state.tries ?? 0}>
      {state.error && <p className="notice notice-err" role="alert">{state.error}</p>}
      <label className="f-field"><span>Bestelnummer</span>
        <input className="f-input" name="number" required defaultValue={state.number ?? number} placeholder="PC-10001" autoComplete="off" autoCapitalize="characters" />
      </label>
      <label className="f-field"><span>E-mailadres</span>
        <input className="f-input" type="email" name="email" required autoComplete="email" placeholder="jouw@email.nl" defaultValue={state.email} />
      </label>
      <button type="submit" className="btn cta" disabled={pending}>{pending ? "Even zoeken…" : "Bekijk mijn bestelling"}</button>
    </form>
  );
}
