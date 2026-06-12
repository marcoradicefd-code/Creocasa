import type { Metadata } from "next";
import Link from "next/link";
import { AGENCY } from "@/lib/agency";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Informativa sull'uso dei cookie e delle tecnologie di memorizzazione locale su questo sito.",
};

export default function CookiePolicyPage() {
  return (
    <div className="pt-24 md:pt-28">
      <article className="mx-auto max-w-3xl px-5 pb-24 md:px-8">
        <p className="eyebrow">Informativa</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-paper md:text-5xl">
          Cookie Policy
        </h1>

        <div className="legal mt-10 space-y-8 text-paper-dim">
          <section>
            <h2>Cookie tecnici</h2>
            <p>
              Questo sito è realizzato per ridurre al minimo il tracciamento.
              Utilizziamo esclusivamente tecnologie necessarie al funzionamento:
              non impieghiamo cookie di profilazione di terze parti.
            </p>
          </section>

          <section>
            <h2>Memorizzazione locale dei preferiti</h2>
            <p>
              Quando salvi un immobile tra i{" "}
              <Link href="/preferiti">preferiti</Link>, l&apos;elenco viene
              conservato nella memoria locale del tuo browser (localStorage) sul
              dispositivo che stai usando. Questo dato non viene inviato ai nostri
              server e puoi rimuoverlo in qualsiasi momento svuotando i dati del
              sito dal tuo browser.
            </p>
          </section>

          <section>
            <h2>Mappe e servizi esterni</h2>
            <p>
              Le mappe sono fornite tramite tile di OpenStreetMap e CARTO. Aprendo
              una mappa, il tuo browser richiede le immagini cartografiche
              direttamente a questi servizi. I link di indicazioni stradali
              rimandano a Google Maps, soggetto alle proprie informative.
            </p>
          </section>

          <section>
            <h2>Contatti</h2>
            <p>
              Per qualsiasi domanda sull&apos;uso dei cookie scrivici a{" "}
              <a href={`mailto:${AGENCY.email}`}>{AGENCY.email}</a>.
            </p>
          </section>

          <p className="text-xs text-mist">
            Questo testo è una informativa di base e va verificata e completata
            da un consulente prima della pubblicazione definitiva.
          </p>
        </div>
      </article>
    </div>
  );
}
