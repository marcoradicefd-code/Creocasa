import type { Metadata } from "next";
import { Check, ShieldCheck, Clock, MapPinned } from "lucide-react";
import { ValuationForm } from "@/components/forms/ValuationForm";
import { AGENCY } from "@/lib/agency";
import { getSoldCount } from "@/lib/data";

export const metadata: Metadata = {
  title: "Vendi casa · Valutazione gratuita",
  description:
    "Scopri quanto vale la tua casa a Solaro e nella Brianza Ovest. Valutazione gratuita e senza impegno con Creocasa, agenzia immobiliare dal 1988.",
};

const POINTS = [
  {
    Icon: MapPinned,
    title: "Valutazione al prezzo reale di zona",
    text: "Niente stime gonfiate: il valore corretto, basato su quanto si vende davvero nella tua via.",
  },
  {
    Icon: ShieldCheck,
    title: "Trasparente e senza impegno",
    text: "Un servizio etico dal 1988. Decidi tu se e quando proseguire, senza alcun vincolo.",
  },
  {
    Icon: Clock,
    title: "Risposta in tempi brevi",
    text: "Ti ricontattiamo per fissare il sopralluogo, di persona, nei giorni che preferisci.",
  },
];

export default async function SellPage() {
  const sold = await getSoldCount();
  return (
    <div className="pt-24 md:pt-28">
      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(420px,540px)] lg:gap-16">
          {/* Pitch */}
          <div className="lg:pt-8">
            <p className="eyebrow">Valutazione gratuita</p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] text-paper md:text-6xl">
              Quanto vale
              <br />
              <em className="text-gold">la tua casa?</em>
            </h1>
            <p className="mt-6 max-w-md text-lg font-light leading-relaxed text-paper-dim">
              Rispondi a poche domande sul tuo immobile. Ti ricontattiamo per una
              valutazione gratuita e senza impegno, fatta di persona da chi
              conosce ogni strada di questo territorio.
            </p>

            <ul className="mt-10 space-y-6">
              {POINTS.map(({ Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-medium text-paper">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-mist">{text}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex items-center gap-3 rounded-xl border hairline bg-surface px-5 py-4">
              <Check className="h-5 w-5 shrink-0 text-gold" aria-hidden />
              <p className="text-sm text-paper-dim">
                Oltre <span className="font-semibold text-paper">{sold}</span>{" "}
                immobili venduti di recente nella Brianza Ovest, con valutazioni
                corrette fin dal primo incontro.
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="lg:pt-2">
            <ValuationForm />
            <p className="mt-4 text-center text-xs text-mist">
              Preferisci il contatto diretto? Chiama {AGENCY.phone} o scrivi a{" "}
              {AGENCY.email}.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
