import type { ReactNode } from "react";
import { GoldRule } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  lede,
  className,
  align = "left",
}: {
  eyebrow?: string;
  title: ReactNode;
  lede?: string;
  className?: string;
  align?: "left" | "center";
}) {
  const centered = align === "center";
  return (
    <header className={cn(centered && "flex flex-col items-center text-center", className)}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2
        className={cn(
          "max-w-2xl font-display text-4xl font-semibold leading-tight text-paper md:text-5xl",
          eyebrow && "mt-3",
        )}
      >
        {title}
      </h2>
      <GoldRule className={cn("mt-5 w-16", centered && "mx-auto")} />
      {lede ? (
        <p className={cn("mt-5 max-w-xl text-base font-light leading-relaxed text-mist")}>
          {lede}
        </p>
      ) : null}
    </header>
  );
}
