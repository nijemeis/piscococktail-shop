"use client";

import { useEffect, useState } from "react";

const KEY = "piscococktail.age18";

/** NIX18: ask once per browser whether the visitor is 18+. Checkout asks again, and the carrier checks ID. */
export function AgeGate() {
  const [show, setShow] = useState(false);
  const [refused, setRefused] = useState(false);
  useEffect(() => {
    try { if (localStorage.getItem(KEY) !== "yes") setShow(true); } catch { setShow(true); }
  }, []);
  useEffect(() => {
    document.body.style.overflow = show ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [show]);
  if (!show) return null;
  return (
    <div className="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-title">
      <div className="age-card">
        <div className="cloth-strip" aria-hidden="true" />
        <div className="age-card-in">
          <img src="/brand/logo.png" alt="PiscoCocktail.nl" style={{ height: 20, width: "auto" }} />
          {refused ? (
            <>
              <h2 id="age-title">Tot later!</h2>
              <p className="muted">We verkopen geen alcohol aan personen onder de 18 jaar. Kom terug wanneer je 18 bent.</p>
            </>
          ) : (
            <>
              <h2 id="age-title">Ben je 18 jaar of ouder?</h2>
              <p className="muted">Op deze site verkopen we pisco en wijn. Daarvoor moet je minimaal 18 jaar zijn.</p>
              <div className="row">
                <button type="button" className="btn cta" autoFocus onClick={() => { try { localStorage.setItem(KEY, "yes"); } catch {} setShow(false); }}>Ja, ik ben 18+</button>
                <button type="button" className="btn btn-outline" onClick={() => setRefused(true)}>Nee</button>
              </div>
              <p style={{ fontSize: 13, color: "var(--muted)" }}><strong>NIX18</strong> — Geniet, maar drink met mate.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
