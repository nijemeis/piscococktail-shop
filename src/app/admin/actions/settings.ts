"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { saveContent } from "@/lib/content";
import { parseMoney } from "@/lib/money";
import type { ActionState } from "./catalog";

/**
 * Generic content saver. Form field names carry a type prefix and a dotted path:
 *   s:hero.title          string
 *   b:business.collectEnabled  boolean (checkbox; pair with a hidden "false" first)
 *   n:business.vatRate    number
 *   l:topbar              textarea, one entry per line → string[]
 * Arrays built from indexed paths (s:usps.0.title) are compacted; rows that are
 * entirely empty are dropped.
 */
export async function saveContentForm(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const patch: Record<string, unknown> = {};
  for (const [rawKey, rawVal] of form.entries()) {
    const m = /^([sbnl]):(.+)$/.exec(rawKey);
    if (!m) continue;
    const [, type, path] = m;
    const val = typeof rawVal === "string" ? rawVal : "";
    let parsed: unknown;
    switch (type) {
      case "s": parsed = val.replace(/\r\n/g, "\n").trim(); break;
      case "b": parsed = val === "on" || val === "true"; break;
      case "n": parsed = Number(val.replace(",", ".")) || 0; break;
      case "l": parsed = val.split("\n").map((s) => s.trim()).filter(Boolean); break;
    }
    setPath(patch, path.split("."), parsed);
  }
  compactArrays(patch);
  await saveContent(patch);
  revalidatePath("/", "layout");
  return { ok: "Saved" };
}

function setPath(obj: Record<string, unknown>, parts: string[], value: unknown) {
  const [head, ...rest] = parts;
  if (rest.length === 0) { obj[head] = value; return; }
  const nextIsIndex = /^\d+$/.test(rest[0]);
  if (obj[head] === undefined) obj[head] = nextIsIndex ? [] : {};
  setPath(obj[head] as Record<string, unknown>, rest, value);
}

function compactArrays(node: unknown): void {
  if (Array.isArray(node)) {
    for (const row of node) compactArrays(row);
    const kept = node.filter((row) => row !== undefined && !(isPlainObject(row) && Object.values(row).every((v) => v === "" || v === false || v === 0 || v === undefined)));
    node.length = 0;
    node.push(...kept);
  } else if (isPlainObject(node)) {
    for (const v of Object.values(node)) compactArrays(v);
  }
}
function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/* ── Shipping zones ─────────────────────────────────────────────────── */
export async function saveZone(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "").trim();
  const key = String(form.get("key") ?? "").trim().toUpperCase().replace(/[^A-Z0-9_]/g, "");
  const name = String(form.get("name") ?? "").trim();
  const rate = parseMoney(String(form.get("rate") ?? ""));
  const freeRaw = String(form.get("freeFrom") ?? "").trim();
  const freeFrom = freeRaw ? parseMoney(freeRaw) : null;
  const countries = String(form.get("countries") ?? "").toUpperCase().split(/[,\s]+/).filter(Boolean).join(",");
  if (!key || !name || rate == null) return { error: "Key, name and a valid rate are required" };
  if (!countries) return { error: "List at least one country code (e.g. NL)" };
  if (freeRaw && freeFrom == null) return { error: "Free-from amount must look like 75,00" };
  const data = { key, name, rateCents: rate, freeFromCents: freeFrom, countries, transit: String(form.get("transit") ?? "").trim(), sort: Number(form.get("sort")) || 0, active: form.get("active") === "on" };
  try {
    if (id) await db.shippingZone.update({ where: { id }, data });
    else await db.shippingZone.create({ data });
  } catch {
    return { error: "That zone key already exists" };
  }
  revalidatePath("/", "layout");
  return { ok: `Saved zone ${name}` };
}

export async function deleteZone(id: string): Promise<ActionState> {
  await requireAdmin();
  await db.shippingZone.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: "Zone deleted" };
}
