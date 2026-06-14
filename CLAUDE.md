# CLAUDE.md — working notes for this repo

Read **PRODUCT.md** (what/why) and **DESIGN.md** (how it looks/moves) first. This file
is the operational cheat-sheet. For the backend see **BACKEND.md** (overview) and
**SANITY-SETUP.md** (full Sanity CMS integration). Dev tooling/skills are in **SKILLS.md**.

## What this is

Marketing + lead-gen site for the Creocasa real estate agency. Next.js 15 App Router,
TypeScript (strict), Tailwind v4, GSAP/ScrollTrigger, Lenis, Motion, anime.js. Type is
**Montserrat** (display) + **Verdana** (body). No auth (site); the CMS is the only login.

**Data: Sanity CMS, wired and live** (74 immobili + 6 recensioni migrated). All reads go
through `src/lib/data.ts` (async), which queries Sanity and **falls back to the bundled
JSON** when Sanity is empty/unreachable — so the site never breaks. The sold/rented
invariant is enforced in GROQ (`status == "available"`), not just in app code. See
**SANITY-SETUP.md** and **STATUS.md** (what's done / what's left).

**Caching/freshness:** the public client uses `useCdn: true`; every `client.fetch` in
`lib/data.ts` is tagged by document type (`property` / `testimonial`) with a 3600s time
fallback. Instant updates come from `src/app/api/revalidate/route.ts` (HMAC-verified Sanity
webhook → `revalidateTag(_type)`). The webhook is **not yet configured in production**
(needs `SANITY_REVALIDATE_SECRET` + the webhook on manage.sanity.io at deploy).

Key Sanity facts:
- The site reads documents with a **server-only read token** `SANITY_API_READ_TOKEN`
  (this project needs a token to read docs via the API even on a public dataset; assets
  stay public on the CDN). NEVER prefix any token with `NEXT_PUBLIC_`.
- **React is 19.2.x** (required by `sanity@6` — `useEffectEvent`). Don't downgrade to 19.1.
- Studio: **published at `https://creocasa-studio.sanity.studio`** (`studioHost` + `appId`
  in `sanity.cli.ts`; re-publish with `npx sanity deploy`). Run locally with `npx sanity dev`
  (port 3333; CORS for `localhost:3333` is set with credentials). On Safari the cross-site
  cookies break login — use Chrome or the published Studio. (No embedded in-app `/studio`
  route: Turbopack panics on the `sanity` bundle, and the published Studio covers the agency.)
- Migration: `node --env-file=.env.local scripts/migrate-to-sanity.mjs` (idempotent;
  needs `SANITY_API_WRITE_TOKEN`, which is for migration only — remove it after).

## Struttura del progetto

```
creocasa/
├─ PRODUCT.md DESIGN.md BACKEND.md SANITY-SETUP.md STATUS.md SKILLS.md   # docs
├─ PRESENTAZIONE-AGENZIA.md                # doc per l'agenzia (non tecnico)
├─ sanity.config.ts  sanity.cli.ts         # Studio (standalone, published)
├─ sanity/schemaTypes/                     # property.ts · testimonial.ts · index.ts
├─ scripts/                                # migrate-to-sanity.mjs · set-sold.mjs · sold-applied-*.json
├─ public/property-images/                 # foto sorgente (anche su Sanity come asset)
└─ src/
   ├─ app/                                 # App Router (route = cartelle)
   │  ├─ page.tsx layout.tsx globals.css sitemap.ts robots.ts not-found.tsx
   │  ├─ immobili/ (+ [slug]/ + mappa/)    # catalogo, scheda, mappa
   │  ├─ vendi/ cerca-casa/ calcola-mutuo/ # lead form, richiesta, mutuo
   │  ├─ zone/[comune]/                    # pagina per comune
   │  ├─ chi-siamo/ servizi/ contatti/ lavora-con-noi/ privacy/ cookie-policy/
   │  └─ api/revalidate/                   # webhook Sanity -> revalidateTag
   ├─ components/
   │  ├─ marketing/ (Hero, FeaturedProperties, ZoneGrid, ProcessSteps, Testimonials, CtaBanner, SectionHeading)
   │  ├─ property/  (PropertyCard, Gallery, ShareActions, MortgageCalc, InquiryForm, EnergyBadge)
   │  ├─ site/      (Navbar, Footer, Logo)     · listing/ (FilterBar, SortSelect)
   │  ├─ forms/ (Fields)  · motion/ (Reveal, HeroScrollCue, BreathingGlow)  · map/ (GoogleMap)  · providers/
   ├─ lib/        data.ts · agency.ts · types.ts · format.ts · form.ts · utils.ts
   ├─ sanity/lib/ client.ts · queries.ts · image.ts
   └─ data/       properties.json · cities.json     # fallback / coordinate comuni
```

Flusso dati: `Sanity` → `src/sanity/lib/{client,queries}.ts` → `src/lib/data.ts` (helper async,
fallback al JSON) → server components in `src/app/**`. Le mutation ai dati si fanno **solo** dallo
Studio o da `scripts/` (es. `set-sold.mjs` via `sanity exec --with-user-token`).

## Hard rules (do not break)

1. **Animation engine separation.** GSAP/ScrollTrigger = scroll effects only.
   Motion (`motion/react`) = UI state only. Lenis = smooth scroll. anime.js = the two
   decorative home loops (hero "Scorri" cue, CtaBanner breathing glow). Never animate
   the same element with two engines. Never animate layout properties.
2. **Respect `prefers-reduced-motion`** in any new motion (Lenis, reveals, transitions
   already do).
3. **Sold/rented listings are never public.** Always read the catalogue through
   `getAvailable()` / the `lib/data.ts` helpers, never the raw JSON.
4. **Italian UI copy, English code/comments.** No em dashes in UI copy (the agency's
   own scraped listing text in `data/properties.json` is exempt — don't rewrite it).
5. **Design tokens, not hex.** Use the `--color-*` tokens / Tailwind classes
   (`text-paper`, `bg-surface`, `text-gold`, `hairline`, …) defined in `globals.css`.
6. **Agency facts live in `lib/agency.ts`.** Phone, address, etc. are imported from
   there, never hardcoded in components.

## Where things are

- New marketing section → `components/marketing/`, compose into `app/page.tsx`.
- New form → reuse `components/forms/Fields.tsx` (inputCls, Field, GdprField, Honeypot)
  and `lib/form.ts` `zResolver`. Follow the success → WhatsApp/email pattern.
- New data query → add a function in `lib/data.ts`, keep it pure/repository-style. Tag the
  `client.fetch` by document type (`{ next: { tags: ['<type>'], revalidate: 3600 } }`) so the
  `/api/revalidate` webhook can invalidate it on edit.
- Scroll reveal → wrap content in `<Reveal>` and mark children `.gs-reveal`, or use
  `<GoldRule>` / `<CountUp>`.
- Map → `components/map/GoogleMap` (keyless Google Maps embed). Pass `lat`/`lng`;
  it renders a server-side iframe, no client JS or API key needed.
- Decorative anime.js loop → `components/motion/HeroScrollCue` / `BreathingGlow` (client,
  reduced-motion guarded). New marketing animations follow these.
- Navbar is a floating `.liquid-glass` pill (`components/site/Navbar`); the mobile
  full-screen menu is a sibling `<nav>` — keep the pill at `relative z-50` above it.
- Logo (`components/site/Logo`) renders **white-on-dark** via a luminance filter
  (`brightness(0) invert(1)`), no backing plate. The colour PNG is for light surfaces;
  nav + footer are print-hidden so the filter never reaches paper.
- Home "Cerca per comune" → `components/marketing/ZoneGrid`, fed by `getTopZones(limit)`
  in `lib/data.ts` (top comuni by AVAILABLE count, each with a real cover) + a CTA to
  `/immobili` (the full coverage lives there). `CORE_ZONES` (`lib/agency.ts`) is now used
  only for the JSON-LD `areaServed`, not the visible grid.
- No favorites/likes feature (removed) and no in-page print button.

## Gotchas

- `params` and `searchParams` are Promises — `await` them in pages.
- `useSearchParams` needs a `<Suspense>` boundary (see `app/immobili/page.tsx`).
- Zod 4 + `@hookform/resolvers@5` brand mismatch: use `zResolver` from `lib/form.ts`,
  not `zodResolver` directly.
- The repo lives inside a pnpm workspace rooted at the user's home dir; `pnpm` commands
  run against that root. `eslint-plugin-react-hooks` is pinned to v5 and
  `@next/eslint-plugin-next` to 15.5.19 to match `eslint-config-next`.
- `<html>` carries `suppressHydrationWarning` because an inline script adds `has-js`
  before hydration — keep it.
- Muted text (`--color-mist`, `--color-paper-dim`) was lifted so all text meets WCAG AA
  on the dark bg — don't darken it back below ~4.5:1.
- Mobile menu z-index: the nav pill must stay above the full-screen overlay (a positioned
  sibling), else the close (X) becomes unclickable.
- Testimonials are the real Google reviews in `lib/agency.ts` (`TESTIMONIALS`); when
  Sanity is wired they come from there with this array as fallback.

## Verify before declaring done

```bash
pnpm build        # must pass: types + lint + 84 pages
```

Then sanity-check in the browser: home reveals on scroll, a detail page (gallery, map,
mortgage, inquiry form), and the `/vendi` multi-step form (validation + step advance).
