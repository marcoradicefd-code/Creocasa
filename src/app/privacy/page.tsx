import type { Metadata } from "next";
import { AGENCY } from "@/lib/agency";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Informativa sul trattamento dei dati personali ai sensi del Regolamento UE 2016/679 (GDPR).",
};

export default function PrivacyPage() {
  return (
    <div className="pt-24 md:pt-28">
      <article className="mx-auto max-w-3xl px-5 pb-24 md:px-8">
        <p className="eyebrow">Informativa</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-paper md:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-mist">
          Ai sensi del Regolamento UE 2016/679 (GDPR).
        </p>

        <div className="legal mt-10 space-y-8 text-paper-dim">
          <section>
            <h2>Titolare del trattamento</h2>
            <p>
              Il titolare del trattamento è {AGENCY.legalName} ({AGENCY.name}),
              con sede in {AGENCY.address}. Per qualsiasi richiesta relativa ai
              tuoi dati puoi scrivere a{" "}
              <a href={`mailto:${AGENCY.email}`}>{AGENCY.email}</a> o chiamare il{" "}
              {AGENCY.phone}.
            </p>
          </section>

          <section>
            <h2>Quali dati raccogliamo</h2>
            <p>
              Raccogliamo i dati che ci fornisci volontariamente compilando i
              moduli del sito (valutazione, richiesta di ricerca, contatto,
              candidatura): nome, recapito telefonico, email e le informazioni
              sull&apos;immobile o sulla ricerca che ci comunichi. Non è prevista
              alcuna registrazione: i moduli del sito preparano un messaggio che
              invii tu stesso tramite WhatsApp o email.
            </p>
          </section>

          <section>
            <h2>Finalità e base giuridica</h2>
            <p>
              Trattiamo i dati per rispondere alle tue richieste, fornirti i
              nostri servizi di intermediazione immobiliare e, dove richiesto,
              valutare la tua candidatura. La base giuridica è l&apos;esecuzione
              di misure precontrattuali e il consenso che presti inviando la
              richiesta.
            </p>
          </section>

          <section>
            <h2>Conservazione</h2>
            <p>
              Conserviamo i dati per il tempo necessario a gestire la tua
              richiesta e ad adempiere agli obblighi di legge, dopodiché vengono
              cancellati o resi anonimi.
            </p>
          </section>

          <section>
            <h2>I tuoi diritti</h2>
            <p>
              Puoi in ogni momento chiedere l&apos;accesso, la rettifica, la
              cancellazione o la limitazione del trattamento dei tuoi dati, e
              opporti al trattamento, scrivendo a{" "}
              <a href={`mailto:${AGENCY.email}`}>{AGENCY.email}</a>. Hai inoltre
              diritto di proporre reclamo al Garante per la protezione dei dati
              personali.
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
