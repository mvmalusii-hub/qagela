// Shared design-system foundations: class merging and brand tokens.
// apps/* keep their own shadcn `components/ui` primitives; this package gives
// every app and package a single `cn` helper and source of truth for tokens.

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export const brand = {
  // Tailwind emerald-700 / zinc neutrals, mirrored in each app's globals.css.
  primary: "hsl(163 94% 24%)",
  ring: "hsl(163 94% 24%)",
  radius: "0.5rem",
} as const;

export type { ClassValue };