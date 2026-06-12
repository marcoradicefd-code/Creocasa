import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SERVICES, MISSION } from "@/lib/agency";
import { Reveal } from "@/components/motion/Reveal";
import { CtaBanner } from "@/components/marketing/CtaBanner";

export const metadata: Metadata = {
  title: "Servizi",
  description:
    "I vantaggi di vendere e affittare con Creocasa: valutazione gratuita, conoscenza del territorio, acquirenti selezionati, assistenza fino al rogito.",
};

export default function ServicesPage() {
  return (
    <div className="pt-24 md:pt-28">
      <section className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="max-w-3xl">
          <p className="eyebrow">I nostri servizi</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] text-paper md:text-6xl">
            Vendere e affittare,
            <br />
            <em className="text-gold">seguiti in ogni passo</em>
          </h1>
          <p className="mt-6 text-lg font-light leading-relaxed text-paper-dim">
            {MISSION}
          </p>
        </div>

        <Reveal className="mt-16 grid gap-px overflow-hidden rounded-2xl border hairline bg-line-soft sm:grid-cols-2 lg:grid-cols-2">
          {SERVICES.map((s, i) => (
            <div
              key={s.title}
              className="gs-reveal flex gap-5 bg-surface p-7 md:p-9"
            >
              <span className="font-display text-3xl font-semibold text-gold/40 tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-paper">
                  {s.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-mist">{s.text}</p>
              </div>
            </div>
          ))}
        </Reveal>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            href="/vendi"
            className="group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
          >
            Richiedi una valutazione
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link
            href="/contatti"
            className="inline-flex items-center gap-2 rounded-full border hairline px-7 py-3.5 text-sm text-paper transition-colors hover:border-gold hover:text-gold"
          >
            Contattaci
          </Link>
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}
