import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  {
    title: "Sopralluogo e valutazione",
    text: "Visitiamo la casa di persona e la valutiamo al reale prezzo di mercato della zona. Gratis, senza impegno.",
  },
  {
    title: "Preparazione e pubblicità",
    text: "Foto professionali e pubblicazione multicanale sui principali portali immobiliari.",
  },
  {
    title: "Visite con acquirenti selezionati",
    text: "Gestiamo appuntamenti e trattative, portando in casa solo contatti realmente qualificati.",
  },
  {
    title: "Fino all'atto notarile",
    text: "Ti accompagniamo in ogni fase: proposta, compromesso, mutuo dell'acquirente, rogito.",
  },
] as const;

export function ProcessSteps() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <SectionHeading
        eyebrow="Vendere con Creocasa"
        title={
          <>
            Come <em className="text-gold">funziona</em>
          </>
        }
        lede="Un metodo affinato in trentotto anni di compravendite, pensato per chi vende casa per la prima volta."
      />

      <Reveal className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4" stagger={0.12}>
        {STEPS.map((s, i) => (
          <div key={s.title} className="gs-reveal relative pt-10">
            <span
              className="pointer-events-none absolute -top-4 left-0 font-display text-[7rem] font-bold leading-none text-paper opacity-[0.08]"
              aria-hidden
            >
              {i + 1}
            </span>
            <h3 className="relative font-display text-2xl font-semibold text-paper">{s.title}</h3>
            <p className="relative mt-3 text-sm font-light leading-relaxed text-mist">{s.text}</p>
          </div>
        ))}
      </Reveal>

      <div className="mt-16">
        <Link
          href="/vendi"
          className="group inline-flex items-center gap-2 rounded-full border border-gold px-7 py-3.5 text-base text-gold transition-colors duration-200 hover:bg-gold hover:text-ink"
        >
          Inizia dalla valutazione gratuita
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
