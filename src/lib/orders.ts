import { createHmac } from "node:crypto";
import { db } from "./db";

export const ORDER_STATUSES = ["pending", "paid", "packed", "shipped", "delivered", "cancelled", "refunded"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Wacht op betaling",
  paid: "Betaald",
  packed: "Ingepakt",
  shipped: "Verzonden",
  delivered: "Bezorgd",
  cancelled: "Geannuleerd",
  refunded: "Terugbetaald",
};

export const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: "#F3E7C9",
  paid: "#C5D86D",
  packed: "#E5F0EF",
  shipped: "#BFE0DD",
  delivered: "#C5D86D",
  cancelled: "#F1D2CE",
  refunded: "#F1D2CE",
};

/** Allowed one-click transitions in the shop manager. */
export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus[]>> = {
  pending: ["paid", "cancelled"],
  paid: ["packed", "shipped", "cancelled", "refunded"],
  packed: ["shipped", "refunded"],
  shipped: ["delivered", "refunded"],
  delivered: ["refunded"],
  cancelled: [],
  refunded: [],
};

/** Customer-facing progress steps. */
export const TIMELINE: OrderStatus[] = ["paid", "packed", "shipped", "delivered"];

export function isOrderStatus(s: string): s is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(s);
}

export function statusLabel(s: string): string {
  return isOrderStatus(s) ? STATUS_LABEL[s] : s;
}

/** First order number of the new shop. Raising it makes the next order jump ahead; lowering it has no effect. */
export const FIRST_ORDER_NUMBER = 35711;

/** Order numbers are PC-##### and strictly increasing. One atomic statement, so parallel checkouts never share a number. */
export async function nextOrderNumber(): Promise<string> {
  const rows = await db.$queryRaw<{ value: number }[]>`
    INSERT INTO "Counter" ("name", "value") VALUES ('order', ${FIRST_ORDER_NUMBER})
    ON CONFLICT ("name") DO UPDATE SET "value" = GREATEST("Counter"."value" + 1, ${FIRST_ORDER_NUMBER})
    RETURNING "value"`;
  return `PC-${rows[0].value}`;
}

/** Signed access token for the customer's order page link (so order numbers alone don't open orders). */
export function orderToken(number: string): string {
  return createHmac("sha256", process.env.AUTH_SECRET || "dev-secret").update(`order:${number}`).digest("base64url").slice(0, 24);
}

export function orderUrlPath(number: string): string {
  return `/bestelling/${number}?t=${orderToken(number)}`;
}
