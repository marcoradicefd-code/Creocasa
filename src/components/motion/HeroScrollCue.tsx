"use client";

import { useEffect, useRef } from "react";
import { animate } from "animejs";

/** A looping "scroll" hint at the bottom of the hero, animated with anime.js. */
export function HeroScrollCue() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dot = ref.current?.querySelector("[data-cue-dot]");
    if (!dot) return;
    const anim = animate(dot, {
      translateY: [0, 22],
      opacity: [0, 1, 0],
      duration: 1700,
      ease: "inOutSine",
      loop: true,
    });
    return () => {
      anim.revert();
    };
  }, []);

  return (
    <div
      ref={ref}
      data-hero-cue
      className="pointer-events-none absolute bottom-8 right-6 hidden flex-col items-center gap-3 md:right-8 lg:flex"
      aria-hidden
    >
      <span className="text-[0.6rem] font-medium uppercase tracking-[0.25em] text-paper-dim [writing-mode:vertical-rl]">
        Scorri
      </span>
      <span className="relative block h-10 w-px overflow-hidden bg-line">
        <span data-cue-dot className="absolute left-1/2 top-0 block h-2 w-px -translate-x-1/2 bg-gold" />
      </span>
    </div>
  );
}
