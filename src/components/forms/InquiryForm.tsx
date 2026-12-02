"use client";

import { useActionState } from "react";
import { sendInquiry, type InquiryState } from "@/app/actions/inquiry";

export function InquiryForm({ kind }: { kind: "contact" | "horeca" }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(sendInquiry, null);
  if (state?.ok) {
    return <p className="notice notice-ok" role="status">Dank je wel! We hebben je bericht ontvangen en reageren meestal binnen één werkdag.</p>;
  }
  return (
    <form action={action} className="f-grid">
      <input type="hidden" name="kind" value={kind} />
      <div aria-hidden="true" style={{ position: "absolute", left: -9999 }}><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {state?.error && <p className="notice notice-err" role="alert">{state.error}</p>}
      <div className="f-2">
        <label className="f-field"><span>Naam</span><input className="f-input" name="name" required autoComplete="name" /></label>
        <label className="f-field"><span>{kind === "horeca" ? "Bedrijf" : "Bedrijf (optioneel)"}</span><input className="f-input" name="company" required={kind === "horeca"} autoComplete="organization" /></label>
      </div>
      <div className="f-2">
        <label className="f-field"><span>E-mailadres</span><input className="f-input" name="email" type="email" required autoComplete="email" /></label>
        <label className="f-field"><span>Telefoon (optioneel)</span><input className="f-input" name="phone" type="tel" autoComplete="tel" /></label>
      </div>
      <label className="f-field">
        <span>{kind === "horeca" ? "Wat zoek je? (optioneel)" : "Bericht"}</span>
        <textarea className="f-textarea" name="message" rows={5} required={kind === "contact"} placeholder={kind === "horeca" ? "Bijvoorbeeld: cocktailbar in Utrecht, zoeken een pisco voor onze Pisco Sour" : ""} />
      </label>
      <button type="submit" className="btn cta" disabled={pending} style={{ justifySelf: "start" }}>{pending ? "Versturen…" : kind === "horeca" ? "Vraag prijslijst aan" : "Verstuur bericht"}</button>
    </form>
  );
}
