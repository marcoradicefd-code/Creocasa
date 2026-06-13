// One-off migration: imports properties (+ their photos as Sanity assets) and the
// Google reviews from src/data/properties.json + agency.ts into Sanity.
//
// IDEMPOTENT: documents use deterministic _id derived from the source slug, so
// re-running after a partial failure NEVER creates duplicates (already-imported
// docs are skipped). Sanity also content-addresses image assets by hash, so the
// same photo is never stored twice.
//
// Run a dry-run first (counts only, no writes):
//   node --env-file=.env.local scripts/migrate-to-sanity.mjs --dry-run
// Then the real import:
//   node --env-file=.env.local scripts/migrate-to-sanity.mjs
//
// SECURITY: the Editor (write) token MUST be server-only — never a NEXT_PUBLIC_*
// var (those ship in the browser bundle). This script reads SANITY_API_WRITE_TOKEN
// (or SANITY_API_TOKEN) and refuses to run if a write token is exposed as NEXT_PUBLIC_.

import { createClient } from "next-sanity"; // re-exports @sanity/client (resolvable under pnpm)
import { readFileSync } from "node:fs";
import { join } from "node:path";

const DRY_RUN = process.argv.includes("--dry-run");

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN;

const PLACEHOLDERS = new Set([
  "",
  "il-tuo-project-id",
  "your-project-id",
  "il-token-editor",
  "your-editor-token",
]);

// --- Safety checks -----------------------------------------------------------
if (
  Object.keys(process.env).some(
    (k) => k.startsWith("NEXT_PUBLIC_") && /TOKEN|SECRET|WRITE/i.test(k),
  )
) {
  console.error(
    "✖ SICUREZZA: un token/segreto è in una variabile NEXT_PUBLIC_ → finirebbe nel bundle del browser.\n  Rinominala SENZA il prefisso NEXT_PUBLIC_ (es. SANITY_API_WRITE_TOKEN).",
  );
  process.exit(1);
}
if (!projectId || PLACEHOLDERS.has(projectId)) {
  console.error("✖ NEXT_PUBLIC_SANITY_PROJECT_ID mancante o ancora placeholder in .env.local.");
  process.exit(1);
}
if (!DRY_RUN && (!token || PLACEHOLDERS.has(token))) {
  console.error(
    "✖ SANITY_API_WRITE_TOKEN mancante o placeholder. Serve un token Editor VERO (server-only).\n  (Puoi fare prima il conteggio con: --dry-run)",
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: "2026-02-01",
  useCdn: false,
});

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const PUBLIC_DIR = "public";
const props = JSON.parse(readFileSync("src/data/properties.json", "utf8"));

// Real Google reviews (kept in sync with src/lib/agency.ts TESTIMONIALS).
const TESTIMONIALS = [
  { quote: "Ho avuto il piacere di svolgere la mia pratica con Creocasa ed ho trovato una professionalità e una cortesia ineccepibile. Ringrazio in particolare Giovanni, veramente al top. Consiglio vivamente a tutti.", name: "Giampiero Atzei", source: "Recensione Google" },
  { quote: "Persone preparatissime, ti seguono con professionalità fino all'atto dal notaio. Particolarmente il signor Giovanni, persona squisita nello spiegarti i pro e i contro dell'immobile. Consigliatissimo.", name: "Gennaro Fertuso", source: "Recensione Google" },
  { quote: "Complimenti per la vostra professionalità e disponibilità nel seguire passo a passo l'acquisto della casa. Trasparenza e precisione.", name: "Fabio Pusterla", source: "Recensione Google" },
  { quote: "Grande professionalità, serietà e precisione; vivamente consigliato. Una particolare menzione e ringraziamento a Giovanni.", name: "Simone Alisi", source: "Recensione Google" },
  { quote: "Mi sono trovata molto bene per l'acquisto della mia casa. Molto professionali e precisi. Grazie mille.", name: "Maria Piepoli", source: "Recensione Google" },
  { quote: "Ottima assistenza, prestata con la dovuta professionalità. Vorrei, senza fare un torto a nessuno, menzionare soprattutto Simone. Grazie a tutti!", name: "Diana D.M.", source: "Recensione Google" },
];

// --- Count / dry-run ---------------------------------------------------------
const byStatus = props.reduce((m, p) => {
  const s = p.status ?? "available";
  m[s] = (m[s] ?? 0) + 1;
  return m;
}, {});
const totalImages = props.reduce((n, p) => n + (p.images?.length ?? 0), 0);

console.log(`Target Sanity → project=${projectId} dataset=${dataset}`);
console.log(`Immobili: ${props.length}  (per stato: ${JSON.stringify(byStatus)})`);
console.log(`  → pubblici (available): ${byStatus.available ?? 0} · non pubblici (sold/rented): ${(props.length) - (byStatus.available ?? 0)}`);
console.log(`Foto da caricare come asset: ${totalImages}`);
console.log(`Recensioni: ${TESTIMONIALS.length}`);

if (DRY_RUN) {
  console.log("\n[DRY-RUN] Nessuna scrittura eseguita. Rilancia senza --dry-run per importare.");
  process.exit(0);
}

console.log("\nImport idempotente (_id deterministici, salto i già presenti)...\n");

// --- Properties --------------------------------------------------------------
let created = 0;
let skipped = 0;
for (const p of props) {
  const srcSlug = p.slug || slugify(p.shortTitle);
  const _id = `property.${srcSlug}`;

  const existing = await client.getDocument(_id).catch(() => null);
  if (existing) {
    skipped++;
    console.log(`↪ già presente, salto: ${p.shortTitle}`);
    continue;
  }

  // Upload each photo as a Sanity asset (binary, not a local path reference).
  const images = [];
  const list = p.images ?? [];
  for (let i = 0; i < list.length; i++) {
    const imgPath = list[i];
    try {
      const buf = readFileSync(join(PUBLIC_DIR, imgPath));
      const asset = await client.assets.upload("image", buf, {
        filename: imgPath.split("/").pop(),
      });
      images.push({
        _type: "image",
        _key: `${srcSlug}-${i}`,
        asset: { _type: "reference", _ref: asset._id },
      });
    } catch (e) {
      console.warn(`  ⚠ foto non caricata: ${imgPath} (${e.message})`);
    }
  }

  await client.createOrReplace({
    _id,
    _type: "property",
    code: p.code ?? undefined,
    title: p.title,
    shortTitle: p.shortTitle,
    slug: { _type: "slug", current: srcSlug },
    city: p.city,
    province: p.province,
    type: p.type,
    contract: p.contract ?? "sale",
    // Preserve sold/rented exactly → those stay out of the public catalogue (GROQ filter).
    status: p.status ?? "available",
    price: p.price ?? undefined,
    surfaceSqm: p.surfaceSqm ?? undefined,
    gardenSqm: p.gardenSqm ?? undefined,
    rooms: p.rooms ?? undefined,
    baths: p.baths ?? undefined,
    pricePerSqm: p.pricePerSqm ?? undefined,
    availability: p.availability ?? undefined,
    energyClass: p.energyClass ?? undefined,
    energyKwh: p.energyKwh ?? undefined,
    description: p.description ?? undefined,
    location:
      p.lat && p.lng ? { _type: "geopoint", lat: p.lat, lng: p.lng } : undefined,
    images,
    featured: Boolean(p.featured),
  });
  created++;
  console.log(`✓ (${created}) ${p.shortTitle} [${p.status ?? "available"}] — ${images.length} foto`);
}

// --- Testimonials ------------------------------------------------------------
let reviews = 0;
for (let i = 0; i < TESTIMONIALS.length; i++) {
  const r = TESTIMONIALS[i];
  await client.createOrReplace({
    _id: `testimonial.${slugify(r.name)}`,
    _type: "testimonial",
    quote: r.quote,
    name: r.name,
    source: r.source,
    order: i,
  });
  reviews++;
  console.log(`★ recensione: ${r.name}`);
}

console.log(
  `\nFatto: ${created} immobili creati, ${skipped} già presenti, ${reviews} recensioni. ` +
    `Idempotente: puoi rilanciarlo senza creare doppioni.`,
);
