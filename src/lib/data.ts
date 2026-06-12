import raw from "@/data/properties.json";
import rawCities from "@/data/cities.json";
import type { Property, PropertyFilters, SortKey } from "./types";

const ALL = raw as Property[];

export const CITIES = rawCities as Record<
  string,
  { lat: number; lng: number; province: string }
>;

/** Public catalogue: sold/rented listings never reach the public site. */
export function getAvailable(): Property[] {
  return ALL.filter((p) => p.status === "available" && p.cover);
}

export function getFeatured(): Property[] {
  return getAvailable().filter((p) => p.featured);
}

export function getBySlug(slug: string): Property | undefined {
  return getAvailable().find((p) => p.slug === slug);
}

export function getSoldCount(): number {
  return ALL.filter((p) => p.status !== "available").length;
}

export function getCitiesWithCount(): { city: string; province: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of getAvailable()) {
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

export function filterProperties(
  filters: PropertyFilters,
  sort: SortKey = "recent",
): Property[] {
  let list = getAvailable();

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

/** Same city or same type, price within ±25%. */
export function getSimilar(p: Property, limit = 3): Property[] {
  const candidates = getAvailable().filter((x) => x.slug !== p.slug);
  const scored = candidates
    .map((x) => {
      let score = 0;
      if (x.city === p.city) score += 3;
      if (x.type === p.type) score += 2;
      if (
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
      energy: s("classe"),
    },
    sort,
  };
}
