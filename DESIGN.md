# Creocasa — Design System

Dark editorial, cinematic, photography-led. Warm brass accent on a near-black blue ink.
The feel is a printed property folio at night, not a software dashboard.

## Theme

**Dark, committed.** Scene: a buyer scrolling listings on a phone in the evening, or a
seller reading about the agency on a laptop after work. Warm light, calm mood. The dark
ground makes property photography glow and gives the brass accent its richness.

## Color (OKLCH, tinted toward the brand blue hue ~270)

Defined as `@theme inline` tokens in `src/app/globals.css`. Never `#000`/`#fff`.

| Token | OKLCH | Role |
|---|---|---|
| `--color-ink` | `0.17 0.018 270` | page background (~#0c0e16) |
| `--color-ink-deep` | `0.14 0.016 270` | footer, scrims, alt sections |
| `--color-surface` | `0.21 0.02 270` | cards |
| `--color-elevated` | `0.25 0.022 270` | raised surfaces |
| `--color-paper` | `0.96 0.008 85` | primary text (warm off-white) |
| `--color-paper-dim` | `0.78 0.012 85` | secondary text |
| `--color-mist` | `0.62 0.015 270` | muted/meta text |
| `--color-line` / `-soft` | `0.30 / 0.25` | borders, hairlines |
| `--color-gold` | `0.74 0.085 80` | brass accent (~#c9a468) |
| `--color-gold-bright` | `0.82 0.095 84` | hover on gold |
| `--color-ok` / `warn` / `danger` | — | status (available / negotiating / sold) |

**Strategy: restrained.** Tinted neutrals carry the surface; gold is the single accent,
used for the wordmark "casa", prices, CTAs, eyebrows, the section rule and active states.
Prices are always gold + `tabular-nums`.

## Typography

- **Display:** Montserrat (400–700, with italic) — headlines, prices, big numbers.
  Italic gold fragments emphasise key phrases ("*conosce ogni strada*", "*con noi*").
  Loaded via `next/font`, variable `--font-montserrat` on `<html>`, used through
  `--font-display`.
- **Body/UI:** Verdana (system font stack, `--font-sans`) — highly legible, wide, no
  network load. Body weight 400. Eyebrows are 0.6875rem, uppercase, letter-spacing
  0.22em, gold.
- Hierarchy via scale + weight contrast; clamp on hero headlines.

## Layout

- Max content width `max-w-7xl`, gutters `px-5 md:px-8`. Map page widens to `1600px`.
- Generous vertical rhythm (`py-24 md:py-32` on marketing sections), varied per section.
- Cards are used deliberately (property cards, form panels), never nested.
- Detail and form pages use a content + sticky-sidebar split on `lg`.

## Motion — strict separation of engines

This is a hard rule in the codebase. The two libraries never animate the same element.

- **GSAP + ScrollTrigger** = *scroll-driven* effects only. Hero parallax, `.gs-reveal`
  fade-ups (`components/motion/Reveal.tsx`), the gold section rule scaling in, and the
  stat `CountUp`. Synced to Lenis in `components/providers/SmoothScroll.tsx`.
- **Lenis** = smooth scrolling (lerp 0.1). Disabled under `prefers-reduced-motion`.
  The lightbox scrolls natively; the Google Maps embed is a cross-origin iframe that
  handles its own wheel events.
- **Motion (`motion/react`)** = *UI state* only. Hover lifts, taps, menu/drawer
  open-close, multi-step form transitions, filter chips.
- Easing: `cubic-bezier(0.23, 1, 0.32, 1)` (ease-out-quint family). UI transitions
  ≤300ms. No bounce, no elastic. Never animate layout properties (use transform/opacity).
- `.gs-reveal` content starts hidden only when JS is on (`html.has-js .gs-reveal`), so
  no-JS users still see everything; `prefers-reduced-motion` shows it immediately.

## Components (selected)

- `PropertyCard` — 4:3 photo, type badge, city on scrim, beds/baths/m² row, gold price,
  favourite heart. Hover lifts 4px and warms the border.
- `EnergyBadge` — A4→G colour scale with the property's class highlighted.
- `Gallery` — cover + two thumbs, "+N foto" overlay, `yet-another-react-lightbox`.
- `MortgageCalc` — slider-driven French amortisation, gold result panel.
- Forms (`components/forms/*`, `InquiryForm`) — shared `Fields.tsx` primitives,
  react-hook-form + Zod, honeypot, success state that hands off to WhatsApp/email.
- Map (`components/map/GoogleMap`) — keyless Google Maps embed (no API key to leak),
  toned toward the dark palette with a light `.map-embed` filter, framed in a hairline
  card with a "Indicazioni" link. Used on detail pages and contatti; the `/immobili/mappa`
  page shows a territory overview plus the browsable listing grid.
- Navbar — floating `.liquid-glass` pill (translucent dark surface, blurred, with a gold
  rim-light gradient border), logo left, links centre, gold CTA right, full-screen mobile
  menu.

## Accessibility & contrast (WCAG)

- All body/meta text meets WCAG AA (≥4.5:1) on every surface. Verified ratios on ink
  (#0c0e16): `paper` 17.5:1, `paper-dim` 14.2:1, `mist` 11.0:1, `gold` 8.2:1; ink-on-gold
  buttons 8.2:1. Muted greys were lifted (mist 0.62→0.82 L) so no text reads as low-contrast.
- Over photography, the hero stacks a darkened `.scrim-b`, a left-anchored gradient and a
  text-shadow so the headline/lede stay AA-legible regardless of the image behind them.
- Single visible gold focus ring (`:focus-visible`), skip link, `aria-current` nav.
- Form fields have real labels; errors use `role="alert"`.
- `prefers-reduced-motion` disables Lenis, GSAP reveals, anime.js loops and transitions.
- Color is never the only signal (icons + text on status, energy, validation).

## Animation engines (recap)

GSAP (scroll: hero parallax + entrance, `.gs-reveal` fade-ups, gold-rule draw, CountUp,
scroll-cue fade-out), Lenis (smooth scroll), Motion (UI state), and **anime.js** for two
decorative loops on the home: the hero "Scorri" cue and the CtaBanner breathing glow.
Each element is owned by exactly one engine.
