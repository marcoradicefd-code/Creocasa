"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import type { Property } from "@/lib/types";
import { useFavorites } from "@/lib/favorites";
import { PropertyCard } from "./PropertyCard";

export function FavoritesGallery({ properties }: { properties: Property[] }) {
  const { favorites } = useFavorites();
  const saved = properties.filter((p) => favorites.includes(p.slug));

  if (saved.length === 0) {
    return (
      <div className="mt-12 rounded-2xl border hairline bg-surface px-6 py-20 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10 text-gold">
          <Heart className="h-6 w-6" aria-hidden />
        </span>
        <p className="mt-6 font-display text-3xl font-semibold text-paper">
          Nessun preferito, per ora
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm text-mist">
          Tocca il cuore su un immobile per salvarlo qui. I preferiti restano su
          questo dispositivo, senza bisogno di registrarti.
        </p>
        <Link
          href="/immobili"
          className="mt-8 inline-flex rounded-full bg-gold px-7 py-3.5 text-base font-medium text-ink transition-colors hover:bg-gold-bright"
        >
          Sfoglia gli immobili
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mt-4 text-sm text-mist">
        {saved.length} {saved.length === 1 ? "immobile salvato" : "immobili salvati"}
        {" "}su questo dispositivo.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {saved.map((p) => (
          <PropertyCard key={p.slug} property={p} />
        ))}
      </div>
    </>
  );
}
