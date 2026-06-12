# Creocasa — Product Context

## Register

**brand** — this is a marketing/lead-generation site for a real estate agency. The design *is* the product: it has to convey trust, craft, and local authority at first glance.

## Product purpose

Creocasa is the website of a real estate agency in Solaro (Milan), active since 1988,
serving the Brianza Ovest area (Solaro, Saronno, Limbiate, Ceriano Laghetto, Cogliate,
Cesate, Caronno Pertusella and neighbouring towns). The site has two jobs:

1. **Showcase the catalogue** of homes for sale so buyers can browse, filter, map and
   shortlist properties, then contact the agency.
2. **Generate seller and buyer leads** through a free-valuation flow (`/vendi`), a
   buyer-request flow (`/cerca-casa`), and direct contact (phone, WhatsApp, email).

There is no login, no payments, no backend. Property data is a static JSON dataset
scraped from the agency's previous WordPress site; forms compose a prefilled WhatsApp
or email message that the user sends themselves (no server submission).

## Users

- **Sellers** (primary lead): local homeowners wondering what their house is worth.
  Often 45+, not tech-heavy, value a human, trustworthy agency over a faceless portal.
- **Buyers**: families and first-time buyers searching in a specific town; want to see
  photos, price, size and location quickly, on mobile.
- **Job seekers**: aspiring agents responding to "lavora con noi".

## Brand & tone

Warm, competent, rooted. The tagline idea is *"La casa giusta nasce da chi conosce
ogni strada"* — the right home comes from those who know every street. Copy is in
Italian, plain and human, never corporate-salesy. Emphasis on: dal 1988, conoscenza
del territorio, valutazione gratuita e senza impegno, trasparenza.

Voice rules: no hype, no em dashes in UI copy, prices and facts stated plainly. The
agency's real numbers carry the trust (37 years' experience, 4,9 on Google).

## Anti-references

- Generic property-portal UIs (Immobiliare.it, Idealista): dense, blue, utilitarian.
  Creocasa is the opposite — editorial, calm, photography-led.
- SaaS dashboards and gradient-heavy startup landing pages.
- Cheap "luxury" clichés (gold gradients, glassmorphism everywhere, stock skylines).

## Strategic principles

- **Photography is the hero.** Homes sell on images; the UI frames them, never competes.
- **Mobile-first.** Most buyers arrive on a phone from Google or a WhatsApp share.
- **Local SEO matters.** Per-town landing pages (`/zone/[comune]`), structured data,
  clean metadata. The agency wins on "case in vendita a Solaro", not national reach.
- **Every screen has one job.** A single primary action (valuta / contatta / vedi),
  secondary actions subordinate.
- **No dark patterns.** Sold listings are never shown as available; favourites stay on
  the device; forms are honest about what they do.

## Scope decisions (current build)

- No CMS/admin and no Supabase: data is `src/data/properties.json`. The `lib/data.ts`
  functions are written repository-style so a real backend can replace the JSON later
  without touching the pages.
- No email/SMS provider: forms hand off to WhatsApp/mailto with a prefilled summary.
- Testimonials in `lib/agency.ts` are placeholders in the agency's tone — replace with
  verbatim Google reviews before go-live.
- `SITE_URL` defaults to the old domain; set `NEXT_PUBLIC_SITE_URL` to the production
  domain so canonical URLs and OG/JSON-LD image paths resolve to the live site.
- Privacy and cookie policies are baseline drafts and must be reviewed by a consultant.
