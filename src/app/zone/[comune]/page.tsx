import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Map } from "lucide-react";
import {
  getAvailable,
  getCitiesWithCount,
  citySlug,
  cityFromSlug,
  CITIES,
} from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { PropertyCard } from "@/components/property/PropertyCard";
import { GoldRule } from "@/components/motion/Reveal";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { SITE_URL } from "@/lib/agency";

export async function generateStaticParams() {
  return (await getCitiesWithCount()).map((c) => ({ comune: citySlug(c.city) }));
}

async function resolve(slug: string) {
  const city = cityFromSlug(slug);
  if (!city) return null;
  const list = (await getAvailable()).filter((p) => p.city === city);
  if (!list.length) return null;
  return { city, list, province: CITIES[city]?.province ?? "MI" };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ comune: string }>;
}): Promise<Metadata> {
  const { comune } = await params;
  const data = await resolve(comune);
  if (!data) return { title: "Zona non trovata" };
  return {
    title: `Case in vendita a ${data.city}`,
    description: `${data.list.length} immobili in vendita a ${data.city} (${data.province}). Appartamenti, ville e case con Creocasa, agenzia del territorio dal 1988.`,
    alternates: { canonical: `${SITE_URL}/zone/${comune}` },
  };
}

export default async function ZonePage({
  params,
}: {
  params: Promise<{ comune: string }>;
}) {
  const { comune } = await params;
  const data = await resolve(comune);
  if (!data) notFound();

  const { city, list, province } = data;
  const prices = list.map((p) => p.price).filter((p): p is number => p !== null);
  const minPrice = prices.length ? Math.min(...prices) : null;

  const otherZones = (await getCitiesWithCount())
    .filter((c) => c.city !== city)
    .slice(0, 6);

  return (
    <div className="pt-24 md:pt-28">
      <section className="mx-auto max-w-7xl px-5 md:px-8">
        <nav aria-label="Percorso" className="text-xs text-mist">
          <Link href="/immobili" className="transition-colors hover:text-paper-dim">
            Immobili
          </Link>
          <span className="px-1.5">/</span>
          <span className="text-paper-dim">{city}</span>
        </nav>

        <header className="mt-6 max-w-3xl">
          <p className="eyebrow">Zona · {province}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-paper md:text-6xl">
            Case in vendita a <em className="text-gold">{city}</em>
          </h1>
          <GoldRule className="mt-5 w-16" />
          <p className="mt-6 text-lg font-light leading-relaxed text-paper-dim">
            {list.length}{" "}
            {list.length === 1 ? "immobile disponibile" : "immobili disponibili"} a{" "}
            {city}
            {minPrice ? `, a partire da ${formatPrice(minPrice)}` : ""}. Conosciamo
            questo comune strada per strada: affidati a chi lo vive ogni giorno.
          </p>
        </header>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => (
            <PropertyCard key={p.slug} property={p} priority={i < 3} />
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            href={`/immobili?comune=${comune}`}
            className="group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
          >
            Filtra tutti gli immobili a {city}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link
            href="/immobili/mappa"
            className="inline-flex items-center gap-2 rounded-full border hairline px-7 py-3.5 text-sm text-paper transition-colors hover:border-gold hover:text-gold"
          >
            <Map className="h-4 w-4" aria-hidden />
            Vedi sulla mappa
          </Link>
        </div>

        {otherZones.length ? (
          <div className="mt-16 border-t hairline pt-8">
            <p className="text-xs uppercase tracking-wider text-mist">Altre zone</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {otherZones.map((z) => (
                <Link
                  key={z.city}
                  href={`/zone/${citySlug(z.city)}`}
                  className="rounded-full border hairline px-4 py-2 text-sm text-paper-dim transition-colors hover:border-gold hover:text-gold"
                >
                  {z.city} <span className="text-mist">({z.count})</span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <CtaBanner />
    </div>
  );
}
