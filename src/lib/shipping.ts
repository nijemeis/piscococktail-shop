import { cache } from "react";
import { db } from "./db";

export type Zone = {
  id: string;
  key: string;
  name: string;
  countries: string[];
  rateCents: number;
  freeFromCents: number | null;
  transit: string;
};

export type DeliveryMethod = "ship" | "collect";

/** Deduplicated per request. */
export const getZones = cache(async (): Promise<Zone[]> => {
  const rows = await db.shippingZone.findMany({ where: { active: true }, orderBy: { sort: "asc" } });
  return rows.map((z) => ({
    id: z.id,
    key: z.key,
    name: z.name,
    countries: z.countries.split(",").map((c) => c.trim().toUpperCase()).filter(Boolean),
    rateCents: z.rateCents,
    freeFromCents: z.freeFromCents,
    transit: z.transit,
  }));
});

/** Alcohol only ships to countries listed in an active zone (no fallback zone: excise rules differ per country). */
export function zoneForCountry(zones: Zone[], country: string): Zone | undefined {
  const c = country.toUpperCase();
  return zones.find((z) => z.countries.includes(c));
}

export function shippingFor(zone: Zone | undefined, method: DeliveryMethod, subtotalCents: number): number {
  if (method === "collect" || !zone) return 0;
  if (zone.freeFromCents != null && subtotalCents >= zone.freeFromCents) return 0;
  return zone.rateCents;
}

export const COUNTRY_NAMES: Record<string, string> = {
  NL: "Nederland",
  BE: "België",
  DE: "Duitsland",
  LU: "Luxemburg",
  FR: "Frankrijk",
};

export function countryName(code: string): string {
  return COUNTRY_NAMES[code] ?? code;
}

export const POSTCODE_PATTERNS: Record<string, RegExp> = {
  NL: /^\d{4}\s?[A-Za-z]{2}$/,
  BE: /^\d{4}$/,
  DE: /^\d{5}$/,
  LU: /^\d{4}$/,
  FR: /^\d{5}$/,
};
