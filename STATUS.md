# STATUS — Creocasa

Stato del progetto e cosa manca. (Aggiornato: audit completo sito + fix a11y, security headers, OG image.)

## ✅ Fatto

- **Sito completo** (Next.js 15 App Router, TS strict, Tailwind v4, GSAP/Lenis/Motion/anime.js). `pnpm build` verde, 84 pagine.
- **Logo** white-on-dark (filtro luminanza, niente placca) in header e footer; **WhatsApp** via `waLink`.
- **Code review** (16 fix confermati): contrasto errori WCAG, focus-trap menu mobile, `FormSuccess` condiviso, validazione filtri, ecc.
- **Rifiniture UI / contenuti** (recenti):
  - Rimossi gli **eyebrow** decorativi (slop) da sezioni marketing e hero; tenuti solo i funzionali.
  - **Header** `.liquid-glass` più opaco (0.8) — niente bleed-through in scroll.
  - **Copy hero** più attivo/specifico + descender italic a norma.
  - **Feature preferiti/like rimossa** del tutto (lib/favorites, FavoriteButton, /preferiti, link, cookie-policy, robots).
  - **Pulsante "Stampa scheda" rimosso** (`window.print` in ShareActions); il CSS `@media print` resta inerte.
  - **Home "Cerca per comune"** rifatta: `getTopZones(6)` (top comuni per immobili disponibili, count DESC) + CTA "Scopri tutti gli immobili e i comuni serviti" → `/immobili`. `CORE_ZONES` resta solo per il JSON-LD `areaServed`.
- **Sanity collegato e LIVE:**
  - Schemi `property` + `testimonial`; `sanity.config.ts` / `sanity.cli.ts`.
  - Client/query in `src/sanity/lib/`; `src/lib/data.ts` async con **fallback al JSON**.
  - Invariante **sold/rented mai pubblici** spinta nel GROQ (`status == "available"`).
  - **Migrazione**: 74 immobili (stato iniziale 48 disponibili + 26 venduti) + 481 foto (asset) + 6 recensioni.
  - Sito legge da Sanity con **read token server-only** (`SANITY_API_READ_TOKEN`). **React 19.2.7** (richiesto da `sanity@6`).
  - **Studio pubblicato**: `https://creocasa-studio.sanity.studio` (CORS `localhost:3333` con credenziali; rotta embedded rimossa).
  - **Cache/freshness**: client pubblico `useCdn: true`; fetch in `data.ts` taggate per tipo
    (`property`/`testimonial`, fallback 3600s); route webhook `src/app/api/revalidate/route.ts` (HMAC) pronta (da attivare al deploy).
- ⚠️ **25 immobili mal-statusati nascosti** (sticker "VENDUTO" in copertina, status available):
  impostati a `sold` in blocco (`scripts/set-sold.mjs`, transaction atomica). **Available 48 → 23, venduti 26 → 51.**
  Provvisorio su stima, **DA CONFERMARE con l'agenzia** prima del lancio
  (record in `scripts/sold-applied-*.json` per riattivarli se confermano che alcuni sono ancora in vendita).
- ⚠️ **4 cover manuali** ancora da fare (status `available`, solo copertina da cambiare):
  - `cogliate-mb-villa-singola-di-nuova-costruzione-in-classe-a` (IN TRATTATIVA)
  - `solaro-mi-3-locali-con-cucina-abitabile-e-servizi` (IN TRATTATIVA)
  - `garbagnate-milanese-mi-3-locali-panoramico-in-vendita` (IN TRATTATIVA)
  - `caronno-pertusella-va-terreno-edificabile` (cover brandizzata non foto; ℹ️ valutare se tenerla)
- **Audit completo del sito** (sicurezza / design / UI-UX / performance — workflow multi-agente + misure live):
  0 critici, 0 vulnerabilità, invariante sold/rented integra. Risolti/aggiunti:
  - ✅ **A11y form** (era l'unico finding *medium*): la conferma d'invio ora ha `role="status"` + il focus va
    sul titolo (`FormSuccess.tsx` per Valutazione/Buyer/Careers, `InquiryForm.tsx`) — WCAG 4.1.3/2.4.3, verificato live.
  - ✅ **Security headers** in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
    `Permissions-Policy`, HSTS).
  - ✅ **OG image** di default (`src/app/opengraph-image.tsx`, `next/og`); le schede usano la cover.
  - ✅ **`perspective:'published'` verificato end-to-end**: 1 draft nel dataset, il sito ne vede 0; nessun campo privato esposto.
  - ℹ️ `pnpm audit`: 3 moderate ma **fuori dal runtime del sito** (toolchain Sanity Studio/CLI + `postcss` build-time).

## ⏳ Manca / da fare

### Pre-lancio
- [ ] ⚠️ Revocare il **write token** su `manage.sanity.io` (non basta toglierlo da `.env`)
- [ ] ⚠️ **4 cover manuali** nello Studio (vedi sopra — 3 da cambiare, 1 da valutare)
- [ ] ℹ️ *(Opzionale)* Rimuovere il CSS `@media print` da `globals.css` (stampa già tolta, refactor veloce)

### Deploy (su Vercel free, prima del lancio)
- [ ] ⚠️ Su **Vercel**: env `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`,
  `NEXT_PUBLIC_SANITY_API_VERSION`, `SANITY_API_READ_TOKEN` (se dataset privato), `SANITY_REVALIDATE_SECRET`
- [ ] ⚠️ **NON** mettere il write token in produzione
- [ ] ⚠️ Deploy su `.vercel.app` (**senza** dominio custom) con **Vercel Authentication** attiva

### Lancio (con l'agenzia)
- [ ] ⚠️ **Conferma status dei 25 nascosti** (vedi sotto "Da chiedere all'agenzia"): quali sono davvero `sold` e quali riattivare `available`
- [ ] Aggiungere il dominio di produzione + i suoi URL ai **CORS origins** di Sanity
- [~] **Webhook revalidate**: `SANITY_REVALIDATE_SECRET` **generato e già messo in `.env.local`** (locale).
  La procedura sul webhook si fa **una volta collegato il dominio** (Sanity non raggiunge `localhost`):
  su `manage.sanity.io` → API → Webhooks → Create a `https://<dominio>/api/revalidate`
  (filter `_type in ["property","testimonial"]`, projection `{_type}`, trigger create/update/delete, POST,
  **Secret = lo stesso valore** di `.env.local`). Mettere lo **stesso** secret anche nelle env di **Vercel**.
- [ ] Collegare il **dominio finale** al deploy Vercel
- [ ] Passare a **Vercel Pro** (Hobby è solo per uso personale non commerciale)
- [ ] Invitare l'agente come **Editor** su Sanity (`sanity.io/manage`)

### Post-lancio (nice to have)
- [ ] *(Opzionale)* Sezione 15: contatti / team / servizi / copertura da Sanity invece che codice
- [ ] *(Opzionale)* Audit esaustivo delle gallerie (~481 foto): finora controllate solo le 48 copertine
- [ ] *(Opzionale)* **CSP stretta** con nonce middleware (gli header base sono già attivi; superficie XSS verificata nulla)
- [ ] *(Opzionale)* Bump `sanity`/`next` per chiudere le **3 moderate** di `pnpm audit` (non nel runtime del sito)
- [ ] *(Opzionale, polish dall'audit)* a11y minori: focus-trap sheet filtri mobile, stato attivo menu mobile,
  annuncio step `/vendi`; coerenza `Footer` `foundedYear`; rimuovere subset corsivo Montserrat inutilizzato;
  trasformazioni immagini Sanity (`urlFor`/`?auto=format`); `Promise.all` sulle fetch della home

## ❓ Da chiedere all'agenzia — proprietà

> Lista completa dei 25 nascosti in `scripts/sold-applied-2026-06-14T12-50-38-595Z.json`.

1. **I 25 immobili nascosti come "venduti"** (avevano lo sticker "VENDUTO/VENDUTA" in copertina):
   sono **tutti davvero venduti/affittati**? **Ce n'è qualcuno ancora in vendita?**
   → per quelli ancora disponibili: li riattiviamo `available` e cambiamo la copertina (foto senza scritta).
2. **I 3 "IN TRATTATIVA"** (restano in vendita, status `available`): confermare che sono ancora disponibili;
   ok togliere la scritta "IN TRATTATIVA" dalla foto di copertina? (`cogliate-...-classe-a`,
   `solaro-mi-3-locali-con-cucina-abitabile-e-servizi`, `garbagnate-...-panoramico`)
3. **Terreno edificabile (Caronno Pertusella)**: la copertina è una card "TERRENO EDIFICABILE", non una foto.
   È ancora disponibile? Hanno una **foto reale** del terreno da usare come copertina?
4. **Foto "VENDUTO" dentro le gallerie** (non solo le copertine): vogliono un controllo completo delle ~481 foto?
5. **Immobili "in evidenza"** in home: **quali** vogliono mettere in evidenza? (campo *featured* nello Studio)
6. **Prezzi e dati**: prezzi, metrature e classi energetiche sono **aggiornati**? Qualcosa da correggere?
7. **Gestione futura**: chi inserirà i nuovi immobili (l'agente come Editor)? Serve una mini-guida sullo Studio?
8. **Comuni serviti**: l'elenco dei comuni è corretto/completo (per SEO e sezione home)?
9. **Recensioni**: ok pubblicare le 6 recensioni Google attuali? Ne vogliono aggiungere altre?

## Comandi utili

```bash
pnpm dev            # sito su http://localhost:3000
pnpm build          # build di verifica (deve passare)
npx sanity dev      # Studio in locale (http://localhost:3333/studio)
npx sanity deploy   # pubblica lo Studio su *.sanity.studio
# audit -> set sold (login CLI, niente token in env):
npx sanity exec scripts/set-sold.mjs --with-user-token            # DRY-RUN (sola lettura)
APPLY=1 npx sanity exec scripts/set-sold.mjs --with-user-token    # APPLY (scrittura)
```

> Dettagli completi del backend: **SANITY-SETUP.md**. Note operative: **CLAUDE.md**.
> Presentazione per l'agenzia: **PRESENTAZIONE-AGENZIA.md**.
