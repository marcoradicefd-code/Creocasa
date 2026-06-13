import type { Metadata } from "next";
import { getAvailable } from "@/lib/data";
import { FavoritesGallery } from "@/components/property/FavoritesGallery";

export const metadata: Metadata = {
  title: "I tuoi preferiti",
  description:
    "Gli immobili che hai salvato su questo dispositivo. Nessuna registrazione richiesta.",
  robots: { index: false, follow: true },
};

export default async function FavoritesPage() {
  const properties = await getAvailable();
  return (
    <div className="pt-24 md:pt-28">
      <section className="mx-auto max-w-7xl px-5 pb-24 md:px-8">
        <p className="eyebrow">La tua selezione</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-paper md:text-5xl">
          I tuoi <em className="text-gold">preferiti</em>
        </h1>
        <FavoritesGallery properties={properties} />
      </section>
    </div>
  );
}
