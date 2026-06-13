# STATUS — Creocasa

Stato del progetto e cosa manca. (Aggiornato: integrazione Sanity completata e live.)

## ✅ Fatto

- **Sito completo** (Next.js 15 App Router, TS strict, Tailwind v4, GSAP/Lenis/Motion/anime.js). `pnpm build` verde, 84 pagine.
- **Logo** in header e footer su placca chiara sfumata; **stampa PDF** con `@media print`; **WhatsApp** via `waLink`.
- **Code review** (16 fix confermati): contrasto errori WCAG, focus-trap menu mobile, `FormSuccess` condiviso, validazione filtri, ecc.
- **Sanity collegato e LIVE:**
  - Schemi `property` + `testimonial`; `sanity.config.ts` / `sanity.cli.ts`.
  - Client/query in `src/sanity/lib/`; `src/lib/data.ts` async con **fallback al JSON**.
  - Invariante **sold/rented mai pubblici** spinta nel GROQ (`status == "available"`).
  - **Migrazione eseguita**: 74 immobili (48 disponibili + 26 venduti) + 481 foto (asset) + 6 recensioni.
  - Sito legge da Sanity con **read token server-only** (`SANITY_API_READ_TOKEN`).
  - **React 19.2.7** (richiesto da `sanity@6`).

## ⏳ Manca / da fare

### Deploy (sezione 12)
- [ ] Su **Vercel** impostare le env: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION`, **`SANITY_API_READ_TOKEN`** (server-only).
- [ ] **NON** mettere il write token in produzione.
- [ ] Aggiungere il dominio di produzione ai **CORS origins** di Sanity.

### Studio (pannello agenzia)
- [ ] **CORS**: aggiungere `http://localhost:3333` ai CORS origins (con *Allow credentials*) per lo Studio in locale. Su Safari, se i cookie cross-site danno problemi, usare Chrome o lo Studio pubblicato.
- [ ] Pubblicare lo Studio: `npx sanity deploy` → `https://<nome>.sanity.studio` (consigliato per l'agenzia).
- [ ] Invitare l'agente come **Editor** (sanity.io/manage → Members).
- [ ] *(Opzionale)* Riattivare la rotta embedded `/studio` (file pronto in `.studio-route-pending/`): ora che React è 19.2 potrebbe buildare; verificare con turbopack, eventualmente webpack.

### Sicurezza / pulizia
- [ ] Rimuovere `SANITY_API_WRITE_TOKEN` da `.env.local` (migrazione fatta; al sito serve solo il read token).

### Opzionali
- [ ] Sezione 14 — webhook revalidate per aggiornamento istantaneo.
- [ ] Sezione 15 — impostazioni sito (contatti/team/servizi) da Sanity.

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
