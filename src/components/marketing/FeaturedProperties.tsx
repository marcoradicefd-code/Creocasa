import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BedDouble, Bath, Ruler } from "lucide-react";
import type { Property } from "@/lib/types";
import { formatPrice, TYPE_LABEL } from "@/lib/format";
import { PropertyCard } from "@/components/property/PropertyCard";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

/** Editorial split: one lead listing at full height, the rest as compact cards. */
export function FeaturedProperties({ properties }: { properties: Property[] }) {
  if (properties.length === 0) return null;
  const [lead, ...rest] = properties;

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          eyebrow="Selezione del mese"
          title={
            <>
              Immobili <em className="text-gold">in evidenza</em>
            </>
          }
        />
        <Link
          href="/immobili"
          className="group mb-1 flex items-center gap-1.5 text-sm text-paper-dim transition-colors hover:text-gold"
        >
          Tutti gli immobili
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>

      <Reveal className="mt-12 grid gap-6 lg:grid-cols-2">
        {/* Lead listing: photography gets the full card */}
        <article className="gs-reveal group relative lg:row-span-2">
          <Link
            href={`/immobili/${lead.slug}`}
            className="block h-full overflow-hidden rounded-2xl border hairline shadow-card transition-[border-color,box-shadow] duration-200 hover:border-gold/60 hover:shadow-card-hover"
          >
            <div className="relative h-full min-h-[440px] w-full lg:min-h-[420px]">
              {lead.cover ? (
                <Image
                  src={lead.cover}
                  alt={lead.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : null}
              <div className="absolute inset-0 scrim-b" aria-hidden />
              <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
                <p className="eyebrow">{TYPE_LABEL[lead.type]} · {lead.city} ({lead.province})</p>
                <h3 className="mt-2 max-w-md font-display text-3xl font-semibold leading-tight text-paper md:text-4xl">
                  {lead.shortTitle}
                </h3>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-paper-dim">
                  {lead.rooms ? (
                    <span className="flex items-center gap-1.5">
                      <BedDouble className="h-4 w-4" aria-hidden /> {lead.rooms} camere
                    </span>
                  ) : null}
                  {lead.baths ? (
                    <span className="flex items-center gap-1.5">
                      <Bath className="h-4 w-4" aria-hidden /> {lead.baths} bagni
                    </span>
                  ) : null}
                  {lead.surfaceSqm ? (
                    <span className="flex items-center gap-1.5">
                      <Ruler className="h-4 w-4" aria-hidden /> {lead.surfaceSqm} m²
                    </span>
                  ) : null}
                </div>
                <p className="mt-5 text-2xl font-semibold tabular-nums text-gold">
                  {formatPrice(lead.price)}
                </p>
              </div>
            </div>
          </Link>
        </article>

        {/* Supporting listings, two columns inside the right half */}
        <div className="grid gap-6 sm:grid-cols-2 lg:row-span-2">
          {rest.slice(0, 4).map((p) => (
            <div key={p.slug} className="gs-reveal">
              <PropertyCard property={p} imageSizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
