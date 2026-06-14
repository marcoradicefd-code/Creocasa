// Imposta status: 'sold' sui 25 immobili con sticker "VENDUTO/VENDUTA" rilevati
// dall'audit delle copertine. L'invariante GROQ (status == "available") li nasconde
// subito dal sito pubblico. NON tocca copertine/immagini, NON cancella documenti:
// solo il set dello status.
//
// Niente write token in .env (revocato): usa getCliClient() + il login CLI dell'utente.
//
//   DRY-RUN (sola lettura, default):
//     npx sanity exec scripts/set-sold.mjs --with-user-token
//   APPLY (scrittura, una transaction atomica):
//     APPLY=1 npx sanity exec scripts/set-sold.mjs --with-user-token
//
// In APPLY salva scripts/sold-applied-<timestamp>.json (record per riattivarli in futuro
// se l'agenzia conferma che alcuni sono ancora in vendita).

import { getCliClient } from "sanity/cli";
import { writeFileSync } from "node:fs";

// I 25 slug "VENDUTO/VENDUTA" dell'audit. ESCLUSI di proposito: i 3 "IN TRATTATIVA"
// e caronno-pertusella-va-terreno-edificabile (restano available, copertina a mano).
const SLUGS = [
  // Solaro (16)
  "2-locali-in-piccola-palazzina-con-basse-spese-di-gestione",
  "3-locali-oltre-i-servizi-3",
  "8224",
  "duplex-su-due-piani-in-piccola-palazzina",
  "in-unita-immobiliare-di-sole-tre-famiglie",
  "solaro-mi-2-locali-con-terrazzo-di-recente-costruzione",
  "solaro-mi-2-locali-oltre-i-servizi-con-due-ampi-terrazzi",
  "solaro-mi-3-locali-con-box-senza-spese-condominiali",
  "solaro-mi-3-locali-con-cucina-abitabile-e-terrazzino",
  "solaro-mi-3-locali-con-cucina-abitabile-servizi-e-box",
  "solaro-mi-4-locali-con-cucina-abitabile-e-servizi",
  "solaro-mi-indipendente-4-locali-oltre-i-doppi-servizi-vicinanze-stazione-saronno-sud",
  "solaro-mi-luminoso-appartamento-in-villa-bifamiliare",
  "solaro-mi-trilocale-con-possibilita-di-acquisto-box-e-giardino-privato",
  "solaro-mi-ultimo-piano-panoramico-2-locali-con-terrazzo",
  "solaro-mi-villa-bifamiliare-con-giardino-e-tre-box",
  // Ceriano Laghetto (4)
  "3-locali-oltre-i-servizi-e-box-doppio-al-centro-del-paese",
  "ceriano-laghetto-mb-3-locali-ultimo-piano-libero-subito",
  "ceriano-laghetto-mb-casa-indipendente-in-corte-di-4-famiglie",
  "ceriano-laghetto-mb-tre-locali-al-confine-con-saronno-con-ampi-spazi-esterni",
  // Caronno Pertusella (1)
  "caronno-pertusella-va-2-locali-mansardato",
  // Cogliate (1)
  "cogliate-mb-3-locali-con-cucina-abitabile-e-servizi",
  // Limbiate (1)
  "limbiate-mb-2-locali-con-cucina-abitabile-e-servizi",
  // Cislago (1)
  "cislago-va-3-locali-oltre-i-servizicantina-box-e-posto-auto",
  // Rovello Porro (1)
  "rovello-porro-co-porzione-di-bifamiliare",
];

const APPLY = process.env.APPLY === "1"; // gate via ENV, NON flag CLI (sanity exec mangia i flag)

const client = getCliClient({ apiVersion: "2026-02-01" });
if (!client.config().projectId) {
  console.error("✖ projectId non risolto (sanity.cli.ts / env). Avvia con: npx sanity exec ... --with-user-token");
  process.exit(1);
}

console.log(
  `Target: project=${client.config().projectId} dataset=${client.config().dataset} | modalità=${APPLY ? "APPLY (scrittura)" : "DRY-RUN (sola lettura)"}`,
);
console.log(`Slug in lista: ${SLUGS.length}\n`);

// 1) Fetch read-only di tutti i documenti per slug, in un colpo solo.
const docs = await client.fetch(
  `*[_type=="property" && slug.current in $slugs]{ _id, "slug": slug.current, title, status }`,
  { slugs: SLUGS },
);
const bySlug = new Map(docs.map((d) => [d.slug, d]));

// 2) Classificazione + report.
const missing = [];
const already = [];
const toSold = [];
for (const slug of SLUGS) {
  const d = bySlug.get(slug);
  if (!d) {
    missing.push(slug);
    console.log(`✖ NON TROVATO   ${slug}`);
    continue;
  }
  if (d.status === "sold") {
    already.push(d);
    console.log(`= GIÀ sold      ${slug} · ${d.title}`);
    continue;
  }
  toSold.push(d);
  console.log(`→ ${slug} · ${d.title} · status=${d.status} -> sold`);
}

console.log(
  `\nRiepilogo: ${SLUGS.length} in lista | da impostare sold: ${toSold.length} | già sold: ${already.length} | non trovati: ${missing.length}`,
);

// 3) DRY-RUN: nessuna scrittura.
if (!APPLY) {
  console.log(
    "\n[DRY-RUN] Nessuna scrittura eseguita. Per applicare:\n  APPLY=1 npx sanity exec scripts/set-sold.mjs --with-user-token",
  );
  process.exit(0);
}

// 4) APPLY: una sola transaction atomica, solo sui documenti attualmente available.
if (toSold.length === 0) {
  console.log("\nNiente da applicare (nessun documento available tra quelli in lista).");
  process.exit(0);
}

const tx = client.transaction();
for (const d of toSold) tx.patch(d._id, { set: { status: "sold" } });
await tx.commit();

// 5) Log delle modifiche (per eventuale riattivazione futura).
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outPath = `scripts/sold-applied-${stamp}.json`;
writeFileSync(
  outPath,
  JSON.stringify(
    {
      appliedAt: new Date().toISOString(),
      projectId: client.config().projectId,
      dataset: client.config().dataset,
      count: toSold.length,
      items: toSold.map((d) => ({ slug: d.slug, _id: d._id, from: "available", to: "sold" })),
    },
    null,
    2,
  ),
);

console.log(
  `\n✓ APPLICATO: ${toSold.length} immobili impostati a 'sold' in 1 transaction atomica.\n  Log: ${outPath}`,
);
