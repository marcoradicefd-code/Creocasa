import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { citySlug } from "@/lib/data";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

export interface ZoneEntry {
  city: string;
  province: string;
  count: number;
  cover: string | null;
}

export function ZoneGrid({ zones }: { zones: ZoneEntry[] }) {
  return (
    <section className="border-y hairline bg-ink-deep">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          eyebrow="Il territorio"
          align="center"
          title={
            <>
              Cerca <em className="text-gold">per comune</em>
            </>
          }
          lede="Lavoriamo dove viviamo: ogni valutazione parte dalla conoscenza diretta della via, del quartiere, del mercato."
        />

        <Reveal className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {zones.map((z) => (
            <Link
              key={z.city}
              href={`/zone/${citySlug(z.city)}`}
              className="gs-reveal group relative overflow-hidden rounded-2xl border hairline"
            >
              <div className="relative aspect-[5/4]">
                {z.cover ? (
                  <Image
                    src={z.cover}
                    alt={`Immobili a ${z.city}`}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover opacity-75 transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.05] group-hover:opacity-95"
                  />
                ) : (
                  <div className="absolute inset-0 bg-surface" />
                )}
                <div className="absolute inset-0 scrim-b" aria-hidden />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                <p className="flex items-center gap-1.5 font-display text-xl font-semibold text-paper md:text-2xl">
                  <MapPin className="h-4 w-4 text-gold" aria-hidden />
                  {z.city}
                </p>
                <p className="mt-1 text-xs text-paper-dim">
                  {z.count > 0
                    ? `${z.count} ${z.count === 1 ? "immobile disponibile" : "immobili disponibili"}`
                    : "Su richiesta"}
                </p>
              </div>
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
