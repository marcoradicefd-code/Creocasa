import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Creocasa wordmark. The official logo is dark green, so on the dark UI it sits
 * on a soft white backing that *feathers out* at the edges (radial mask) — it
 * melts into the dark background instead of being a hard rounded plate, while
 * keeping the center fully opaque so the logo stays high-contrast (WCAG).
 */
export function Logo({
  className,
  imgClassName = "h-7 w-auto md:h-8",
  alt = "Creocasa, servizi immobiliari",
  priority = false,
}: {
  className?: string;
  imgClassName?: string;
  alt?: string;
  priority?: boolean;
}) {
  // Opaque core under the logo, dissolving to transparent toward the edges.
  const feather =
    "radial-gradient(120% 150% at 50% 50%, #000 56%, rgba(0,0,0,0.5) 74%, transparent 90%)";

  return (
    <span className={cn("relative inline-flex items-center px-6 py-2.5", className)}>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-white"
        style={{ maskImage: feather, WebkitMaskImage: feather }}
      />
      <Image
        src="/logo-creocasa.png"
        alt={alt}
        width={900}
        height={245}
        priority={priority}
        sizes="(max-width: 768px) 160px, 200px"
        className={cn("relative w-auto", imgClassName)}
      />
    </span>
  );
}
