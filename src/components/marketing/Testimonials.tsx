import { Star } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { getTestimonials } from "@/lib/data";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

export async function Testimonials() {
  const items = await getTestimonials();
  return (
    <section className="border-y hairline bg-ink-deep">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          eyebrow={`${AGENCY.googleRating} su Google · recensioni verificate`}
          align="center"
          title={
            <>
              Chi ha venduto e comprato <em className="text-gold">con noi</em>
            </>
          }
        />

        <Reveal className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
          {items.map((t) => (
            <figure
              key={t.name}
              className="gs-reveal flex flex-col rounded-2xl border hairline bg-surface p-7 shadow-card"
            >
              <div className="flex gap-1" aria-label="5 stelle su 5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-gold text-gold" aria-hidden />
                ))}
              </div>
              <blockquote className="mt-5 flex-1 font-display text-lg font-medium italic leading-relaxed text-paper">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-6 text-sm">
                <span className="font-medium text-paper">{t.name}</span>
                <span className="text-mist"> · {t.source}</span>
              </figcaption>
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
