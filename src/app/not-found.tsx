import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <p className="eyebrow">Errore 404</p>
      <h1 className="mt-4 font-display text-6xl font-semibold text-paper md:text-8xl">
        Pagina <em className="text-gold">non trovata</em>
      </h1>
      <p className="mt-5 max-w-md text-base font-light text-mist">
        La pagina che cerchi non esiste o è stata spostata. Forse l&apos;immobile
        è già stato venduto. Ripartiamo dall&apos;inizio.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
        >
          Torna alla home
        </Link>
        <Link
          href="/immobili"
          className="group inline-flex items-center gap-2 rounded-full border hairline px-7 py-3.5 text-sm text-paper transition-colors hover:border-gold hover:text-gold"
        >
          Vedi gli immobili
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
