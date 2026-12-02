"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { orderUrlPath } from "@/lib/orders";

export type LookupState = { error?: string; number?: string; email?: string; tries?: number };

/**
 * "Mijn bestelling": order number + the email address on the order opens the
 * order page through its signed link, so the email never ends up in a URL.
 * The same message for an unknown number and a wrong email, so numbers can't be probed.
 */
export async function lookupOrder(prev: LookupState, form: FormData): Promise<LookupState> {
  const raw = String(form.get("number") ?? "").trim().toUpperCase().replace(/\s+/g, "");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const digits = raw.replace(/^PC-?/, "");
  // Echo the input back: React resets the form after the action, and the form re-fills from this.
  const keep = { number: raw, email, tries: (prev.tries ?? 0) + 1 };
  if (!/^\d{4,7}$/.test(digits) || !email) return { ...keep, error: "Vul je bestelnummer (bijvoorbeeld PC-10001) en je e-mailadres in." };
  const number = `PC-${digits}`;
  const order = await db.order.findUnique({ where: { number }, select: { email: true } });
  if (!order || order.email !== email) return { ...keep, error: "We vinden geen bestelling met dit nummer en e-mailadres. Kijk in je bevestigingsmail of neem contact met ons op." };
  redirect(orderUrlPath(number));
}
