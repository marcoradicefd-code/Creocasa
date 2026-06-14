import { cache } from "react";
import raw from "@/data/properties.json";
import rawCities from "@/data/cities.json";
import type { EnergyClass, Property, PropertyFilters, SortKey } from "./types";
import { client, hasSanity } from "@/sanity/lib/client";
import {
  AVAILABLE_PROPERTIES_QUERY,
  SOLD_COUNT_QUERY,
  TESTIMONIALS_QUERY,
} from "@/sanity/lib/queries";
import { TESTIMONIALS as FALLBACK_TESTIMONIALS } from "@/lib/agency";

const ENERGY_CLASSES: readonly EnergyClass[] = [
  "A4", "A3", "A2", "A1", "A", "B", "C", "D", "E", "F", "G",
];

export const CITIES = rawCities as Record<
  string,
  { lat: number; lng: number; province: string }
>;

type Row = Partial<Property> & { images?: (string | null)[] | null };

/** Normalize a row (Sanity or JSON) into Property with safe defaults. */
function normalize(r: Row): Property {
  const images = (r.images ?? []).filter((x): x is string => Boolean(x));
  return {
    code: r.code ?? null,
    slug: r.slug ?? "",
    title: r.title ?? "",
    shortTitle: r.shortTitle ?? r.title ?? "",
    city: r.city ?? "",
    province: r.province ?? "",
    type: (r.type ?? "apartment") as Property["type"],
    contract: (r.contract ?? "sale") as Property["contract"],
    status: (r.status ?? "available") as Property["status"],
    price: r.price ?? null,
    surfaceSqm: r.surfaceSqm ?? null,
    gardenSqm: r.gardenSqm ?? null,
    rooms: r.rooms ?? null,
    baths: r.baths ?? null,
    pricePerSqm: r.pricePerSqm ?? null,
    availability: r.availability ?? null,
    energyClass: (r.energyClass ?? null) as Property["energyClass"],
    energyKwh: r.energyKwh ?? null,
    description: r.description ?? null,
    lat: r.lat ?? null,
    lng: r.lng ?? null,
    cover: r.cover ?? images[0] ?? null,
    images,
    featured: Boolean(r.featured),
  };
}

/** Load ONLY available listings (status filter is in the GROQ — sold/rented never
 * leave Sanity). Falls back to the bundled JSON, filtered the same way. */
const loadAvailable = cache(async (): Promise<Property[]> => {
  if (hasSanity) {
    try {
      const docs = await client.fetch<Row[]>(AVAILABLE_PROPERTIES_QUERY, {}, {
        next: { tags: ["property"], revalidate: 3600 },
      });
      // Use Sanity only if it actually returned listings; an empty result (e.g. before
      // migration) falls through to the JSON so the site is never blank during setup.
      if (docs && docs.length) return docs.map(normalize);
    } catch (err) {
      console.error("[data] Sanity non raggiungibile, uso il JSON locale:", err);
    }
  }
  return (raw as Row[]).map(normalize).filter((p) => p.status === "available");
});

/** Public catalogue: sold/rented never reach the site (filtered in GROQ).
 * Require a cover + at least one image — every consumer (Gallery, lightbox) assumes it. */
export async function getAvailable(): Promise<Property[]> {
  return (await loadAvailable()).filter((p) => p.cover && p.images.length > 0);
}

export async function getFeatured(): Promise<Property[]> {
  return (await getAvailable()).filter((p) => p.featured);
}

export async function getBySlug(slug: string): Promise<Property | undefined> {
  return (await getAvailable()).find((p) => p.slug === slug);
}

/** Only the count of sold/rented (home stat): no sensitive data leaves Sanity. */
export async function getSoldCount(): Promise<number> {
  if (hasSanity) {
    try {
      return await client.fetch<number>(SOLD_COUNT_QUERY, {}, {
        next: { tags: ["property"], revalidate: 3600 },
      });
    } catch (err) {
      console.error("[data] Sanity non raggiungibile per il conteggio venduti:", err);
    }
  }
  return (raw as Row[]).map(normalize).filter((p) => p.status !== "available").length;
}

export async function getCitiesWithCount(): Promise<
  { city: string; province: string; count: number }[]
> {
  const counts = new Map<string, number>();
  for (const p of await getAvailable()) {
    counts.set(p.city, (counts.get(p.city) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([city, count]) => ({
      city,
      province: CITIES[city]?.province ?? "MI",
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export type Zone = {
  city: string;
  province: string;
  count: number;
  cover: string | null;
};

/** Top municipalities by AVAILABLE listings (count DESC), capped, each enriched with a
 * cover from one of its available properties. Only cities that actually have inventory
 * appear (getCitiesWithCount derives from getAvailable), so every card has a real photo
 * and count. The home "Cerca per comune" grid reads this; broader coverage lives on
 * /immobili. */
export async function getTopZones(limit = 6): Promise<Zone[]> {
  const available = await getAvailable();
  const counts = await getCitiesWithCount();
  return counts.slice(0, limit).map((c) => ({
    city: c.city,
    province: c.province,
    count: c.count,
    cover: available.find((p) => p.city === c.city)?.cover ?? null,
  }));
}

export function citySlug(city: string): string {
  return city
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function cityFromSlug(slug: string): string | undefined {
  return Object.keys(CITIES).find((c) => citySlug(c) === slug);
}

export async function filterProperties(
  filters: PropertyFilters,
  sort: SortKey = "recent",
): Promise<Property[]> {
  let list = await getAvailable();

  if (filters.q) {
    const q = filters.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q),
    );
  }
  if (filters.city) {
    const c = filters.city.toLowerCase();
    list = list.filter((p) => citySlug(p.city) === c || p.city.toLowerCase() === c);
  }
  if (filters.type) list = list.filter((p) => p.type === filters.type);
  if (filters.minPrice) list = list.filter((p) => (p.price ?? 0) >= filters.minPrice!);
  if (filters.maxPrice)
    list = list.filter((p) => p.price !== null && p.price <= filters.maxPrice!);
  if (filters.minRooms) list = list.filter((p) => (p.rooms ?? 0) >= filters.minRooms!);
  if (filters.minBaths) list = list.filter((p) => (p.baths ?? 0) >= filters.minBaths!);
  if (filters.minSqm) list = list.filter((p) => (p.surfaceSqm ?? 0) >= filters.minSqm!);
  if (filters.energy) list = list.filter((p) => p.energyClass === filters.energy);

  switch (sort) {
    case "price_asc":
      list = [...list].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
      break;
    case "price_desc":
      list = [...list].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
      break;
    case "sqm_desc":
      list = [...list].sort((a, b) => (b.surfaceSqm ?? 0) - (a.surfaceSqm ?? 0));
      break;
    case "sqm_price":
      list = [...list].sort(
        (a, b) => (a.pricePerSqm ?? Infinity) - (b.pricePerSqm ?? Infinity),
      );
      break;
    default:
      // "recent": featured first, then catalogue order (newest first on the source site)
      list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }
  return list;
}

/** Same city or same type; price (±25%) only refines a match, never qualifies alone. */
export async function getSimilar(p: Property, limit = 3): Promise<Property[]> {
  const candidates = (await getAvailable()).filter((x) => x.slug !== p.slug);
  const scored = candidates
    .map((x) => {
      const sameCity = x.city === p.city;
      const sameType = x.type === p.type;
      let score = 0;
      if (sameCity) score += 3;
      if (sameType) score += 2;
      if (
        (sameCity || sameType) &&
        p.price &&
        x.price &&
        Math.abs(x.price - p.price) / p.price <= 0.25
      )
        score += 2;
      return { x, score };
    })
    .filter((s) => s.score >= 2)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.x);
}

export function parseFilters(sp: Record<string, string | string[] | undefined>): {
  filters: PropertyFilters;
  sort: SortKey;
} {
  const s = (k: string) => {
    const v = sp[k];
    return typeof v === "string" && v !== "" ? v : undefined;
  };
  const n = (k: string) => {
    const v = s(k);
    const num = v ? Number(v) : NaN;
    return Number.isFinite(num) && num > 0 ? num : undefined;
  };
  const type = s("tipo");
  const energyRaw = s("classe");
  const sortRaw = s("ordina");
  const sort: SortKey = (
    ["recent", "price_asc", "price_desc", "sqm_desc", "sqm_price"] as const
  ).includes(sortRaw as SortKey)
    ? (sortRaw as SortKey)
    : "recent";
  return {
    filters: {
      q: s("q"),
      city: s("comune"),
      type:
        type === "apartment" ||
        type === "villa" ||
        type === "commercial" ||
        type === "new_construction"
          ? type
          : undefined,
      minPrice: n("prezzo_min"),
      maxPrice: n("prezzo_max"),
      minRooms: n("camere"),
      minBaths: n("bagni"),
      minSqm: n("mq_min"),
      energy: ENERGY_CLASSES.includes(energyRaw as EnergyClass)
        ? (energyRaw as EnergyClass)
        : undefined,
    },
    sort,
  };
}

/** Testimonials from Sanity, with the real Google reviews in agency.ts as fallback. */
export const getTestimonials = cache(async () => {
  if (hasSanity) {
    try {
      const docs = await client.fetch<
        { quote: string; name: string; source: string | null }[]
      >(TESTIMONIALS_QUERY, {}, { next: { tags: ["testimonial"], revalidate: 3600 } });
      if (docs && docs.length) {
        return docs.map((d) => ({
          quote: d.quote,
          name: d.name,
          source: d.source ?? "Recensione Google",
        }));
      }
    } catch (err) {
      console.error("[data] recensioni Sanity non raggiungibili, uso il fallback:", err);
    }
  }
  return FALLBACK_TESTIMONIALS.map((t) => ({
    quote: t.quote,
    name: t.name,
    source: t.source,
  }));
});
