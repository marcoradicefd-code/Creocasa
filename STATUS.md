# STATUS — Creocasa

Stato del progetto e cosa manca. (Aggiornato: rifiniture UI — logo, copy, ZoneGrid — e rimozione feature preferiti/stampa.)

## ✅ Fatto

- **Sito completo** (Next.js 15 App Router, TS strict, Tailwind v4, GSAP/Lenis/Motion/anime.js). `pnpm build` verde, 84 pagine.
- **Logo** white-on-dark (filtro luminanza, niente placca) in header e footer; **WhatsApp** via `waLink`.
- **Code review** (16 fix confermati): contrasto errori WCAG, focus-trap menu mobile, `FormSuccess` condiviso, validazione filtri, ecc.
- **Rifiniture UI / contenuti** (recenti):
  - Rimossi gli **eyebrow** decorativi (slop) da sezioni marketing e hero; tenuti solo i funzionali.
  - **Header** `.liquid-glass` più opaco (0.8) — niente bleed-through in scroll.
  - **Logo** ridisegnato white-on-dark (placca rimossa).
  - **Copy hero** più attivo/specifico + descender italic a norma.
  - **Feature preferiti/like rimossa** del tutto (lib/favorites, FavoriteButton, /preferiti, link, cookie-policy, robots).
  - **Pulsante "Stampa scheda" rimosso** (`window.print` in ShareActions); il CSS `@media print` resta inerte.
  - **Home "Cerca per comune"** rifatta: `getTopZones(6)` (top comuni per immobili disponibili, count DESC) + CTA "Scopri tutti gli immobili e i comuni serviti" → `/immobili`. `CORE_ZONES` resta solo per il JSON-LD `areaServed`.
- **Sanity collegato e LIVE:**
  - Schemi `property` + `testimonial`; `sanity.config.ts` / `sanity.cli.ts`.
  - Client/query in `src/sanity/lib/`; `src/lib/data.ts` async con **fallback al JSON**.
  - Invariante **sold/rented mai pubblici** spinta nel GROQ (`status == "available"`).
  - **Migrazione eseguita**: 74 immobili (48 disponibili + 26 venduti) + 481 foto (asset) + 6 recensioni.
  - Sito legge da Sanity con **read token server-only** (`SANITY_API_READ_TOKEN`).
  - **React 19.2.7** (richiesto da `sanity@6`).
  - **Studio pubblicato**: `https://creocasa-studio.sanity.studio` (CORS `localhost:3333` con credenziali).
  - **Cache/freshness**: client pubblico `useCdn: true`; fetch in `data.ts` taggate per tipo
    (`property`/`testimonial`, fallback 3600s); route webhook `src/app/api/revalidate/route.ts`
    (HMAC) pronta → aggiornamento istantaneo con `revalidateTag` (da attivare al deploy).

## ⏳ Manca / da fare

### Deploy (sezione 12)
- [ ] Su **Vercel** impostare le env: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION`, **`SANITY_API_READ_TOKEN`** (server-only), **`SANITY_REVALIDATE_SECRET`** (server-only, valore reale).
- [ ] **NON** mettere il write token in produzione.
- [ ] Aggiungere il dominio di produzione ai **CORS origins** di Sanity.
- [ ] **Webhook revalidate** (attiva la sez. 14): su manage.sanity.io → API → Webhooks → Create:
  URL `https://<dominio>/api/revalidate`, filter `_type in ["property","testimonial"]`,
  projection `{_type}`, trigger create/update/delete, method POST, secret = `SANITY_REVALIDATE_SECRET`.

### Studio (pannello agenzia)
- [x] **CORS**: `http://localhost:3333` nei CORS origins con *Allow credentials* (per lo Studio in locale). Su Safari, se i cookie cross-site danno problemi, usare Chrome o lo Studio pubblicato.
- [x] **Studio pubblicato**: `https://creocasa-studio.sanity.studio` (`studioHost` + `appId` fissati in `sanity.cli.ts`; ri-pubblica con `npx sanity deploy`).
- [ ] Invitare l'agente come **Editor** (sanity.io/manage → Members).
- [x] Rotta embedded `/studio` **rimossa** (`.studio-route-pending/`): superflua, lo Studio è pubblicato standalone (Turbopack va comunque in panic sul bundle `sanity`).

### Sicurezza / pulizia
- [x] `SANITY_API_WRITE_TOKEN` rimosso da `.env.local` (al sito serve solo il read token).

### Contenuti (lato agenzia, in Sanity)
- [ ] **Copertina con sticker "VENDUTO"**: l'immobile `duplex-su-due-piani-in-piccola-palazzina`
  è `available` ma la foto di copertina ha lo sticker "VENDUTO" stampato sopra → appare sulla
  card "Solaro" della home e tra gli immobili in evidenza. Fix: cambiare copertina (riordinare
  le foto) o, se è davvero venduto, impostare `status: sold` (lo nasconderebbe).

### Opzionali
- [~] Sezione 14 — revalidation tag-based **predisposta nel codice**: query taggate
  (`property`/`testimonial`) con fallback a tempo (3600s), route `src/app/api/revalidate/route.ts`
  pronta (HMAC), `useCdn: true`, placeholder `SANITY_REVALIDATE_SECRET` in `.env.local`.
  **Manca al deploy**: creare il webhook su manage.sanity.io e impostare il secret reale (locale + Vercel).
- [ ] Sezione 15 — impostazioni sito (contatti/team/servizi, ed eventualmente `CORE_ZONES`/comuni) da Sanity.
- [ ] *(Pulizia)* Rimuovere il blocco `@media print` in `globals.css`: ora è inerte (il pulsante
  "Stampa scheda" è stato tolto). Lasciarlo non fa danni; toglierlo se non si vuole più supportare la stampa.

## Comandi utili

```bash
pnpm dev            # sito su http://localhost:3000
pnpm build          # build di verifica (deve passare)
npx sanity dev      # Studio in locale (http://localhost:3333/studio)
npx sanity deploy   # pubblica lo Studio su *.sanity.studio
# migrazione (idempotente; serve il write token in .env.local):
node --env-file=.env.local scripts/migrate-to-sanity.mjs --dry-run
node --env-file=.env.local scripts/migrate-to-sanity.mjs
```

> Dettagli completi del backend: **SANITY-SETUP.md**. Note operative: **CLAUDE.md**.
