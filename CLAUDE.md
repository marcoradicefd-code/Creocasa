# CLAUDE.md — working notes for this repo

Read **PRODUCT.md** (what/why) and **DESIGN.md** (how it looks/moves) first. This file
is the operational cheat-sheet. For the backend see **BACKEND.md** (overview) and
**SANITY-SETUP.md** (full Sanity CMS integration). Dev tooling/skills are in **SKILLS.md**.

## What this is

Marketing + lead-gen site for the Creocasa real estate agency. Next.js 15 App Router,
TypeScript (strict), Tailwind v4, GSAP/ScrollTrigger, Lenis, Motion, anime.js. Type is
**Montserrat** (display) + **Verdana** (body). Static JSON data today, with a documented
Sanity path (SANITY-SETUP.md) that swaps only `lib/data.ts`. No auth.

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
- New data query → add a function in `lib/data.ts`, keep it pure/repository-style.
- Scroll reveal → wrap content in `<Reveal>` and mark children `.gs-reveal`, or use
  `<GoldRule>` / `<CountUp>`.
- Map → `components/map/GoogleMap` (keyless Google Maps embed). Pass `lat`/`lng`;
  it renders a server-side iframe, no client JS or API key needed.
- Decorative anime.js loop → `components/motion/HeroScrollCue` / `BreathingGlow` (client,
  reduced-motion guarded). New marketing animations follow these.
- Navbar is a floating `.liquid-glass` pill (`components/site/Navbar`); the mobile
  full-screen menu is a sibling `<nav>` — keep the pill at `relative z-50` above it.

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
