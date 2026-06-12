# Come costruire il backend

Il sito oggi è **statico**: i dati stanno in `src/data/properties.json` e `cities.json`,
letti tramite le funzioni "repository-style" in `src/lib/data.ts`. I form non inviano nulla
a un server: preparano un messaggio WhatsApp/email. Questo documento spiega come aggiungere
un backend reale **senza riscrivere le pagine** (cambia solo l'implementazione di `lib/data.ts`
e si aggiunge la gestione dei lead).

Stack consigliato: **Supabase** (Postgres + Auth + Storage) + **Resend** (email), su Vercel.
Tutto ha un piano gratuito sufficiente per partire.

> In alternativa, se preferisci restare nell'ecosistema Vercel: **Neon** (Postgres
> serverless) per i dati, **Vercel Blob** per le immagini, **Resend** per le email. Lo
> schema e l'approccio sotto restano identici, cambia solo il client del database.

## 1. Database (Supabase Postgres)

Crea un progetto Supabase e due tabelle che rispecchiano i tipi in `src/lib/types.ts`.

```sql
create table properties (
  id            uuid primary key default gen_random_uuid(),
  code          text,
  slug          text unique not null,
  title         text not null,
  short_title   text not null,
  city          text not null,
  province      text not null,
  type          text not null check (type in ('apartment','villa','commercial','new_construction')),
  contract      text not null default 'sale',
  status        text not null default 'available',   -- available | sold | rented
  price         numeric,
  surface_sqm   integer,
  garden_sqm    integer,
  rooms         integer,
  baths         integer,
  price_per_sqm numeric,
  availability  text,
  energy_class  text,
  energy_kwh    text,
  description   text,
  lat           double precision,
  lng           double precision,
  cover         text,                                 -- public URL (Supabase Storage)
  images        text[] not null default '{}',
  featured      boolean not null default false,
  created_at    timestamptz not null default now()
);

create table leads (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null,                          -- valutazione | ricerca | contatto | lavora
  payload     jsonb not null,                         -- whole form object
  created_at  timestamptz not null default now()
);

-- RLS: il pubblico legge solo gli immobili disponibili; i lead li scrive solo il server.
alter table properties enable row level security;
create policy "public reads available"
  on properties for select using (status = 'available');
```

Seed iniziale: importa il JSON attuale (uno script Node che fa `insert` da
`properties.json`), così non perdi nulla.

## 2. Sostituire il data layer

`src/lib/data.ts` è già l'unico punto che legge i dati. Riscrivi le funzioni con query
Supabase (server-side). Le pagine restano identiche.

```ts
// lib/data.ts (versione Supabase)
import { createClient } from '@supabase/supabase-js';

const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);

export async function getAvailable(): Promise<Property[]> {
  const { data } = await db
    .from('properties')
    .select('*')
    .eq('status', 'available')
    .not('cover', 'is', null)
    .order('featured', { ascending: false });
  return (data ?? []).map(rowToProperty);   // map snake_case -> camelCase
}
// getBySlug, filterProperties, getSimilar, getCitiesWithCount: stesse firme, query equivalenti
```

Nota: le funzioni diventano `async`. Le pagine sono già Server Component, quindi basta
aggiungere `await` dove le chiami (es. `const available = await getAvailable()`), e usare
`generateStaticParams`/`revalidate` o `'use cache'` per il caching.

## 3. Lead dei form (email + salvataggio)

Oggi i form fanno handoff su WhatsApp/email. Per riceverli anche via email e archiviarli,
aggiungi una **Server Action** e chiama Resend. I componenti form cambiano poco: invece di
(o oltre a) costruire il link WhatsApp, invocano l'action.

```ts
// app/actions/lead.ts
'use server';
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY!);

export async function submitLead(kind: string, payload: Record<string, unknown>) {
  await db.from('leads').insert({ kind, payload });           // archivio
  await resend.emails.send({
    from: 'sito@creocasa.net',
    to: 'info@creocasa.net',
    subject: `Nuovo lead: ${kind}`,
    text: JSON.stringify(payload, null, 2),
  });
  return { ok: true };
}
```

Mantieni comunque il pulsante WhatsApp come opzione: è il canale preferito dai clienti.
Aggiungi protezione spam (l'honeypot c'è già; eventualmente un rate-limit o Turnstile).

## 4. Area amministrativa (scegli un'opzione)

- **Veloce / costo zero:** gestisci gli immobili direttamente da **Supabase Studio**
  (tabella `properties`) e da **Storage** per le foto. Nessun codice extra.
- **Su misura:** una rotta protetta `/admin` con **Supabase Auth** (login email) e form
  CRUD per gli immobili + upload immagini su Storage. Massimo controllo, più lavoro.
- **CMS headless:** **Sanity** o **Payload** per dare alla redazione un editor curato.
  Più immediato per chi non è tecnico; il sito legge via API del CMS.

## 5. Immagini

Sposta `public/property-images/**` su **Supabase Storage** (bucket pubblico). Il campo
`cover`/`images` diventa una URL pubblica. `next/image` continua a funzionare: aggiungi il
dominio Storage in `next.config.ts` → `images.remotePatterns`.

## 6. Variabili d'ambiente

```
NEXT_PUBLIC_SITE_URL=https://www.creocasa.net
SUPABASE_URL=...
SUPABASE_ANON_KEY=...           # solo letture pubbliche (RLS)
SUPABASE_SERVICE_ROLE_KEY=...   # solo lato server (insert lead, admin)
RESEND_API_KEY=...
```

## 7. Aggiornamento contenuti (ISR)

Quando un immobile cambia, invalida la cache con `revalidateTag`/`revalidatePath` (o
`cacheLife` se passi a Cache Components). Così le pagine SSG si rigenerano senza redeploy.

## Ordine consigliato

1. Supabase + tabelle + seed dal JSON.
2. Riscrivi `lib/data.ts` (firme invariate) e aggiungi gli `await`.
3. Sposta le immagini su Storage, aggiorna `next.config.ts`.
4. Server Action lead + Resend (tieni WhatsApp come opzione).
5. Scegli l'admin (parti da Supabase Studio, evolvi se serve).
6. Auth per l'admin, env in produzione, ISR.

Il punto di forza dell'attuale architettura è che i passi 1-2 bastano per avere un backend
dati completo: tutto il resto delle pagine non va toccato.
