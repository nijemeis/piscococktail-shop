/**
 * Go-live check. Run it in the production container (Coolify → app → Terminal):
 *   npm run check:live
 *   npm run check:live -- --mail=you@example.com   also sends one test email
 * Read-only apart from that email. Never prints secrets.
 */
import { db } from "../src/lib/db";
import { sendMail, layout, p } from "../src/lib/email";
import { FIRST_ORDER_NUMBER } from "../src/lib/orders";
import { siteUrl, stripe, stripeEnabled } from "../src/lib/stripe";

const WEBHOOK_EVENTS = ["checkout.session.completed", "checkout.session.async_payment_succeeded", "checkout.session.expired", "payment_intent.payment_failed", "charge.refunded"];
let problems = 0;
const ok = (m: string) => console.log(`  ok    ${m}`);
const bad = (m: string) => { problems++; console.log(`  FIX   ${m}`); };
const note = (m: string) => console.log(`  note  ${m}`);
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

async function checkSite() {
  console.log("\nSite");
  const url = siteUrl();
  if (url === "https://piscococktail.nl") ok(`NEXT_PUBLIC_SITE_URL is ${url}`);
  else bad(`NEXT_PUBLIC_SITE_URL is ${url}; must be https://piscococktail.nl at launch`);
  if ((process.env.AUTH_SECRET ?? "").length >= 32 && !process.env.AUTH_SECRET!.startsWith("change-me")) ok("AUTH_SECRET is set");
  else bad("AUTH_SECRET is missing, too short or still the example value");
  if ((process.env.ADMIN_PASSWORD ?? "").length >= 12) ok("ADMIN_PASSWORD is set");
  else bad("ADMIN_PASSWORD is missing or shorter than 12 characters");
  if (process.env.ALLOW_MOCK_PAYMENTS === "true") bad("ALLOW_MOCK_PAYMENTS is true: remove it");
}

async function checkStripe() {
  console.log("\nStripe");
  if (!stripeEnabled()) return bad("STRIPE_SECRET_KEY is not set");
  if (/^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY!)) ok("live key");
  else bad("this is a TEST key: customers can't really pay");
  if (process.env.STRIPE_WEBHOOK_SECRET?.startsWith("whsec_")) ok("webhook secret is set");
  else bad("STRIPE_WEBHOOK_SECRET is missing");

  const target = `${siteUrl()}/api/stripe/webhook`;
  try {
    const hooks = await stripe().webhookEndpoints.list({ limit: 100 });
    const hook = hooks.data.find((h) => h.url === target);
    if (!hook) bad(`no webhook for ${target} in this Stripe mode (found: ${hooks.data.map((h) => h.url).join(", ") || "none"})`);
    else {
      const missing = hook.enabled_events.includes("*") ? [] : WEBHOOK_EVENTS.filter((e) => !(hook.enabled_events as string[]).includes(e));
      if (hook.status !== "enabled") bad(`webhook ${target} is ${hook.status}`);
      else if (missing.length) bad(`webhook is missing events: ${missing.join(", ")}`);
      else ok(`webhook ${target} with all events (Stripe doesn't reveal whether the secret matches; a test order shows that)`);
    }
  } catch (e) { bad(`can't read webhooks: ${msg(e)}`); }

  try {
    const configs = await stripe().paymentMethodConfigurations.list({ limit: 20 });
    const c = configs.data.find((x) => x.is_default && x.active) ?? configs.data[0];
    for (const [label, pm] of [["iDEAL", c?.ideal], ["Bancontact", c?.bancontact], ["cards", c?.card]] as const) {
      const on = !!pm?.available && pm.display_preference.value === "on";
      if (on) ok(`${label} is on`);
      else if (label === "iDEAL") bad("iDEAL is off or not approved yet");
      else note(`${label} is off`);
    }
  } catch (e) { note(`can't read payment methods: ${msg(e)}`); }
}

async function checkMail() {
  console.log("\nMail");
  if (process.env.SMTP_HOST) {
    const nodemailer = await import("nodemailer");
    const port = Number(process.env.SMTP_PORT || 587);
    try {
      await nodemailer.createTransport({
        host: process.env.SMTP_HOST, port, secure: port === 465, connectionTimeout: 15_000,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || "" } : undefined,
      }).verify();
      ok(`logged in to ${process.env.SMTP_HOST}:${port}`);
    } catch (e) { bad(`SMTP ${process.env.SMTP_HOST}:${port} failed: ${msg(e)}`); }
  } else if (process.env.RESEND_API_KEY) note("using Resend; its DNS records for the domain must be in place");
  else bad("no SMTP_HOST or RESEND_API_KEY: customers get NO emails");
  note(`sender: ${process.env.EMAIL_FROM || "PiscoCocktail.nl <info@piscococktail.nl> (default)"}`);
  if (process.env.SHOP_NOTIFY_EMAIL) ok(`new orders go to ${process.env.SHOP_NOTIFY_EMAIL}`);
  else bad("SHOP_NOTIFY_EMAIL is not set: you won't be told about new orders");

  const to = process.argv.find((a) => a.startsWith("--mail="))?.slice(7);
  if (to) {
    const r = await sendMail({ to, subject: "Testmail van PiscoCocktail.nl", html: layout("De mail werkt.", p("Dit is een testmail van je webshop.")) });
    if (r.ok && r.id !== "console") ok(`test mail sent to ${to}; check that it isn't in spam`);
    else bad(`test mail not sent: ${r.error ?? "no mail service configured"}`);
  }
}

async function checkShop() {
  console.log("\nShop");
  const counter = await db.counter.findUnique({ where: { name: "order" } });
  ok(`next order number: PC-${Math.max((counter?.value ?? 0) + 1, FIRST_ORDER_NUMBER)}`);
  const orders = await db.order.count();
  if (orders) note(`${orders} order(s) in the database so far`);
  for (const z of await db.shippingZone.findMany({ where: { active: true }, orderBy: { sort: "asc" } })) {
    note(`shipping ${z.name}: € ${(z.rateCents / 100).toFixed(2)}${z.freeFromCents != null ? `, free from € ${(z.freeFromCents / 100).toFixed(2)}` : ""}`);
  }
  const products = await db.product.findMany({ where: { published: true }, include: { _count: { select: { images: true } } } });
  ok(`${products.length} published products`);
  const list = (label: string, xs: { title: string }[]) => { if (xs.length) note(`${label}: ${xs.map((x) => x.title).join(", ")}`); };
  const free = products.filter((x) => x.priceCents <= 0);
  if (free.length) bad(`products without a price: ${free.map((x) => x.title).join(", ")}`);
  list("without a photo", products.filter((x) => !x._count.images));
  list("sold out", products.filter((x) => x.stock != null && x.stock <= 0));
  list("stock not tracked", products.filter((x) => x.stock == null));
}

async function main() {
  await checkSite();
  await checkStripe();
  await checkMail();
  await checkShop();
  console.log(problems ? `\n${problems} thing(s) to fix before going live.\n` : "\nReady to go live.\n");
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => db.$disconnect());
