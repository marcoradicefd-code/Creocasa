import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Brand easing for Motion transitions. Mirrors --ease-out-strong in globals.css. */
export const EASE_OUT_STRONG: [number, number, number, number] = [0.23, 1, 0.32, 1];
