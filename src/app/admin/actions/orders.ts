"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { isOrderStatus } from "@/lib/orders";
import { setOrderStatus } from "@/lib/order-service";
import { stripe, stripeEnabled } from "@/lib/stripe";
import type { ActionState } from "./catalog";

function str(form: FormData, key: string): string { return String(form.get(key) ?? "").trim(); }

/** Status change; emails the customer for shipped / cancelled / refunded. */
export async function changeOrderStatus(orderId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const status = str(form, "status");
  if (!isOrderStatus(status)) return { error: "Unknown status" };
  const order = await db.order.findUnique({ where: { id: orderId }, include: { lines: true } });
  if (!order) return { error: "Order not found" };
  if (status === "refunded" && order.stripePaymentIntentId && stripeEnabled() && form.get("stripeRefund") === "on") {
    try {
      await stripe().refunds.create({ payment_intent: order.stripePaymentIntentId });
    } catch (e) {
      return { error: `Stripe refund failed: ${e instanceof Error ? e.message : e}` };
    }
  }
  // Put bottles back on stock when a paid order is cancelled or refunded, if asked.
  if ((status === "cancelled" || status === "refunded") && order.stockApplied && form.get("restock") === "on") {
    for (const l of order.lines) {
      if (l.productId) await db.$executeRaw`UPDATE "Product" SET "stock" = "stock" + ${l.qty} WHERE "id" = ${l.productId} AND "stock" IS NOT NULL`;
    }
    await db.order.update({ where: { id: orderId }, data: { stockApplied: false } });
  }
  await setOrderStatus(orderId, status, str(form, "note"), form.has("trackingCode") ? { trackingCode: str(form, "trackingCode") } : {});
  revalidatePath("/admin", "layout");
  return { ok: `Status updated` };
}

export async function saveTracking(orderId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  await db.order.update({ where: { id: orderId }, data: { trackingCode: str(form, "trackingCode") } });
  revalidatePath("/admin", "layout");
  return { ok: "Tracking code saved" };
}

export async function addOrderNote(orderId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const note = str(form, "note");
  if (!note) return { error: "Write a note first" };
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return { error: "Order not found" };
  await db.orderEvent.create({ data: { orderId, status: order.status, note: `Internal: ${note}` } });
  revalidatePath("/admin", "layout");
  return { ok: "Note added" };
}
