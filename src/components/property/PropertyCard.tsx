"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { BedDouble, Bath, Ruler, ArrowRight } from "lucide-react";
import type { Property } from "@/lib/types";
import { formatPrice, TYPE_LABEL } from "@/lib/format";
import { FavoriteButton } from "./FavoriteButton";
import { cn, EASE_OUT_STRONG } from "@/lib/utils";

export function PropertyCard({
  property,
  priority = false,
  className,
  imageSizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
}: {
  property: Property;
  priority?: boolean;
  className?: string;
  imageSizes?: string;
}) {
  const p = property;
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: EASE_OUT_STRONG }}
      className={cn("group relative", className)}
    >
      <Link
        href={`/immobili/${p.slug}`}
        className="block overflow-hidden rounded-2xl border hairline bg-surface shadow-card transition-[border-color,box-shadow] duration-200 hover:border-gold/60 hover:shadow-card-hover"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          {p.cover ? (
            <Image
              src={p.cover}
              alt={p.title}
              fill
              sizes={imageSizes}
              priority={priority}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : null}
          <div className="absolute inset-x-0 bottom-0 h-1/2 scrim-b" aria-hidden />
          <div className="absolute left-4 top-4 flex gap-2">
            <span className="rounded-full bg-ink/65 px-3 py-1 text-[0.7rem] font-medium uppercase tracking-wider text-paper backdrop-blur-sm">
              {TYPE_LABEL[p.type]}
            </span>
          </div>
          <p className="absolute bottom-4 left-4 right-16 text-sm font-medium text-paper">
            {p.city} <span className="text-paper-dim">({p.province})</span>
          </p>
        </div>

        <div className="p-5">
          <h3 className="line-clamp-2 min-h-[2.6em] font-display text-xl font-semibold leading-snug text-paper">
            {p.shortTitle}
          </h3>

          <div className="mt-3 flex items-center gap-4 text-[0.8rem] text-mist">
            {p.rooms ? (
              <span className="flex items-center gap-1.5">
                <BedDouble className="h-4 w-4" aria-hidden />
                {p.rooms} {p.rooms === 1 ? "camera" : "camere"}
              </span>
            ) : null}
            {p.baths ? (
              <span className="flex items-center gap-1.5">
                <Bath className="h-4 w-4" aria-hidden />
                {p.baths} {p.baths === 1 ? "bagno" : "bagni"}
              </span>
            ) : null}
            {p.surfaceSqm ? (
              <span className="flex items-center gap-1.5">
                <Ruler className="h-4 w-4" aria-hidden />
                {p.surfaceSqm} m²
              </span>
            ) : null}
          </div>

          <div className="mt-4 flex items-center justify-between border-t hairline pt-4">
            <p className="text-lg font-semibold tabular-nums text-gold">
              {formatPrice(p.price)}
            </p>
            <span className="flex items-center gap-1 text-sm text-paper-dim transition-colors duration-200 group-hover:text-gold">
              Dettagli
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
            </span>
          </div>
        </div>
      </Link>
      <FavoriteButton slug={p.slug} className="absolute right-4 top-4" />
    </motion.article>
  );
}
