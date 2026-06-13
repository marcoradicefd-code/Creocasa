import type { MetadataRoute } from "next";
import { getAvailable, getCitiesWithCount, citySlug } from "@/lib/data";
import { SITE_URL } from "@/lib/agency";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/immobili",
    "/immobili/mappa",
    "/vendi",
    "/cerca-casa",
    "/calcola-mutuo",
    "/servizi",
    "/chi-siamo",
    "/contatti",
    "/lavora-con-noi",
    "/privacy",
    "/cookie-policy",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const properties = (await getAvailable()).map((p) => ({
    url: `${SITE_URL}/immobili/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const zones = (await getCitiesWithCount()).map((c) => ({
    url: `${SITE_URL}/zone/${citySlug(c.city)}`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...properties, ...zones];
}
