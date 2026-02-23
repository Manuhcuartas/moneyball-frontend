import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Format a value that is already a percentage (e.g. TS%, USG%, eFG% from backend)
export function displayPct(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

// Format a float to fixed decimals
export function formatStat(value: number, decimals = 1): string {
  return value.toFixed(decimals);
}

// Get a color based on percentile (0–1 range)
export function percentileColor(value: number): string {
  const pct = value * 100;
  if (pct >= 90) return "hsl(142, 76%, 36%)";  // elite green
  if (pct >= 75) return "hsl(142, 60%, 45%)";  // good green
  if (pct >= 50) return "hsl(48, 96%, 53%)";   // average yellow
  if (pct >= 25) return "hsl(25, 95%, 53%)";   // below-avg orange
  return "hsl(0, 84%, 60%)";                    // poor red
}

// Build the federation image URL from a stored escudo hex identifier
export function getLogoUrl(escudo: string | undefined | null): string | undefined {
  if (!escudo) return undefined;
  return `https://appaficionfbpa.gesdeportiva.es/imagenes.ashx?tipo=escudo&id=${escudo}`;
}
