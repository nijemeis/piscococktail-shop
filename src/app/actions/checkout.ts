"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { getContent } from "@/lib/content";
import { getZones, zoneForCountry, shippingFor, POSTCODE_PATTERNS, countryName } from "@/lib/shipping";
import { nextOrderNumber } from "@/lib/orders";
import { stripe, stripeEnabled, siteUrl } from "@/lib/stripe";
import { vatIncluded } from "@/lib/money";
import { imgSrc } from "@/lib/image-urls";
import { markOrderPaid } from "@/lib/order-service";

const LineSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().min(1).max(99),
});

const CheckoutSchema = z.object({
  email: z.string().trim().email("Vul een geldig e-mailadres in"),
  phone: z.string().trim().max(30).default(""),
  company: z.string().trim().max(120).default(""),
  firstName: z.string().trim().min(1, "Vul je voornaam in").max(80),
  lastName: z.string().trim().min(1, "Vul je achternaam in").max(80),
  street: z.string().trim().min(1, "Vul je straat in").max(120),
  houseNo: z.string().trim().min(1, "Vul je huisnummer in").max(20),
  postcode: z.string().trim().min(2, "Vul je postcode in").max(16),
  city: z.string().trim().min(1, "Vul je woonplaats in").max(80),
  country: z.string().length(2),
  deliveryMethod: z.enum(["ship", "collect"]),
  customerNote: z.string().trim().max(600).default(""),
  ageConfirmed: z.literal(true, { message: "Bevestig dat je 18 jaar of ouder bent" }),
  lines: z.array(LineSchema).min(1, "Je mandje is leeg"),
});

export type CheckoutInput = z.input<typeof CheckoutSchema>;
export type CheckoutResult = { ok: true; redirectUrl: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function createCheckout(raw: unknown): Promise<CheckoutResult> {
  const parsed = CheckoutSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "Controleer de gemarkeerde velden.", fieldErrors };
  }
  const input = parsed.data;
  const [content, zones] = await Promise.all([getContent(), getZones()]);

  if (input.deliveryMethod === "collect" && !content.business.collectEnabled) return { ok: false, error: "Afhalen is op dit moment niet mogelijk." };
  const zone = zoneForCountry(zones, input.country);
  if (!zone) return { ok: false, error: `We verzenden (nog) niet naar ${countryName(input.country)}.`, fieldErrors: { country: "Niet beschikbaar" } };
  const pc = POSTCODE_PATTERNS[input.country];
  if (pc && !pc.test(input.postcode)) return { ok: false, error: "Controleer je postcode.", fieldErrors: { postcode: "Deze postcode klopt niet" } };

  // Merge duplicate lines and re-price everything from the database: never trust client prices.
  const qtyById = new Map<string, number>();
  for (const l of input.lines) qtyById.set(l.productId, (qtyById.get(l.productId) ?? 0) + l.qty);
  const products = await db.product.findMany({
    where: { id: { in: [...qtyById.keys()] }, published: true },
    include: { brand: true, images: { orderBy: { sort: "asc" }, take: 1 } },
  });
  const orderLines = [];
  for (const [productId, qty] of qtyById) {
    const p = products.find((x) => x.id === productId);
    if (!p || !p.brand.published) return { ok: false, error: "Een van de producten in je mandje is niet meer beschikbaar. Kijk je mandje even na." };
    if (qty > content.business.maxPerLine) return { ok: false, error: `Je kunt maximaal ${content.business.maxPerLine} stuks van ${p.title} bestellen. Voor grotere aantallen: neem contact op voor horecaprijzen.` };
    if (p.stock != null && p.stock < qty) {
      return { ok: false, error: p.stock <= 0 ? `${p.title} is helaas uitverkocht.` : `Van ${p.title} hebben we er nog ${p.stock} op voorraad.` };
    }
    orderLines.push({ productId: p.id, productTitle: p.title, brandName: p.brand.name, imageKey: p.images[0]?.key ?? "", qty, unitCents: p.priceCents });
  }

  const subtotalCents = orderLines.reduce((s, l) => s + l.unitCents * l.qty, 0);
  const shippingCents = shippingFor(zone, input.deliveryMethod, subtotalCents);
  const totalCents = subtotalCents + shippingCents;
  const number = await nextOrderNumber();

  const order = await db.order.create({
    data: {
      number,
      status: "pending",
      email: input.email.toLowerCase(),
      phone: input.phone,
      company: input.company,
      firstName: input.firstName,
      lastName: input.lastName,
      street: input.street,
      houseNo: input.houseNo,
      postcode: input.postcode.toUpperCase(),
      city: input.city,
      country: input.country,
      zoneKey: zone.key,
      zoneName: zone.name,
      deliveryMethod: input.deliveryMethod,
      ageConfirmed: true,
      subtotalCents,
      shippingCents,
      totalCents,
      vatCents: vatIncluded(totalCents, content.business.vatRate),
      customerNote: input.customerNote,
      lines: { create: orderLines },
      events: { create: { status: "pending", note: "Bestelling aangemaakt, wacht op betaling" } },
    },
  });

  if (!stripeEnabled()) {
    // Mock payment for local development: mark paid immediately.
    if (process.env.NODE_ENV === "production" && process.env.ALLOW_MOCK_PAYMENTS !== "true") {
      return { ok: false, error: "Betalen is nog niet ingesteld (STRIPE_SECRET_KEY ontbreekt)." };
    }
    await markOrderPaid(order.id, { paymentMethod: "test (mock)" });
    return { ok: true, redirectUrl: `/bestelling/${order.number}?mock=1` };
  }

  const base = siteUrl();
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: order.email,
    client_reference_id: order.id,
    locale: "nl",
    metadata: { orderId: order.id, orderNumber: order.number },
    payment_intent_data: { metadata: { orderId: order.id, orderNumber: order.number }, description: `PiscoCocktail.nl ${order.number}` },
    line_items: [
      ...orderLines.map((l) => ({
        quantity: l.qty,
        price_data: {
          currency: "eur",
          unit_amount: l.unitCents,
          product_data: {
            name: l.productTitle,
            description: l.brandName,
            images: l.imageKey && base.startsWith("https") ? [`${base}${imgSrc(l.imageKey, 400)}`] : undefined,
          },
        },
      })),
      ...(shippingCents > 0 ? [{ quantity: 1, price_data: { currency: "eur", unit_amount: shippingCents, product_data: { name: `Verzending — ${zone.name}` } } }] : []),
    ],
    success_url: `${base}/bestelling/${order.number}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/afrekenen?geannuleerd=1`,
    expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
  });
  await db.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } });
  if (!session.url) return { ok: false, error: "Stripe gaf geen betaallink terug. Probeer het opnieuw." };
  return { ok: true, redirectUrl: session.url };
}
