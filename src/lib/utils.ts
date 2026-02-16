import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Format a decimal (0-1) as a percentage string
export function formatPct(value: number, decimals = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

// Format a value that is ALREADY a percentage (e.g. TS%, USG%, eFG% from backend)
export function displayPct(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

// Format a float to fixed decimals
export function formatStat(value: number, decimals = 1): string {
  return value.toFixed(decimals);
}

// Get a color based on percentile (0-1 range) — green gradient
export function percentileColor(value: number): string {
  // value is 0-1
  const pct = value * 100;
  if (pct >= 90) return "hsl(142, 76%, 36%)";  // elite green
  if (pct >= 75) return "hsl(142, 60%, 45%)";  // good green
  if (pct >= 50) return "hsl(48, 96%, 53%)";   // average yellow
  if (pct >= 25) return "hsl(25, 95%, 53%)";   // below-avg orange
  return "hsl(0, 84%, 60%)";                    // poor red
}

// Spanish tactical role display names
export const ROLE_LABELS: Record<string, string> = {
  "Anotador Dominante": "Anotador Dominante",
  "Ala-Pívot Interior": "Ala-Pívot Interior",
  "Base Director": "Base Director",
  "Tirador Exterior": "Tirador Exterior",
  "Pívot Interior": "Pívot Interior",
  "Alero Completo": "Alero Completo",
  "Rol Complementario": "Rol Complementario",
};

// Position short labels
export const POSITION_LABELS: Record<string, string> = {
  "Base": "Base",
  "Escolta": "Escolta",
  "Alero": "Alero",
  "Ala-Pívot": "Ala-Pívot",
  "Pívot": "Pívot",
};

// Team colors for scatter plot (will be extended as teams are discovered)
export const TEAM_COLORS: Record<string, string> = {};
