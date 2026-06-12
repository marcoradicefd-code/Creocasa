import type { Metadata } from "next";
import Link from "next/link";
import { Banknote, Percent, CalendarClock } from "lucide-react";
import { MortgageCalc } from "@/components/property/MortgageCalc";
import { AGENCY } from "@/lib/agency";

export const metadata: Metadata = {
  title: "Calcola il mutuo",
  description:
    "Stima la rata mensile del tuo mutuo a tasso fisso. Imposta importo, anticipo, tasso e durata. Poi affidati a Creocasa per le migliori condizioni bancarie.",
};

const NOTES = [
  {
    Icon: Banknote,
    title: "Quanto serve di anticipo",
    text: "In genere le banche finanziano fino all'80% del valore. L'anticipo copre la parte restante e le spese.",
  },
  {
    Icon: Percent,
    title: "Tasso fisso o variabile",
    text: "Questa stima usa un tasso fisso. Il tasso reale dipende da profilo, durata e banca.",
  },
  {
    Icon: CalendarClock,
    title: "La durata conta",
    text: "Allungare la durata abbassa la rata ma aumenta gli interessi totali. Troviamo l'equilibrio giusto.",
  },
];

export default function MortgagePage() {
  return (
    <div className="pt-24 md:pt-28">
      <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Strumenti</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-paper md:text-6xl">
            Calcola <em className="text-gold">la rata</em> del mutuo
          </h1>
          <p className="mt-6 text-lg font-light leading-relaxed text-paper-dim">
            Fatti un&apos;idea della rata mensile prima di iniziare la ricerca.
            Sposta i cursori per vedere come cambia in base a importo, anticipo,
            tasso e durata.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(360px,420px)] lg:gap-16">
          <div className="order-2 lg:order-1">
            <dl className="space-y-7">
              {NOTES.map(({ Icon, title, text }) => (
                <div key={title} className="flex gap-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <dt className="font-medium text-paper">{title}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-mist">{text}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="mt-10 rounded-2xl border border-gold/25 bg-surface p-7">
              <h2 className="font-display text-2xl font-semibold text-paper">
                Ti aiutiamo con il finanziamento
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-paper-dim">
                Supportiamo il compratore nell&apos;accesso al credito alle
                migliori condizioni del mercato bancario. Parlane con noi: la
                consulenza è inclusa nel nostro servizio.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/contatti"
                  className="rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
                >
                  Parla con noi
                </Link>
                <a
                  href={`tel:${AGENCY.phoneHref}`}
                  className="rounded-full border hairline px-6 py-3 text-sm text-paper transition-colors hover:border-gold hover:text-gold"
                >
                  {AGENCY.phone}
                </a>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:sticky lg:top-28 lg:h-fit">
            <MortgageCalc />
          </div>
        </div>
      </section>
    </div>
  );
}
