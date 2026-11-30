// Price grid shown on the site (same values as the offers seeded in the
// database; src/lib/booking/booking.test.mjs checks they stay identical).
// Used when the booking database is not reachable yet (before go-live).
import type { Category } from "./pricing.ts";
import type { Mode } from "./slots.ts";

export interface GridRow { id: string; category: Category; session: string; mode: Mode; priceCents: number; durationMinutes: number }

export const PRICE_GRID: readonly GridRow[] = [
  { id: "surf-1h-plage", category: "sportif", session: "Surf · 1 h", mode: "plage", priceCents: 12000, durationMinutes: 60 },
  { id: "surf-1h-eau", category: "sportif", session: "Surf · 1 h", mode: "eau", priceCents: 15000, durationMinutes: 60 },
  { id: "surf-1h30-plage", category: "sportif", session: "Surf · 1 h 30", mode: "plage", priceCents: 17000, durationMinutes: 90 },
  { id: "surf-1h30-eau", category: "sportif", session: "Surf · 1 h 30", mode: "eau", priceCents: 20000, durationMinutes: 90 },
  { id: "sports-eau-plage", category: "sportif", session: "Sports d’eau · 1 h", mode: "plage", priceCents: 12000, durationMinutes: 60 },
  { id: "sports-eau-eau", category: "sportif", session: "Sports d’eau · 1 h", mode: "eau", priceCents: 15000, durationMinutes: 60 },
  { id: "couple-plage", category: "famille", session: "Couple · 1 h", mode: "plage", priceCents: 18000, durationMinutes: 60 },
  { id: "couple-eau", category: "famille", session: "Couple · 1 h", mode: "eau", priceCents: 21000, durationMinutes: 60 },
  { id: "grossesse-plage", category: "famille", session: "Grossesse", mode: "plage", priceCents: 26000, durationMinutes: 60 },
  { id: "grossesse-eau", category: "famille", session: "Grossesse", mode: "eau", priceCents: 45000, durationMinutes: 90 },
  { id: "famille-plage", category: "famille", session: "Famille · 1 h", mode: "plage", priceCents: 29000, durationMinutes: 60 },
  { id: "famille-eau", category: "famille", session: "Famille · 1 h", mode: "eau", priceCents: 32000, durationMinutes: 60 },
  { id: "bebe-nageur-eau", category: "famille", session: "Bébé nageur · 1 h", mode: "eau", priceCents: 29000, durationMinutes: 60 },
  { id: "groupe-plage", category: "groupes", session: "Team, EVJF, EVG, anniversaire · 1 h 30", mode: "plage", priceCents: 35000, durationMinutes: 90 },
  { id: "groupe-eau", category: "groupes", session: "Team, EVJF, EVG, anniversaire · 1 h 30", mode: "eau", priceCents: 38000, durationMinutes: 90 },
];

/** Lowest price, for "dès …" mentions. */
export const GRID_FROM_CENTS = Math.min(...PRICE_GRID.map((r) => r.priceCents));
