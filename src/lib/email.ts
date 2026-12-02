/**
 * Transactional email. Sends through SMTP when SMTP_HOST is set, through
 * Resend when RESEND_API_KEY is set, and otherwise prints the message to the
 * server console so local development still shows what would have been sent.
 */
export type Mail = { to: string; subject: string; html: string; text?: string; replyTo?: string };

function from(): string {
  return process.env.EMAIL_FROM || "PiscoCocktail.nl <info@piscococktail.nl>";
}

export async function sendMail(mail: Mail): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    if (process.env.SMTP_HOST) {
      const nodemailer = await import("nodemailer");
      const port = Number(process.env.SMTP_PORT || 587);
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || "" } : undefined,
      });
      const info = await transport.sendMail({ from: from(), to: mail.to, subject: mail.subject, html: mail.html, text: mail.text ?? stripHtml(mail.html), replyTo: mail.replyTo });
      return { ok: true, id: info.messageId };
    }
    const key = process.env.RESEND_API_KEY;
    if (key) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: from(), to: mail.to, subject: mail.subject, html: mail.html, text: mail.text, reply_to: mail.replyTo }),
      });
      if (!res.ok) return { ok: false, error: `${res.status} ${await res.text()}` };
      const json = (await res.json()) as { id?: string };
      return { ok: true, id: json.id };
    }
    console.log(`\n📧 [email → ${mail.to}] ${mail.subject}\n${mail.text ?? stripHtml(mail.html)}\n`);
    return { ok: true, id: "console" };
  } catch (e) {
    console.error("sendMail failed", e);
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

function stripHtml(html: string): string {
  return html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<br\s*\/?>/g, "\n").replace(/<\/(p|tr|h1)>/g, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Branded HTML wrapper in the shop's colours. */
export function layout(title: string, bodyHtml: string, footer = "PiscoCocktail.nl · Fokkerstraat 12, 3833 LD Leusden · NIX18"): string {
  return `<!doctype html><html><body style="margin:0;background:#FAF7F2;font-family:'Source Sans 3',Helvetica,Arial,sans-serif;color:#1E2A32">
  <div style="max-width:560px;margin:0 auto;padding:28px 20px">
    <div style="font-weight:800;font-size:20px;letter-spacing:0.02em;color:#7E9A2A">PISCOCOCKTAIL.NL</div>
    <div style="height:8px;background:#B83A33;border-radius:4px;margin-top:10px"></div>
    <div style="border:1px solid #ECE6DC;border-radius:20px;background:#FFFFFF;padding:24px;margin-top:16px">
      <h1 style="font-family:Georgia,serif;font-weight:600;font-size:26px;line-height:1.15;margin:0 0 14px">${title}</h1>
      ${bodyHtml}
    </div>
    <p style="font-size:12.5px;color:#6B757D;margin-top:18px">${footer}</p>
  </div></body></html>`;
}

export function p(text: string): string {
  return `<p style="font-size:15px;line-height:1.6;margin:0 0 12px">${text}</p>`;
}
export function button(href: string, label: string): string {
  return `<p style="margin:18px 0 6px"><a href="${href}" style="display:inline-block;background:#1F6F78;color:#FFFFFF;border-radius:999px;padding:13px 22px;font-weight:700;text-decoration:none">${label}</a></p>`;
}
export function table(rows: [string, string][]): string {
  return `<table style="width:100%;border-collapse:collapse;font-size:14.5px;margin:10px 0">${rows
    .map(([a, b]) => `<tr><td style="padding:6px 0;border-bottom:1px solid #ECE6DC">${a}</td><td style="padding:6px 0;border-bottom:1px solid #ECE6DC;text-align:right;font-weight:700">${b}</td></tr>`)
    .join("")}</table>`;
}
