"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { sendMail, layout, p, esc } from "@/lib/email";
import { siteUrl } from "@/lib/stripe";

export type InquiryState = { ok?: boolean; error?: string } | null;

const Schema = z.object({
  kind: z.enum(["contact", "horeca"]),
  name: z.string().trim().min(1, "Vul je naam in").max(120),
  company: z.string().trim().max(160).default(""),
  email: z.string().trim().email("Vul een geldig e-mailadres in"),
  phone: z.string().trim().max(40).default(""),
  message: z.string().trim().max(4000).default(""),
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
});

export async function sendInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  const parsed = Schema.safeParse(Object.fromEntries([...form.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""])));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Controleer het formulier" };
  const d = parsed.data;
  if (d.kind === "contact" && !d.message) return { error: "Schrijf een bericht" };
  const row = await db.inquiry.create({ data: { kind: d.kind, name: d.name, company: d.company, email: d.email.toLowerCase(), phone: d.phone, message: d.message } });
  const notify = process.env.SHOP_NOTIFY_EMAIL;
  if (notify) {
    await sendMail({
      to: notify,
      replyTo: d.email,
      subject: d.kind === "horeca" ? `Prijslijst aangevraagd: ${d.company || d.name}` : `Contactformulier: ${d.name}`,
      html: layout(
        d.kind === "horeca" ? "Aanvraag zakelijke prijslijst" : "Nieuw bericht",
        p(`<strong>${esc(d.name)}</strong>${d.company ? ` · ${esc(d.company)}` : ""}<br>${esc(d.email)}${d.phone ? ` · ${esc(d.phone)}` : ""}`) + (d.message ? p(esc(d.message).replace(/\n/g, "<br>")) : "") + p(`<a href="${siteUrl()}/admin/inquiries#${row.id}">Open in de shop manager</a>`),
      ),
    });
  }
  return { ok: true };
}
