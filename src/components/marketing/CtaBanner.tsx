import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { BreathingGlow } from "@/components/motion/BreathingGlow";

export function CtaBanner() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <Reveal>
        <div className="gs-reveal relative overflow-hidden rounded-3xl border border-gold/25 bg-surface px-7 py-16 text-center md:px-16 md:py-24">
          <BreathingGlow className="-top-32 left-1/2 h-72 w-[42rem] -translate-x-1/2" />
          <p className="eyebrow">Valutazione gratuita</p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-semibold leading-tight text-paper md:text-6xl">
            Quanto vale <em className="text-gold">la tua casa?</em>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-base font-light text-mist">
            Raccontaci il tuo immobile: lo valutiamo di persona, al reale prezzo
            di mercato della tua via.
          </p>
          <div className="mt-9">
            <Link
              href="/vendi"
              className="group inline-flex items-center gap-2 rounded-full bg-gold px-8 py-4 text-base font-medium text-ink transition-colors duration-200 hover:bg-gold-bright"
            >
              Richiedi la valutazione
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
          <p className="mt-5 text-xs text-mist">Senza impegno · Risposta entro 48 ore</p>
        </div>
      </Reveal>
    </section>
  );
}
