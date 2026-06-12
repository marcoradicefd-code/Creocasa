"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Star } from "lucide-react";
import type { Property } from "@/lib/types";
import { AGENCY } from "@/lib/agency";
import { HeroScrollCue } from "@/components/motion/HeroScrollCue";

gsap.registerPlugin(ScrollTrigger);

export function Hero({ property }: { property: Property }) {
  const root = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Entrance: headline lines + chrome stagger in once.
      gsap.fromTo(
        el.querySelectorAll("[data-hero-reveal]"),
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, ease: "power3.out", delay: 0.15 },
      );
      // Scroll: photo drifts slower than the page (parallax) and softly scales.
      gsap.fromTo(
        photo.current,
        { yPercent: 0, scale: 1 },
        {
          yPercent: 12,
          scale: 1.06,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        },
      );
      gsap.to(el.querySelector("[data-hero-copy]"), {
        opacity: 0.15,
        yPercent: -8,
        ease: "none",
        scrollTrigger: { trigger: el, start: "40% top", end: "bottom top", scrub: true },
      });
      // Scroll cue fades away as soon as the page starts moving.
      gsap.to(el.querySelector("[data-hero-cue]"), {
        opacity: 0,
        y: 24,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "16% top", scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative flex min-h-svh items-end overflow-hidden">
      <div ref={photo} className="absolute inset-0 will-change-transform">
        {property.cover ? (
          <Image
            src={property.cover}
            alt={property.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : null}
      </div>
      <div className="absolute inset-0 scrim-b" aria-hidden />
      <div
        className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/25 to-transparent"
        aria-hidden
      />
      <div className="absolute inset-0 bg-ink/25" aria-hidden />

      <div data-hero-copy className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-40 md:px-8 md:pb-28">
        <p data-hero-reveal className="eyebrow">
          Agenzia immobiliare dal 1988 · Solaro e Brianza Ovest
        </p>
        <h1
          data-hero-reveal
          className="mt-5 max-w-4xl font-display font-semibold leading-[1.04] text-paper [text-shadow:0_2px_28px_rgba(6,8,16,0.6)]"
          style={{ fontSize: "clamp(2.9rem, 6vw, 5.5rem)" }}
        >
          La casa giusta nasce da chi
          <br className="hidden sm:block" />
          <em className="text-gold"> conosce ogni strada</em>
        </h1>
        <p data-hero-reveal className="mt-6 max-w-xl text-base leading-relaxed text-paper md:text-lg [text-shadow:0_1px_16px_rgba(6,8,16,0.55)]">
          Da trentotto anni accompagniamo le famiglie della Brianza Ovest nella
          vendita e nell&apos;acquisto della casa. Con trasparenza, di persona,
          una via alla volta.
        </p>

        <div data-hero-reveal className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/immobili"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-base font-medium text-ink transition-colors duration-200 hover:bg-gold-bright"
          >
            Sfoglia gli immobili
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link
            href="/vendi"
            className="inline-flex items-center justify-center rounded-full border border-paper/35 px-7 py-3.5 text-base font-normal text-paper transition-colors duration-200 hover:border-gold hover:text-gold"
          >
            Valuta la tua casa
          </Link>
        </div>

        <div data-hero-reveal className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-paper-dim">
          <span>Dal {AGENCY.foundedYear}</span>
          <span className="h-1 w-1 rounded-full bg-gold" aria-hidden />
          <span className="flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden />
            {AGENCY.googleRating} su Google
          </span>
          <span className="h-1 w-1 rounded-full bg-gold" aria-hidden />
          <span>7 comuni coperti</span>
        </div>
      </div>

      <HeroScrollCue />
    </section>
  );
}
