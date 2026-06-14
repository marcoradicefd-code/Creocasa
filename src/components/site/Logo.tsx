import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Creocasa wordmark. The official logo is dark green (made for light surfaces),
 * so on the dark UI it renders as a clean single-colour white-on-dark mark via a
 * luminance filter — no backing plate, it sits directly in the glass. The colour
 * PNG is untouched for any light surface. Nav + footer are the only consumers and
 * both carry `.print-hide`, so the filter never reaches paper.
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
  return (
    <span className={cn("relative inline-flex items-center", className)}>
      <Image
        src="/logo-creocasa.png"
        alt={alt}
        width={900}
        height={245}
        priority={priority}
        sizes="(max-width: 768px) 160px, 200px"
        // brightness(0) flattens the art to black (alpha preserved), invert(1) lifts
        // it to white; opacity softens pure #fff toward the editorial paper tone.
        className={cn(
          "relative w-auto opacity-95 [filter:brightness(0)_invert(1)]",
          imgClassName,
        )}
      />
    </span>
  );
}
