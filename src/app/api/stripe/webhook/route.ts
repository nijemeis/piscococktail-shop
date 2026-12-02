import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { markOrderPaid, setOrderStatus } from "@/lib/order-service";

/**
 * Stripe webhook: the source of truth for payment state.
 * Endpoint: <site>/api/stripe/webhook, events:
 *   checkout.session.completed, checkout.session.async_payment_succeeded,
 *   checkout.session.expired, payment_intent.payment_failed, charge.refunded
 */
export async function POST(req: Request) {
  if (!stripeEnabled() || !process.env.STRIPE_WEBHOOK_SECRET) return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(body, sig ?? "", process.env.STRIPE_WEBHOOK_SECRET);
  } catch (e) {
    return NextResponse.json({ error: `Invalid signature: ${e instanceof Error ? e.message : e}` }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      if (session.payment_status !== "paid") break; // async methods confirm later
      const orderId = session.metadata?.orderId;
      if (!orderId) break;
      const piId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
      let method: string | undefined;
      if (piId) {
        try {
          const pi = await stripe().paymentIntents.retrieve(piId, { expand: ["payment_method"] });
          const pm = pi.payment_method;
          method = typeof pm === "object" && pm ? pm.type : pi.payment_method_types?.[0];
        } catch {}
      }
      await markOrderPaid(orderId, { paymentIntentId: piId, paymentMethod: method });
      break;
    }
    case "checkout.session.expired": {
      const orderId = event.data.object.metadata?.orderId;
      if (orderId) {
        const order = await db.order.findUnique({ where: { id: orderId } });
        if (order?.status === "pending") await db.order.update({ where: { id: order.id }, data: { status: "cancelled", events: { create: { status: "cancelled", note: "Betaalsessie verlopen" } } } });
      }
      break;
    }
    case "payment_intent.payment_failed": {
      const pi = event.data.object;
      if (pi.metadata?.orderId) {
        await db.orderEvent.create({ data: { orderId: pi.metadata.orderId, status: "pending", note: `Betaling mislukt: ${pi.last_payment_error?.message ?? "onbekend"}` } }).catch(() => {});
      }
      break;
    }
    case "charge.refunded": {
      const charge = event.data.object;
      const piId = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
      if (piId && charge.refunded) {
        const order = await db.order.findUnique({ where: { stripePaymentIntentId: piId } });
        if (order && order.status !== "refunded") await setOrderStatus(order.id, "refunded", "Terugbetaling bevestigd door Stripe");
      }
      break;
    }
  }
  return NextResponse.json({ received: true });
}
