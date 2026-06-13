import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Map } from "lucide-react";
import { filterProperties, getCitiesWithCount, citySlug, parseFilters } from "@/lib/data";
import { FilterBar } from "@/components/listing/FilterBar";
import { SortSelect } from "@/components/listing/SortSelect";
import { PropertyCard } from "@/components/property/PropertyCard";
import { GoldRule } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "Immobili in vendita",
  description:
    "Case, ville e appartamenti in vendita a Solaro, Saronno, Limbiate, Ceriano Laghetto, Cogliate, Cesate e Caronno Pertusella. Filtra per comune, prezzo e tipologia.",
};

export default async function ListingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const { filters, sort } = parseFilters(sp);
  const results = await filterProperties(filters, sort);
  const cities = (await getCitiesWithCount()).map((c) => ({
    city: c.city,
    slug: citySlug(c.city),
    count: c.count,
  }));

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 md:px-8 md:pt-36">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Il catalogo</p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-paper md:text-5xl">
            Immobili <em className="text-gold">in vendita</em>
          </h1>
          <GoldRule className="mt-5 w-16" />
        </div>
        <Link
          href="/immobili/mappa"
          className="group mb-1 flex items-center gap-2 rounded-full border hairline px-5 py-2.5 text-sm text-paper-dim transition-colors hover:border-gold hover:text-gold"
        >
          <Map className="h-4 w-4" aria-hidden />
          Vedi sulla mappa
        </Link>
      </header>

      <div className="mt-10 border-y hairline py-6">
        <Suspense>
          <FilterBar cities={cities} total={results.length} />
        </Suspense>
      </div>

      <div className="mt-6 flex justify-end">
        <Suspense>
          <SortSelect />
        </Suspense>
      </div>

      {results.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p, i) => (
            <PropertyCard key={p.slug} property={p} priority={i < 3} />
          ))}
        </div>
      ) : (
        <div className="mt-16 rounded-2xl border hairline bg-surface px-6 py-20 text-center">
          <p className="font-display text-3xl font-semibold text-paper">
            Nessun immobile con questi criteri
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm text-mist">
            Prova ad allargare i filtri, oppure lasciaci una richiesta: spesso i
            migliori immobili si vendono prima di arrivare online.
          </p>
          <Link
            href="/cerca-casa"
            className="mt-8 inline-flex rounded-full bg-gold px-7 py-3.5 text-base font-medium text-ink transition-colors hover:bg-gold-bright"
          >
            Lascia una richiesta
          </Link>
        </div>
      )}
    </div>
  );
}
