"use client";

import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { useFavorites } from "@/lib/favorites";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  slug,
  className,
}: {
  slug: string;
  className?: string;
}) {
  const { favorites, toggle } = useFavorites();
  const active = favorites.includes(slug);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.88 }}
      transition={{ duration: 0.12 }}
      onClick={(e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
      aria-pressed={active}
      aria-label={active ? "Rimuovi dai preferiti" : "Salva nei preferiti"}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-full border transition-colors duration-200",
        active
          ? "border-gold bg-gold text-ink"
          : "border-line bg-ink/55 text-paper backdrop-blur-sm hover:border-gold hover:text-gold",
        className,
      )}
    >
      <Heart className={cn("h-4.5 w-4.5", active && "fill-current")} style={{ height: 18, width: 18 }} />
    </motion.button>
  );
}
