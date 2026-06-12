/** Agency facts scraped from creocasa.net (June 2026). Single source of truth for contact data. */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.creocasa.net";

export const AGENCY = {
  name: "Creocasa",
  legalName: "Studio Solaro Di Ciranna Paolo Giovanni",
  foundedYear: 1988,
  address: "Via Pertini 2, 20020 Solaro (MI)",
  email: "info@creocasa.net",
  phone: "02 9693202",
  phoneHref: "+3929693202",
  mobile: "333 6661195",
  mobileHref: "+393336661195",
  whatsapp: "393336661195",
  office: { lat: 45.6168, lng: 9.0805 },
  googleRating: "4,9",
} as const;

export const TEAM = [
  {
    name: "Paolo Giovanni Ciranna",
    role: "Titolare · Agente immobiliare",
    bio: "37 anni di esperienza come agente immobiliare sul territorio della Brianza Ovest.",
  },
  {
    name: "Giovanni Glaviano",
    role: "Agente immobiliare",
    bio: "18 anni di esperienza al fianco di chi compra e di chi vende casa.",
  },
] as const;

export const MISSION =
  "Creocasa è un gruppo immobiliare che opera dal 1988 e nasce dall'esperienza maturata in una delle più note reti in franchising immobiliari italiane. La nostra missione è essere vicini al cliente: garantire nella vendita e nella locazione un servizio sempre trasparente ed etico, mettendo al centro le sue esigenze economiche e finanziarie, di acquisto e di affitto, valutando insieme la soluzione migliore.";

/** From creocasa.net/servizi: "I vantaggi di vendere e locare con Creocasa" */
export const SERVICES = [
  {
    title: "Conoscenza del territorio",
    text: "Conoscenza dettagliata della zona e dell'andamento del mercato, frutto di un'esperienza che dura dal 1988.",
  },
  {
    title: "Valutazione al reale prezzo di mercato",
    text: "La profonda conoscenza della realtà locale ci permette valutazioni corrette, rispondenti a domanda e offerta della zona.",
  },
  {
    title: "Acquirenti selezionati",
    text: "Disponibilità e selezione di numerosi acquirenti già qualificati per il tuo immobile.",
  },
  {
    title: "Gestione di visite e appuntamenti",
    text: "Organizziamo e gestiamo ogni visita all'immobile, filtrando solo i contatti realmente interessati.",
  },
  {
    title: "Pubblicità multicanale",
    text: "La tua casa promossa sui principali portali e canali, con foto e presentazione professionali.",
  },
  {
    title: "Valutazione gratuita",
    text: "Valutazione gratuita e senza impegno del tuo immobile, per la vendita e per la locazione.",
  },
  {
    title: "Assistenza finanziaria",
    text: "Supportiamo il compratore nell'accesso al credito alle migliori condizioni del mercato bancario.",
  },
  {
    title: "Fino all'atto notarile",
    text: "Assistenza in tutte le fasi della compravendita e della locazione: fino alla stipula dell'atto e alla firma del contratto.",
  },
] as const;

/** Core municipalities served (from the agency's own listing page title). */
export const CORE_ZONES = [
  "Solaro",
  "Saronno",
  "Limbiate",
  "Ceriano Laghetto",
  "Cogliate",
  "Cesate",
  "Caronno Pertusella",
] as const;

/* Real verbatim Google reviews, as published on the agency's site (Trustindex widget). */
export const TESTIMONIALS = [
  {
    quote:
      "Ho avuto il piacere di svolgere la mia pratica con Creocasa ed ho trovato una professionalità e una cortesia ineccepibile. Ringrazio in particolare Giovanni, veramente al top. Consiglio vivamente a tutti.",
    name: "Giampiero Atzei",
    source: "Recensione Google",
  },
  {
    quote:
      "Persone preparatissime, ti seguono con professionalità fino all'atto dal notaio. Particolarmente il signor Giovanni, persona squisita nello spiegarti i pro e i contro dell'immobile. Consigliatissimo.",
    name: "Gennaro Fertuso",
    source: "Recensione Google",
  },
  {
    quote:
      "Complimenti per la vostra professionalità e disponibilità nel seguire passo a passo l'acquisto della casa. Trasparenza e precisione.",
    name: "Fabio Pusterla",
    source: "Recensione Google",
  },
  {
    quote:
      "Grande professionalità, serietà e precisione; vivamente consigliato. Una particolare menzione e ringraziamento a Giovanni.",
    name: "Simone Alisi",
    source: "Recensione Google",
  },
  {
    quote:
      "Mi sono trovata molto bene per l'acquisto della mia casa. Molto professionali e precisi. Grazie mille.",
    name: "Maria Piepoli",
    source: "Recensione Google",
  },
  {
    quote:
      "Ottima assistenza, prestata con la dovuta professionalità. Vorrei, senza fare un torto a nessuno, menzionare soprattutto Simone. Grazie a tutti!",
    name: "Diana D.M.",
    source: "Recensione Google",
  },
] as const;

export function waLink(message: string) {
  return `https://wa.me/${AGENCY.whatsapp}?text=${encodeURIComponent(message)}`;
}
