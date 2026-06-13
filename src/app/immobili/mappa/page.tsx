import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAvailable } from "@/lib/data";
import { GoogleMap } from "@/components/map/GoogleMap";
import { PropertyCard } from "@/components/property/PropertyCard";

export const metadata: Metadata = {
  title: "Immobili sulla mappa",
  description:
    "Esplora le case in vendita a Solaro e nella Brianza Ovest sul territorio. Apri la scheda di ogni immobile per vederne la posizione sulla mappa.",
};

export default async function MapPage() {
  const properties = (await getAvailable()).filter((p) => p.lat && p.lng);

  return (
    <div className="pt-24 md:pt-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Mappa</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-paper md:text-4xl">
              Gli immobili <em className="text-gold">sul territorio</em>
            </h1>
            <p className="mt-2 text-sm text-mist">
              {properties.length} immobili in vendita nella Brianza Ovest. Apri una
              scheda per la mappa del singolo immobile.
            </p>
          </div>
          <Link
            href="/immobili"
            className="flex items-center gap-2 rounded-full border hairline px-5 py-2.5 text-sm text-paper-dim transition-colors hover:border-gold hover:text-gold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Torna all&apos;elenco
          </Link>
        </div>

        {/* Territory overview */}
        <div className="mt-8">
          <GoogleMap
            lat={45.6}
            lng={9.08}
            zoom={11}
            label="Brianza Ovest: la zona servita da Creocasa"
            height="56vh"
            showDirections={false}
          />
        </div>

        {/* Browsable catalogue */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p, i) => (
            <PropertyCard key={p.slug} property={p} priority={i < 3} />
          ))}
        </div>
      </div>

      <div className="h-24" />
    </div>
  );
}
