"use client";

import { useEffect, useRef } from "react";
import { animate } from "animejs";
import { cn } from "@/lib/utils";

/** Slow "breathing" gold glow, animated with anime.js. Purely decorative. */
export function BreathingGlow({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anim = animate(el, {
      opacity: [0.05, 0.12],
      scale: [0.92, 1.08],
      duration: 4200,
      ease: "inOutSine",
      loop: true,
      alternate: true,
    });
    return () => {
      anim.revert();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn("pointer-events-none absolute rounded-full bg-gold opacity-[0.07] blur-3xl", className)}
      aria-hidden
    />
  );
}
