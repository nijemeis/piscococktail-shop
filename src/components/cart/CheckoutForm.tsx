"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { createCheckout } from "@/app/actions/checkout";
import { useCart } from "./CartProvider";
import { LineImage } from "./CartView";
import { money } from "@/lib/money";
import { Icon } from "@/components/Icons";

type Zone = { key: string; name: string; countries: string[]; rateCents: number; freeFromCents: number | null; transit: string };

const FIELDS = ["email", "phone", "firstName", "lastName", "company", "street", "houseNo", "postcode", "city", "country", "customerNote"] as const;
type FieldKey = (typeof FIELDS)[number];

export function CheckoutForm({ zones, countries, collect, mock }: { zones: Zone[]; countries: { code: string; name: string }[]; collect: string | null; mock: boolean }) {
  const { lines, subtotalCents, hydrated, clear } = useCart();
  const [values, setValues] = useState<Record<FieldKey, string>>({ email: "", phone: "", firstName: "", lastName: "", company: "", street: "", houseNo: "", postcode: "", city: "", country: countries[0]?.code ?? "NL", customerNote: "" });
  const [method, setMethod] = useState<"ship" | "collect">("ship");
  const [age, setAge] = useState(false);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (!hydrated) return <div style={{ minHeight: 400 }} />;
  if (!lines.length) {
    return (
      <div className="empty box" style={{ marginBottom: 88 }}>
        <h2 className="h-card">Je mandje is leeg</h2>
        <Link href="/shop" className="btn cta">Naar de shop</Link>
      </div>
    );
  }

  const zone = zones.find((z) => z.countries.includes(values.country));
  const shipping = method === "collect" || !zone ? 0 : zone.freeFromCents != null && subtotalCents >= zone.freeFromCents ? 0 : zone.rateCents;
  const total = subtotalCents + shipping;
  const set = (k: FieldKey) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const f = (k: FieldKey, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="f-field">
      <span>{label}</span>
      <input className="f-input" name={k} value={values[k]} onChange={set(k)} aria-invalid={errors[k] ? true : undefined} {...props} />
      {errors[k] && <span className="f-error">{errors[k]}</span>}
    </label>
  );

  return (
    <form
      className="cart-layout"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        setErrors({});
        if (!terms) { setError("Ga akkoord met de algemene voorwaarden."); return; }
        start(async () => {
          const res = await createCheckout({ ...values, deliveryMethod: method, ageConfirmed: age, lines: lines.map((l) => ({ productId: l.productId, qty: l.qty })) });
          if (!res.ok) {
            setError(res.error);
            setErrors(res.fieldErrors ?? {});
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
          }
          if (res.redirectUrl.startsWith("/bestelling/")) clear(); // mock payment: done immediately
          window.location.href = res.redirectUrl;
        });
      }}
    >
      <div className="stack" style={{ gap: 28 }}>
        {error && <p className="notice notice-err" role="alert">{error}</p>}
        {mock && <p className="notice notice-info">Testmodus: Stripe is nog niet ingesteld, de bestelling wordt direct als betaald gemarkeerd.</p>}
        <section className="box f-grid">
          <h2 className="step-title"><span className="n">1</span>Je gegevens</h2>
          <div className="f-2">
            {f("email", "E-mailadres", { type: "email", autoComplete: "email", required: true })}
            {f("phone", "Telefoon (optioneel)", { type: "tel", autoComplete: "tel" })}
          </div>
          <div className="f-2">
            {f("firstName", "Voornaam", { autoComplete: "given-name", required: true })}
            {f("lastName", "Achternaam", { autoComplete: "family-name", required: true })}
          </div>
          {f("company", "Bedrijfsnaam (optioneel)", { autoComplete: "organization" })}
        </section>

        <section className="box f-grid">
          <h2 className="step-title"><span className="n">2</span>Bezorging</h2>
          <div className="radio-cards">
            <label className="radio-card">
              <input type="radio" name="method" checked={method === "ship"} onChange={() => setMethod("ship")} />
              <Icon name="llama" />
              <span className="grow"><strong>Verzenden met PostNL</strong><small>{zone?.transit || "1–2 werkdagen"} · leeftijdscheck bij aflevering</small></span>
              <strong>{zone ? (zone.freeFromCents != null && subtotalCents >= zone.freeFromCents ? "gratis" : money(zone.rateCents)) : "—"}</strong>
            </label>
            {collect && (
              <label className="radio-card">
                <input type="radio" name="method" checked={method === "collect"} onChange={() => setMethod("collect")} />
                <Icon name="temple" />
                <span className="grow"><strong>Afhalen</strong><small>{collect}</small></span>
                <strong>gratis</strong>
              </label>
            )}
          </div>
          <div className="f-3">
            {f("street", "Straat", { autoComplete: "address-line1", required: true })}
            {f("houseNo", "Huisnummer", { autoComplete: "address-line2", required: true })}
            {f("postcode", "Postcode", { autoComplete: "postal-code", required: true })}
          </div>
          <div className="f-2">
            {f("city", "Woonplaats", { autoComplete: "address-level2", required: true })}
            <label className="f-field">
              <span>Land</span>
              <select className="f-select" name="country" value={values.country} onChange={set("country")} autoComplete="country" aria-invalid={errors.country ? true : undefined}>
                {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
              {errors.country && <span className="f-error">{errors.country}</span>}
            </label>
          </div>
          <label className="f-field">
            <span>Opmerking (optioneel)</span>
            <textarea className="f-textarea" name="customerNote" value={values.customerNote} onChange={set("customerNote")} rows={3} maxLength={600} placeholder="Bijvoorbeeld een cadeauboodschap of een bezorginstructie" />
          </label>
        </section>

        <section className="box f-grid">
          <h2 className="step-title"><span className="n">3</span>Bevestigen</h2>
          <label className="f-check">
            <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} required />
            <span>Ik ben <strong>18 jaar of ouder</strong>. Ik weet dat de bezorger mijn leeftijd controleert en dat het pakket alleen wordt afgegeven aan iemand van 18+.</span>
          </label>
          {errors.ageConfirmed && <span className="f-error">{errors.ageConfirmed}</span>}
          <label className="f-check">
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} required />
            <span>Ik ga akkoord met de <Link href="/voorwaarden" target="_blank">algemene voorwaarden</Link> en het <Link href="/privacy" target="_blank">privacybeleid</Link>.</span>
          </label>
        </section>
      </div>

      <aside className="summary" aria-label="Je bestelling">
        <h2>Je bestelling</h2>
        <div className="mini-lines">
          {lines.map((l) => (
            <div key={l.productId} className="mini-line">
              <LineImage l={l} size="mini" />
              <span className="grow">{l.qty} × {l.title}</span>
              <span>{money(l.unitCents * l.qty)}</span>
            </div>
          ))}
        </div>
        <div className="sum-row" style={{ borderTop: "1px solid var(--line-2)", paddingTop: 14 }}><span>Subtotaal</span><span>{money(subtotalCents)}</span></div>
        <div className="sum-row"><span>{method === "collect" ? "Afhalen" : `Verzending${zone ? ` (${zone.name})` : ""}`}</span><span>{shipping ? money(shipping) : "gratis"}</span></div>
        <div className="sum-row total"><span>Totaal</span><span>{money(total)}</span></div>
        <p className="sum-note">Incl. btw en accijns.</p>
        <button type="submit" className="btn cta btn-block" disabled={pending}>{pending ? "Even geduld…" : <>Betalen <Icon name="arrow" size={18} /></>}</button>
        <p className="sum-note" style={{ display: "flex", gap: 8, alignItems: "center" }}><Icon name="payment" size={18} />Je betaalt veilig via Stripe met iDEAL, Bancontact of creditcard.</p>
      </aside>
    </form>
  );
}
