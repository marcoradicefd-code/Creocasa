# CLAUDE.md — working notes for this repo

Read **PRODUCT.md** (what/why) and **DESIGN.md** (how it looks/moves) first. This file
is the operational cheat-sheet.

## What this is

Marketing + lead-gen site for the Creocasa real estate agency. Next.js 15 App Router,
TypeScript (strict), Tailwind v4, GSAP/ScrollTrigger, Lenis, Motion. Static data, no
backend, no auth.

## Hard rules (do not break)

1. **Animation engine separation.** GSAP/ScrollTrigger = scroll effects only.
   Motion (`motion/react`) = UI state only. Lenis = smooth scroll. Never animate the
   same element with two engines. Never animate layout properties.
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

## Verify before declaring done

```bash
pnpm build        # must pass: types + lint + 84 pages
```

Then sanity-check in the browser: home reveals on scroll, a detail page (gallery, map,
mortgage, inquiry form), and the `/vendi` multi-step form (validation + step advance).
