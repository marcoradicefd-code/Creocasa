# Creocasa

Website for **Creocasa**, a real estate agency in Solaro (MI) active since 1988,
serving the Brianza Ovest area. Dark editorial, photography-led, mobile-first.

Built with Next.js 15 (App Router) + TypeScript, Tailwind v4, GSAP/ScrollTrigger,
Lenis and Motion. No backend: property data is a static JSON dataset and forms hand
off to WhatsApp/email.

See **PRODUCT.md** for product context and **DESIGN.md** for the design system.

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

```bash
pnpm build        # production build (type-check + lint + 84 static/SSG pages)
pnpm start        # serve the production build
pnpm lint         # eslint
```

### Environment

| Variable | Purpose | Default |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical/OG/JSON-LD base URL | `https://www.creocasa.net` |

Set `NEXT_PUBLIC_SITE_URL` to the production domain before deploying so canonical
links and Open Graph / structured-data image paths resolve to the live site.

## Project structure

```
src/
  app/                    routes (App Router)
    page.tsx              home (cinematic)
    immobili/             catalogue (URL-filtered), [slug] detail, mappa
    vendi/ cerca-casa/    lead forms (valuation, buyer request)
    calcola-mutuo/        mortgage tool
    servizi/ chi-siamo/ contatti/ lavora-con-noi/
    zone/[comune]/        per-town SEO pages
    preferiti/            saved listings (localStorage, no login)
    privacy/ cookie-policy/
    sitemap.ts robots.ts not-found.tsx
  components/
    marketing/  site/  property/  listing/  map/  forms/  motion/  providers/
  lib/
    data.ts               repository-style data access over the JSON
    agency.ts             single source of truth for agency facts
    types.ts format.ts favorites.ts form.ts utils.ts
  data/
    properties.json       catalogue (48 available of 74 scraped)
    cities.json           geocoded municipalities
public/
  property-images/<slug>/ optimised listing photos
```

## Data model

`lib/data.ts` exposes the catalogue through pure functions
(`getAvailable`, `getBySlug`, `filterProperties`, `getSimilar`, `getCitiesWithCount`,
`parseFilters`, …). Sold and rented listings are filtered out of the public site by
`getAvailable()` and never rendered. Swapping the JSON for a database means
reimplementing these functions; the pages stay unchanged.

## Notable conventions

- **Animation engines never overlap** on the same element: GSAP for scroll, Motion for
  UI state, Lenis for smooth scroll. See DESIGN.md.
- **Italian UI copy, English code and comments.**
- Forms validate with Zod 4; the resolver brand mismatch with
  `@hookform/resolvers@5` is bridged once in `lib/form.ts`.
- Maps use the keyless Google Maps embed (`components/map/GoogleMap`) — no API key.

## Before go-live

- Replace placeholder testimonials in `lib/agency.ts` with verbatim Google reviews.
- Set `NEXT_PUBLIC_SITE_URL`.
- Have the privacy and cookie policies reviewed.
- Refresh `data/properties.json` from the current catalogue.
