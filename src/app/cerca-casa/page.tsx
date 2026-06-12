import type { Metadata } from "next";
import Link from "next/link";
import { BellRing, Eye, Handshake } from "lucide-react";
import { BuyerForm } from "@/components/forms/BuyerForm";

export const metadata: Metadata = {
  title: "Cerca casa · Lasciaci la tua richiesta",
  description:
    "Dicci che casa cerchi a Solaro e nella Brianza Ovest. Ti avvisiamo per primo quando arriva l'immobile giusto, anche prima della pubblicazione online.",
};

const POINTS = [
  {
    Icon: BellRing,
    title: "Avviso in anteprima",
    text: "Ti contattiamo appena arriva un immobile in linea con la tua ricerca.",
  },
  {
    Icon: Eye,
    title: "Anche prima del web",
    text: "I migliori immobili spesso si vendono prima ancora di arrivare sui portali.",
  },
  {
    Icon: Handshake,
    title: "Una ricerca seguita",
    text: "Niente liste infinite: selezioniamo solo ciò che davvero corrisponde.",
  },
];

export default function BuyerPage() {
  return (
    <div className="pt-24 md:pt-28">
      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(420px,560px)] lg:gap-16">
          <div className="lg:pt-8">
            <p className="eyebrow">Cerca casa</p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] text-paper md:text-6xl">
              Non trovi
              <br />
              <em className="text-gold">la casa giusta?</em>
            </h1>
            <p className="mt-6 max-w-md text-lg font-light leading-relaxed text-paper-dim">
              Lasciaci la tua richiesta. Conoscere chi cerca ci permette di fare
              incontrare domanda e offerta prima degli altri, spesso prima ancora
              che un immobile venga pubblicato.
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

            <p className="mt-10 text-sm text-mist">
              Preferisci sfogliare il catalogo?{" "}
              <Link href="/immobili" className="text-gold underline underline-offset-4">
                Vedi gli immobili disponibili
              </Link>
              .
            </p>
          </div>

          <div className="lg:pt-2">
            <BuyerForm />
          </div>
        </div>
      </section>
    </div>
  );
}
