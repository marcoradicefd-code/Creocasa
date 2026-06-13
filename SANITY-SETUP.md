# Creocasa × Sanity — Guida completa al backend

Questo documento contiene **tutto il codice e i passaggi** per collegare il sito Creocasa
a **Sanity**, così che l'agenzia gestisca i contenuti da un pannello, senza programmatori.

Copre **tutti gli aspetti dinamici del sito**:
- **Immobili** (i 48 in vendita + i 26 venduti) con foto, prezzo, caratteristiche, mappa,
  stato (disponibile / venduto), "in evidenza".
- **Recensioni** (le testimonianze in home).
- **Impostazioni sito** (contatti agenzia, team, servizi) — opzionale, sezione finale.

Il sito è già pronto: tutte le pagine leggono i dati **solo** da `src/lib/data.ts`. Cambiamo
la sorgente lì dentro, con **fallback automatico al JSON attuale**: finché Sanity è vuoto o
non configurato, il sito continua a funzionare con i dati di oggi e non si rompe mai.

> Versioni di riferimento (giugno 2026): `sanity` 4.x, `next-sanity` 11.x, Next.js 15.5.
> I comandi usano `pnpm` (il progetto lo usa già).

---

## Indice
1. [Crea il progetto Sanity](#1-crea-il-progetto-sanity)
2. [Installa le dipendenze](#2-installa-le-dipendenze)
3. [Variabili d'ambiente](#3-variabili-dambiente)
4. [Schema dei contenuti](#4-schema-dei-contenuti)
5. [Config Sanity + Studio nel sito](#5-config-sanity--studio-nel-sito)
6. [Client, query e immagini](#6-client-query-e-immagini)
7. [Collega il data layer (`lib/data.ts`)](#7-collega-il-data-layer-libdatats)
8. [Rendi asincrone le pagine](#8-rendi-asincrone-le-pagine)
9. [Configura `next.config.ts` per le immagini](#9-configura-nextconfigts-per-le-immagini)
10. [Script di migrazione (importa 74 immobili + 481 foto)](#10-script-di-migrazione)
11. [Recensioni gestite da Sanity](#11-recensioni-gestite-da-sanity)
12. [Avvio, deploy e accesso per l'agenzia](#12-avvio-deploy-e-accesso-per-lagenzia)
13. [Come l'agenzia usa il pannello](#13-come-lagenzia-usa-il-pannello)
14. [Opzionale: aggiornamento istantaneo (webhook)](#14-opzionale-aggiornamento-istantaneo)
15. [Opzionale: impostazioni sito (contatti, team, servizi)](#15-opzionale-impostazioni-sito)
16. [Checklist finale](#16-checklist-finale)

---

## 1. Crea il progetto Sanity

1. Vai su **https://www.sanity.io** → accedi con l'account giusto (quello dell'agenzia).
2. **Create new project** → nome `Creocasa`, dataset `production` (visibilità **public**:
   serve perché il sito legga gli immobili senza token).
3. Annota il **Project ID** (una stringa tipo `abc12xyz`). Ti servirà più volte.
4. In **API → CORS origins** aggiungi (con *Allow credentials*):
   - `http://localhost:3000`
   - l'URL di produzione, es. `https://www.creocasa.net`
5. In **API → Tokens** crea un token con permessi **Editor** (nome `migrazione`): serve
   **solo** per importare i dati una volta. Tienilo segreto.

---

## 2. Installa le dipendenze

Dalla cartella `creocasa/`:

```bash
pnpm add sanity next-sanity @sanity/vision @sanity/image-url styled-components
```

---

## 3. Variabili d'ambiente

Crea `creocasa/.env.local` (non committarlo):

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID="il-tuo-project-id"
NEXT_PUBLIC_SANITY_DATASET="production"
NEXT_PUBLIC_SANITY_API_VERSION="2026-02-01"

# Read token (Viewer) — il SITO lo usa lato server per leggere i documenti.
# Necessario: questo progetto richiede un token per leggere i documenti via API,
# anche su dataset public. Server-only, mai NEXT_PUBLIC_.
SANITY_API_READ_TOKEN="il-token-viewer"

# Solo per lo script di migrazione (NON pubblico):
SANITY_API_WRITE_TOKEN="il-token-editor"
```

Su Vercel, imposta `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`,
`NEXT_PUBLIC_SANITY_API_VERSION` come Environment Variables (il token di migrazione
serve solo in locale).

---

## 4. Schema dei contenuti

Crea la cartella `creocasa/sanity/schemaTypes/`.

### `sanity/schemaTypes/property.ts`

```ts
import { defineType, defineField, defineArrayMember } from "sanity";
import { HomeIcon } from "@sanity/icons";

export const property = defineType({
  name: "property",
  title: "Immobile",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "main", title: "Principale", default: true },
    { name: "details", title: "Dettagli" },
    { name: "media", title: "Foto e posizione" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Titolo completo",
      type: "string",
      group: "main",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "shortTitle",
      title: "Titolo breve (usato nelle card)",
      type: "string",
      group: "main",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug (indirizzo della pagina)",
      type: "slug",
      group: "main",
      options: { source: "shortTitle", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "code",
      title: "Riferimento",
      type: "string",
      group: "main",
    }),
    defineField({
      name: "status",
      title: "Stato",
      type: "string",
      group: "main",
      initialValue: "available",
      options: {
        layout: "radio",
        list: [
          { title: "Disponibile", value: "available" },
          { title: "Venduto", value: "sold" },
          { title: "Affittato", value: "rented" },
        ],
      },
      description: "Solo gli immobili 'Disponibile' compaiono sul sito.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "featured",
      title: "In evidenza in home",
      type: "boolean",
      group: "main",
      initialValue: false,
    }),
    defineField({
      name: "type",
      title: "Tipologia",
      type: "string",
      group: "main",
      options: {
        layout: "radio",
        list: [
          { title: "Appartamento", value: "apartment" },
          { title: "Villa", value: "villa" },
          { title: "Commerciale", value: "commercial" },
          { title: "Nuova costruzione", value: "new_construction" },
        ],
      },
      initialValue: "apartment",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "contract",
      title: "Contratto",
      type: "string",
      group: "main",
      options: {
        layout: "radio",
        list: [
          { title: "Vendita", value: "sale" },
          { title: "Affitto", value: "rent" },
        ],
      },
      initialValue: "sale",
    }),
    defineField({
      name: "city",
      title: "Comune",
      type: "string",
      group: "main",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "province",
      title: "Provincia (sigla)",
      type: "string",
      group: "main",
      initialValue: "MI",
      validation: (r) => r.required().max(2),
    }),
    defineField({
      name: "price",
      title: "Prezzo (€)",
      type: "number",
      group: "main",
      description: "Lascia vuoto per 'Prezzo su richiesta'.",
    }),

    // Dettagli
    defineField({ name: "surfaceSqm", title: "Superficie (m²)", type: "number", group: "details" }),
    defineField({ name: "gardenSqm", title: "Giardino (m²)", type: "number", group: "details" }),
    defineField({ name: "rooms", title: "Locali", type: "number", group: "details" }),
    defineField({ name: "baths", title: "Bagni", type: "number", group: "details" }),
    defineField({ name: "pricePerSqm", title: "Prezzo al m² (€)", type: "number", group: "details" }),
    defineField({ name: "availability", title: "Disponibilità (testo)", type: "string", group: "details" }),
    defineField({
      name: "energyClass",
      title: "Classe energetica",
      type: "string",
      group: "details",
      options: {
        list: ["A4", "A3", "A2", "A1", "A", "B", "C", "D", "E", "F", "G"],
      },
    }),
    defineField({ name: "energyKwh", title: "Indice energetico (kWh/m² anno)", type: "string", group: "details" }),
    defineField({
      name: "description",
      title: "Descrizione",
      type: "text",
      rows: 8,
      group: "details",
    }),

    // Media + posizione
    defineField({
      name: "images",
      title: "Foto (la prima è la copertina)",
      type: "array",
      group: "media",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Testo alternativo",
              type: "string",
            }),
          ],
        }),
      ],
      validation: (r) => r.min(1).warning("Aggiungi almeno una foto"),
    }),
    defineField({
      name: "location",
      title: "Posizione sulla mappa",
      type: "geopoint",
      group: "media",
      description: "Indicativa, riferita alla zona.",
    }),
  ],
  preview: {
    select: { title: "shortTitle", city: "city", status: "status", media: "images.0" },
    prepare({ title, city, status, media }) {
      const label =
        status === "sold" ? " · VENDUTO" : status === "rented" ? " · AFFITTATO" : "";
      return { title, subtitle: `${city ?? ""}${label}`, media };
    },
  },
});
```

### `sanity/schemaTypes/testimonial.ts`

```ts
import { defineType, defineField } from "sanity";
import { StarIcon } from "@sanity/icons";

export const testimonial = defineType({
  name: "testimonial",
  title: "Recensione",
  type: "document",
  icon: StarIcon,
  fields: [
    defineField({ name: "quote", title: "Testo", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({ name: "name", title: "Nome", type: "string", validation: (r) => r.required() }),
    defineField({ name: "source", title: "Fonte", type: "string", initialValue: "Recensione Google" }),
    defineField({ name: "order", title: "Ordine", type: "number", initialValue: 0 }),
  ],
  preview: {
    select: { title: "name", subtitle: "quote" },
  },
});
```

### `sanity/schemaTypes/index.ts`

```ts
import { property } from "./property";
import { testimonial } from "./testimonial";
// import { siteSettings } from "./siteSettings"; // vedi sezione 15 (opzionale)

export const schemaTypes = [property, testimonial /*, siteSettings */];
```

---

## 5. Config Sanity + Studio nel sito

Lo Studio (il pannello) vive **dentro il sito**, su `/studio` — un solo dominio, un solo deploy.

### `sanity.config.ts` (radice del progetto `creocasa/`)

```ts
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./sanity/schemaTypes";

export default defineConfig({
  name: "creocasa",
  title: "Creocasa",
  basePath: "/studio",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  plugins: [structureTool(), visionTool()],
  schema: { types: schemaTypes },
});
```

### `sanity.cli.ts` (radice)

```ts
import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  },
});
```

### `src/app/studio/[[...tool]]/page.tsx`

```tsx
import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

export const dynamic = "force-static";
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
```

> Il pannello sarà su `http://localhost:3000/studio` (e `tuodominio/studio` in produzione).

> ⚠️ **Prerequisito versioni (verificato giugno 2026):** `sanity@6` richiede **`react ^19.2.2`**
> (`useEffectEvent`), ma il progetto è su `react 19.1.0`. Con React 19.1 la rotta `/studio`
> **non compila** (webpack: `useEffectEvent` non esportato; turbopack: panic di codegen sul
> modulo `sanity`). Per attivarla:
> 1. `pnpm add react@^19.2.2 react-dom@^19.2.2` (e allinea `@types/react`/`@types/react-dom`).
> 2. Il build dello Studio è instabile con Turbopack: usa **webpack** per la build
>    (`next build` senza `--turbopack`) oppure verifica caso per caso.
>
> Lo Studio embedded **non è obbligatorio**: in alternativa usa lo Studio ospitato di Sanity
> (`sanity.io/manage`) o standalone (`npx sanity dev` / `npx sanity deploy`). Il data layer
> (sezioni 6–8) funziona comunque, con fallback al JSON.
> In questo repo il file della rotta è stato lasciato pronto in `.studio-route-pending/`
> (fuori da `app/`, così non rompe il build): spostalo in `src/app/studio/[[...tool]]/`
> dopo l'upgrade di React.

---

## 6. Client, query e immagini

Crea `creocasa/sanity/lib/`.

### `sanity/lib/client.ts`

```ts
import { createClient } from "next-sanity";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-02-01";

// Read token (Viewer), SOLO lato server — mai NEXT_PUBLIC_. Questo progetto Sanity
// richiede un token per leggere i DOCUMENTI via API anche su dataset public (gli
// asset immagine restano pubblici sul CDN). Questo modulo è importato solo da
// lib/data.ts (server), quindi il token non finisce mai nel bundle del browser.
const readToken = process.env.SANITY_API_READ_TOKEN;

/** true solo quando Sanity è configurato E c'è il read token: altrimenti JSON locale. */
export const hasSanity = Boolean(projectId) && Boolean(readToken);

export const client = createClient({
  projectId: projectId || "placeholder",
  dataset,
  apiVersion,
  useCdn: false,
  token: readToken,
  perspective: "published",
});
```

### `sanity/lib/queries.ts`

```ts
import { defineQuery } from "next-sanity";

// SOLO immobili disponibili. L'invariante "venduti/affittati mai pubblici" è spinta
// nel GROQ: i documenti sold/rented (indirizzo, prezzo, foto) non lasciano mai Sanity
// per le pagine pubbliche, invece di affidarsi a un .filter() lato app.
export const AVAILABLE_PROPERTIES_QUERY = defineQuery(`
  *[_type == "property" && status == "available"] | order(featured desc, _createdAt desc){
    code,
    "slug": slug.current,
    title,
    shortTitle,
    city,
    province,
    type,
    contract,
    status,
    price,
    surfaceSqm,
    gardenSqm,
    rooms,
    baths,
    pricePerSqm,
    availability,
    energyClass,
    energyKwh,
    description,
    "lat": location.lat,
    "lng": location.lng,
    "cover": images[0].asset->url,
    "images": images[].asset->url,
    featured
  }
`);

// Solo il CONTEGGIO dei venduti/affittati (per la stat in home): nessun dato sensibile esce.
export const SOLD_COUNT_QUERY = defineQuery(`
  count(*[_type == "property" && status != "available"])
`);

export const TESTIMONIALS_QUERY = defineQuery(`
  *[_type == "testimonial"] | order(order asc, _createdAt asc){
    "quote": quote,
    name,
    source
  }
`);
```

### (Opzionale) `sanity/lib/image.ts`

Le query restituiscono già le URL pronte (`images[].asset->url`), quindi i componenti
attuali funzionano senza modifiche. Se in futuro vuoi URL ritagliate/ottimizzate dal
focal point, usa questo helper:

```ts
import createImageUrlBuilder from "@sanity/image-url";
import { projectId, dataset } from "./client";

const builder = createImageUrlBuilder({ projectId: projectId || "placeholder", dataset });
export const urlFor = (source: Parameters<typeof builder.image>[0]) => builder.image(source);
```

---

## 7. Collega il data layer (`lib/data.ts`)

Sostituisci **tutto** il contenuto di `src/lib/data.ts` con questo. Mantiene le stesse
funzioni di prima (le pagine non cambiano logica), ma legge da Sanity con **fallback al
JSON**. `cache()` di React deduplica la fetch per richiesta.

```ts
import { cache } from "react";
import raw from "@/data/properties.json";
import rawCities from "@/data/cities.json";
import type { Property, PropertyFilters, SortKey } from "./types";
import { client, hasSanity } from "@/sanity/lib/client";
import { AVAILABLE_PROPERTIES_QUERY, SOLD_COUNT_QUERY } from "@/sanity/lib/queries";

export const CITIES = rawCities as Record<
  string,
  { lat: number; lng: number; province: string }
>;

type Row = Partial<Property> & { images?: (string | null)[] | null };

/** Normalizza una riga (Sanity o JSON) nel tipo Property, con default sicuri. */
function normalize(r: Row): Property {
  const images = (r.images ?? []).filter((x): x is string => Boolean(x));
  return {
    code: r.code ?? null,
    slug: r.slug ?? "",
    title: r.title ?? "",
    shortTitle: r.shortTitle ?? r.title ?? "",
    city: r.city ?? "",
    province: r.province ?? "",
    type: (r.type ?? "apartment") as Property["type"],
    contract: (r.contract ?? "sale") as Property["contract"],
    status: (r.status ?? "available") as Property["status"],
    price: r.price ?? null,
    surfaceSqm: r.surfaceSqm ?? null,
    gardenSqm: r.gardenSqm ?? null,
    rooms: r.rooms ?? null,
    baths: r.baths ?? null,
    pricePerSqm: r.pricePerSqm ?? null,
    availability: r.availability ?? null,
    energyClass: (r.energyClass ?? null) as Property["energyClass"],
    energyKwh: r.energyKwh ?? null,
    description: r.description ?? null,
    lat: r.lat ?? null,
    lng: r.lng ?? null,
    cover: r.cover ?? images[0] ?? null,
    images,
    featured: Boolean(r.featured),
  };
}

// Carica SOLO gli immobili disponibili. Il filtro status è nel GROQ: i venduti/affittati
// non vengono mai trasferiti da Sanity. Fallback al JSON locale, filtrato allo stesso modo.
const loadAvailable = cache(async (): Promise<Property[]> => {
  if (hasSanity) {
    try {
      const docs = await client.fetch<Row[]>(AVAILABLE_PROPERTIES_QUERY);
      if (docs) return docs.map(normalize);
    } catch (err) {
      console.error("[data] Sanity non raggiungibile, uso il JSON locale:", err);
    }
  }
  return (raw as Row[]).map(normalize).filter((p) => p.status === "available");
});

/** Catalogo pubblico: venduti/affittati non compaiono mai (filtrati a monte nel GROQ). */
export async function getAvailable(): Promise<Property[]> {
  return (await loadAvailable()).filter((p) => p.cover && p.images.length > 0);
}

export async function getFeatured(): Promise<Property[]> {
  return (await getAvailable()).filter((p) => p.featured);
}

export async function getBySlug(slug: string): Promise<Property | undefined> {
  return (await getAvailable()).find((p) => p.slug === slug);
}

/** Solo il conteggio dei venduti/affittati: nessun dato sensibile esce da Sanity. */
export async function getSoldCount(): Promise<number> {
  if (hasSanity) {
    try {
      return await client.fetch<number>(SOLD_COUNT_QUERY);
    } catch (err) {
      console.error("[data] Sanity non raggiungibile per il conteggio venduti:", err);
    }
  }
  return (raw as Row[]).map(normalize).filter((p) => p.status !== "available").length;
}

export async function getCitiesWithCount(): Promise<
  { city: string; province: string; count: number }[]
> {
  const counts = new Map<string, number>();
  for (const p of await getAvailable()) {
    counts.set(p.city, (counts.get(p.city) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([city, count]) => ({
      city,
      province: CITIES[city]?.province ?? "MI",
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export function citySlug(city: string): string {
  return city
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function cityFromSlug(slug: string): string | undefined {
  return Object.keys(CITIES).find((c) => citySlug(c) === slug);
}

export async function filterProperties(
  filters: PropertyFilters,
  sort: SortKey = "recent",
): Promise<Property[]> {
  let list = await getAvailable();

  if (filters.q) {
    const q = filters.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q),
    );
  }
  if (filters.city) {
    const c = filters.city.toLowerCase();
    list = list.filter((p) => citySlug(p.city) === c || p.city.toLowerCase() === c);
  }
  if (filters.type) list = list.filter((p) => p.type === filters.type);
  if (filters.minPrice) list = list.filter((p) => (p.price ?? 0) >= filters.minPrice!);
  if (filters.maxPrice)
    list = list.filter((p) => p.price !== null && p.price <= filters.maxPrice!);
  if (filters.minRooms) list = list.filter((p) => (p.rooms ?? 0) >= filters.minRooms!);
  if (filters.minBaths) list = list.filter((p) => (p.baths ?? 0) >= filters.minBaths!);
  if (filters.minSqm) list = list.filter((p) => (p.surfaceSqm ?? 0) >= filters.minSqm!);
  if (filters.energy) list = list.filter((p) => p.energyClass === filters.energy);

  switch (sort) {
    case "price_asc":
      list = [...list].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
      break;
    case "price_desc":
      list = [...list].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
      break;
    case "sqm_desc":
      list = [...list].sort((a, b) => (b.surfaceSqm ?? 0) - (a.surfaceSqm ?? 0));
      break;
    case "sqm_price":
      list = [...list].sort(
        (a, b) => (a.pricePerSqm ?? Infinity) - (b.pricePerSqm ?? Infinity),
      );
      break;
    default:
      list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }
  return list;
}

export async function getSimilar(p: Property, limit = 3): Promise<Property[]> {
  const candidates = (await getAvailable()).filter((x) => x.slug !== p.slug);
  const scored = candidates
    .map((x) => {
      let score = 0;
      if (x.city === p.city) score += 3;
      if (x.type === p.type) score += 2;
      if (p.price && x.price && Math.abs(x.price - p.price) / p.price <= 0.25) score += 2;
      return { x, score };
    })
    .filter((s) => s.score >= 2)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.x);
}

export function parseFilters(sp: Record<string, string | string[] | undefined>): {
  filters: PropertyFilters;
  sort: SortKey;
} {
  const s = (k: string) => {
    const v = sp[k];
    return typeof v === "string" && v !== "" ? v : undefined;
  };
  const n = (k: string) => {
    const v = s(k);
    const num = v ? Number(v) : NaN;
    return Number.isFinite(num) && num > 0 ? num : undefined;
  };
  const type = s("tipo");
  const sortRaw = s("ordina");
  const sort: SortKey = (
    ["recent", "price_asc", "price_desc", "sqm_desc", "sqm_price"] as const
  ).includes(sortRaw as SortKey)
    ? (sortRaw as SortKey)
    : "recent";
  return {
    filters: {
      q: s("q"),
      city: s("comune"),
      type:
        type === "apartment" ||
        type === "villa" ||
        type === "commercial" ||
        type === "new_construction"
          ? type
          : undefined,
      minPrice: n("prezzo_min"),
      maxPrice: n("prezzo_max"),
      minRooms: n("camere"),
      minBaths: n("bagni"),
      minSqm: n("mq_min"),
      energy: s("classe"),
    },
    sort,
  };
}
```

> Nota: `citySlug`, `cityFromSlug`, `parseFilters` restano **sincrone** (non toccano i dati).
> Tutte le altre ora sono `async`: vanno chiamate con `await` (prossima sezione).

---

## 8. Rendi asincrone le pagine

Le funzioni dati sono ora `async`. Aggiungi `await` (e `async` alla funzione di pagina) dove
vengono usate. Ecco **tutti** i punti da toccare.

### `src/app/page.tsx`
```diff
-export default function HomePage() {
-  const available = getAvailable();
-  const featured = getFeatured();
+export default async function HomePage() {
+  const available = await getAvailable();
+  const featured = await getFeatured();
   const heroProperty =
     featured.find((p) => p.slug.includes("misinto")) ?? featured[0] ?? available[0];

-  const counts = getCitiesWithCount();
+  const counts = await getCitiesWithCount();
```
e nello stesso file:
```diff
-      <StatsStrip activeCount={available.length} soldCount={getSoldCount()} />
+      <StatsStrip activeCount={available.length} soldCount={await getSoldCount()} />
```

### `src/app/immobili/page.tsx` (già `async`)
```diff
-  const results = filterProperties(filters, sort);
-  const cities = getCitiesWithCount().map((c) => ({
+  const results = await filterProperties(filters, sort);
+  const cities = (await getCitiesWithCount()).map((c) => ({
     city: c.city,
     slug: citySlug(c.city),
     count: c.count,
   }));
```

### `src/app/immobili/[slug]/page.tsx`
```diff
-export function generateStaticParams() {
-  return getAvailable().map((p) => ({ slug: p.slug }));
+export async function generateStaticParams() {
+  return (await getAvailable()).map((p) => ({ slug: p.slug }));
 }
```
```diff
   const { slug } = await params;
-  const p = getBySlug(slug);
+  const p = await getBySlug(slug);
```
(in `generateMetadata` **e** nel componente di pagina), e:
```diff
-  const similar = getSimilar(p, 3);
+  const similar = await getSimilar(p, 3);
```
Inoltre, poiché con Sanity la copertina è una URL assoluta (`https://cdn.sanity.io/...`),
rendi robusto il campo immagine del JSON-LD:
```diff
-    image: p.cover ? `${SITE_URL}${p.cover}` : undefined,
+    image: p.cover
+      ? p.cover.startsWith("http")
+        ? p.cover
+        : `${SITE_URL}${p.cover}`
+      : undefined,
```

### `src/app/immobili/mappa/page.tsx`
```diff
-export default function MapPage() {
-  const properties = getAvailable().filter((p) => p.lat && p.lng);
+export default async function MapPage() {
+  const properties = (await getAvailable()).filter((p) => p.lat && p.lng);
```

### `src/app/zone/[comune]/page.tsx`
```diff
-export function generateStaticParams() {
-  return getCitiesWithCount().map((c) => ({ comune: citySlug(c.city) }));
+export async function generateStaticParams() {
+  return (await getCitiesWithCount()).map((c) => ({ comune: citySlug(c.city) }));
 }
```
```diff
-function resolve(slug: string) {
+async function resolve(slug: string) {
   const city = cityFromSlug(slug);
   if (!city) return null;
-  const list = getAvailable().filter((p) => p.city === city);
+  const list = (await getAvailable()).filter((p) => p.city === city);
   if (!list.length) return null;
   return { city, list, province: CITIES[city]?.province ?? "MI" };
 }
```
Poi nelle due funzioni che la usano:
```diff
-  const data = resolve(comune);
+  const data = await resolve(comune);
```
(in `generateMetadata` **e** nel componente di pagina), e:
```diff
-  const otherZones = getCitiesWithCount()
+  const otherZones = (await getCitiesWithCount())
     .filter((c) => c.city !== city)
     .slice(0, 6);
```

### `src/app/preferiti/page.tsx`
```diff
-export default function FavoritesPage() {
-  const properties = getAvailable();
+export default async function FavoritesPage() {
+  const properties = await getAvailable();
```

### `src/app/vendi/page.tsx`
```diff
-export default function SellPage() {
-  const sold = getSoldCount();
+export default async function SellPage() {
+  const sold = await getSoldCount();
```

### `src/app/chi-siamo/page.tsx`
```diff
-export default function AboutPage() {
+export default async function AboutPage() {
   const years = new Date().getFullYear() - AGENCY.foundedYear;
-  const active = getAvailable().length;
-  const sold = getSoldCount();
+  const active = (await getAvailable()).length;
+  const sold = await getSoldCount();
```

### `src/app/sitemap.ts`
```diff
-export default function sitemap(): MetadataRoute.Sitemap {
+export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
   ...
-  const properties = getAvailable().map((p) => ({
+  const properties = (await getAvailable()).map((p) => ({
     ...
   }));
-  const zones = getCitiesWithCount().map((c) => ({
+  const zones = (await getCitiesWithCount()).map((c) => ({
     ...
   }));
```

> Suggerimento: dopo le modifiche, `pnpm build`. TypeScript ti segnala ogni punto in cui
> manca un `await` (errore tipo *"Property 'filter' does not exist on type 'Promise<…>'"*).

---

## 9. Configura `next.config.ts` per le immagini

Le foto ora arrivano da `cdn.sanity.io`. Autorizzale per `next/image`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
    ],
  },
};

export default nextConfig;
```

---

## 10. Script di migrazione

Importa **una volta** i 74 immobili e le 481 foto da `properties.json` dentro Sanity
(carica le foto come asset e crea i documenti). Richiede il token Editor in `.env.local`.

### `scripts/migrate-to-sanity.mjs`

```js
import { createClient } from "@sanity/client";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !token) {
  console.error("Mancano NEXT_PUBLIC_SANITY_PROJECT_ID o SANITY_API_WRITE_TOKEN in .env.local");
  process.exit(1);
}

const client = createClient({ projectId, dataset, token, apiVersion: "2026-02-01", useCdn: false });
const props = JSON.parse(readFileSync("src/data/properties.json", "utf8"));
const PUBLIC_DIR = "public";

const slug = (s) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

let done = 0;
for (const p of props) {
  // 1) carica le foto come asset Sanity
  const images = [];
  for (const imgPath of p.images ?? []) {
    try {
      const buf = readFileSync(join(PUBLIC_DIR, imgPath));
      const asset = await client.assets.upload("image", buf, {
        filename: imgPath.split("/").pop(),
      });
      images.push({
        _type: "image",
        _key: randomUUID().slice(0, 8),
        asset: { _type: "reference", _ref: asset._id },
      });
    } catch (e) {
      console.warn(`  ⚠ foto non caricata: ${imgPath} (${e.message})`);
    }
  }

  // 2) crea il documento immobile
  const doc = {
    _type: "property",
    code: p.code ?? undefined,
    title: p.title,
    shortTitle: p.shortTitle,
    slug: { _type: "slug", current: p.slug || slug(p.shortTitle) },
    city: p.city,
    province: p.province,
    type: p.type,
    contract: p.contract ?? "sale",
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
  };

  await client.create(doc);
  done++;
  console.log(`✓ (${done}/${props.length}) ${p.shortTitle}`);
}

console.log(`\nFatto: ${done} immobili importati.`);
```

### Eseguilo

```bash
cd creocasa
# carica le variabili da .env.local ed esegui:
node --env-file=.env.local scripts/migrate-to-sanity.mjs
```

> Carica 481 foto: può richiedere qualche minuto. È **idempotente solo a livello di run**:
> se lo lanci due volte crei doppioni. Per ripetere pulito, svuota prima il dataset dallo
> Studio o con `npx sanity@latest dataset delete production` + ricrealo.

Finita la migrazione, **rimuovi** `SANITY_API_WRITE_TOKEN` dal `.env.local` (non serve più
al sito) o tienilo solo in locale.

---

## 11. Recensioni gestite da Sanity

Le 6 recensioni reali sono già nel codice (`lib/agency.ts → TESTIMONIALS`). Per farle gestire
all'agenzia da Sanity, con fallback al codice:

### Aggiungi a `src/lib/data.ts`
```ts
import { TESTIMONIALS_QUERY } from "@/sanity/lib/queries";
import { TESTIMONIALS as FALLBACK_TESTIMONIALS } from "@/lib/agency";

export const getTestimonials = cache(async () => {
  if (hasSanity) {
    try {
      const docs = await client.fetch<
        { quote: string; name: string; source: string | null }[]
      >(TESTIMONIALS_QUERY);
      if (docs && docs.length) {
        return docs.map((d) => ({
          quote: d.quote,
          name: d.name,
          source: d.source ?? "Recensione Google",
        }));
      }
    } catch {
      /* fallback sotto */
    }
  }
  return FALLBACK_TESTIMONIALS.map((t) => ({ ...t }));
});
```

### `src/components/marketing/Testimonials.tsx`
```diff
-import { TESTIMONIALS, AGENCY } from "@/lib/agency";
+import { AGENCY } from "@/lib/agency";
+import { getTestimonials } from "@/lib/data";
...
-export function Testimonials() {
+export async function Testimonials() {
+  const items = await getTestimonials();
   return (
     ...
-        {TESTIMONIALS.map((t) => (
+        {items.map((t) => (
```

### `src/app/page.tsx` (conteggio nel JSON-LD)
```diff
-import { AGENCY, CORE_ZONES, SITE_URL, TESTIMONIALS } from "@/lib/agency";
+import { AGENCY, CORE_ZONES, SITE_URL } from "@/lib/agency";
+import { getTestimonials } from "@/lib/data";
```
Sposta `orgJsonLd` dentro la funzione `HomePage` (perché ora il conteggio è asincrono):
```diff
-  reviewCount: TESTIMONIALS.length,
+  reviewCount: (await getTestimonials()).length,
```
(`Testimonials` è un componente async: Next lo gestisce nativamente come Server Component.)

Per popolare le recensioni in Sanity al primo avvio, puoi aggiungerle a mano dallo Studio,
oppure estendere lo script di migrazione creando documenti `testimonial` da
`FALLBACK_TESTIMONIALS`.

---

## 12. Avvio, deploy e accesso per l'agenzia

```bash
pnpm dev
```
- Sito: `http://localhost:3000`
- Pannello: `http://localhost:3000/studio` (primo accesso: login con Google/GitHub/email
  dello stesso account Sanity).

Verifica: in `/studio` vedi **Immobile** e **Recensione**. Gli immobili creati dalla
migrazione compaiono; modificandone uno e salvando, il sito si aggiorna (al prossimo build/
ISR, oppure subito con il webhook della sezione 14).

**Deploy (Vercel):** committa tutto, imposta le 3 variabili `NEXT_PUBLIC_SANITY_*` su Vercel,
fai il deploy. Lo Studio sarà su `https://www.creocasa.net/studio`.

**Dare accesso all'agenzia:** su https://www.sanity.io/manage → progetto Creocasa →
**Members → Invite** → inserisci l'email dell'agente con ruolo **Editor**. Riceverà l'invito
e potrà entrare in `/studio` e gestire i contenuti, senza vedere il codice.

---

## 13. Come l'agenzia usa il pannello

Dal pannello `/studio` l'agente può, senza assistenza tecnica:
- **Aggiungere un immobile**: "Immobile → +", compilare titolo, comune, prezzo, ecc.,
  **trascinare le foto** (la prima è la copertina), mettere il segnaposto sulla mappa.
- **Segnare come venduto**: cambiare *Stato* su "Venduto" → sparisce dal sito ma resta in
  archivio.
- **Mettere in evidenza** in home con l'interruttore *In evidenza*.
- **Aggiornare prezzo/foto/descrizione**: modifica e *Publish*.
- **Gestire le recensioni**: "Recensione → +".

---

## 14. Opzionale: aggiornamento istantaneo

Senza questo, le modifiche si vedono al prossimo build o entro l'intervallo di revalidate.
Per renderle **istantanee**:

### `src/app/api/revalidate/route.ts`
```ts
import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

export async function POST(req: NextRequest) {
  const { isValidSignature, body } = await parseBody<{ slug?: string }>(
    req,
    process.env.SANITY_REVALIDATE_SECRET,
    true,
  );
  if (!isValidSignature) return new Response("Invalid signature", { status: 401 });

  revalidatePath("/", "layout"); // rigenera tutto il sito
  return NextResponse.json({ revalidated: true });
}
```

Su https://www.sanity.io/manage → API → **Webhooks → Create**:
- URL: `https://www.creocasa.net/api/revalidate`
- Dataset: `production`, Trigger su create/update/delete
- Secret: una stringa segreta → mettila anche in `SANITY_REVALIDATE_SECRET` (env locale + Vercel).

---

## 15. Opzionale: impostazioni sito (contatti, team, servizi)

I dati dell'agenzia (telefono, indirizzo, team, servizi) stanno in `src/lib/agency.ts` e
cambiano di rado. Se vuoi gestirli da Sanity, aggiungi un documento **singleton**.

### `sanity/schemaTypes/siteSettings.ts`
```ts
import { defineType, defineField, defineArrayMember } from "sanity";
import { CogIcon } from "@sanity/icons";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Impostazioni sito",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({ name: "phone", title: "Telefono", type: "string" }),
    defineField({ name: "mobile", title: "Cellulare / WhatsApp", type: "string" }),
    defineField({ name: "email", title: "Email", type: "string" }),
    defineField({ name: "address", title: "Indirizzo", type: "string" }),
    defineField({ name: "googleRating", title: "Valutazione Google", type: "string" }),
    defineField({ name: "mission", title: "Missione", type: "text" }),
    defineField({
      name: "team",
      title: "Team",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "name", type: "string", title: "Nome" }),
            defineField({ name: "role", type: "string", title: "Ruolo" }),
            defineField({ name: "bio", type: "text", title: "Bio" }),
          ],
        }),
      ],
    }),
    defineField({
      name: "services",
      title: "Servizi",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "title", type: "string", title: "Titolo" }),
            defineField({ name: "text", type: "text", title: "Testo" }),
          ],
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Impostazioni sito" }) },
});
```
Aggiungilo a `schemaTypes/index.ts`. Poi crea `getSettings()` in `lib/data.ts` (stesso schema
di `getTestimonials`, con fallback a `AGENCY`/`TEAM`/`SERVICES`/`MISSION`) e usalo nelle pagine
**server** (`chi-siamo`, `servizi`, `contatti`).

> Attenzione: `Navbar`, `Footer`, `WhatsAppFab` sono *client component* e importano `AGENCY`
> direttamente. Per renderli dinamici dovresti passare i dati come props da un componente
> server. Dato che i contatti cambiano raramente, è ragionevole **lasciarli nel codice**
> (`lib/agency.ts`) come default, e gestire da Sanity solo immobili e recensioni. Per questo
> `siteSettings` è marcato come opzionale.

---

## 16. Checklist finale

- [ ] Progetto Sanity creato, dataset `production` **public**, CORS per localhost + dominio.
- [ ] `pnpm add sanity next-sanity @sanity/vision @sanity/image-url styled-components`
- [ ] `.env.local` con `NEXT_PUBLIC_SANITY_*` (+ token solo per migrazione).
- [ ] Schema (`property`, `testimonial`) + `sanity.config.ts` + `/studio`.
- [ ] `sanity/lib/client.ts` + `queries.ts`.
- [ ] `src/lib/data.ts` sostituito (async + fallback).
- [ ] `await` aggiunto in tutte le pagine della sezione 8 + fix JSON-LD copertina.
- [ ] `next.config.ts` con `cdn.sanity.io`.
- [ ] `node --env-file=.env.local scripts/migrate-to-sanity.mjs` eseguito.
- [ ] `pnpm build` verde.
- [ ] Agente invitato come **Editor**; prova: aggiungi un immobile → compare sul sito.

Finché Sanity non è configurato, il sito resta **identico a oggi** grazie al fallback sul
JSON: puoi fare tutti i passaggi con calma senza mai mandare offline il sito.
```
