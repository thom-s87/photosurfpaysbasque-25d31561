import type { Mode } from "./slots.ts";

export type Deliverables = "photos" | "video" | "photos_video";
export type OfferDeliverables = Deliverables | "au_choix";
export type Category = "sportif" | "famille" | "groupes";

export interface Offer {
  id: string;
  mode: Mode;
  /** "au_choix": the customer picks photos, video or both at the same price. */
  deliverables: OfferDeliverables;
  category: Category;
  session: string;
  maxParticipants: number | null;
  label: string;
  durationMinutes: number | null;
  priceCents: number | null;
  depositCents: number | null;
  extraParticipantCents: number;
  bookable: boolean;
  giftable: boolean;
  active: boolean;
}

export const MODE_LABEL: Record<Mode, string> = { plage: "Depuis la plage", eau: "Dans l’eau" };
export const DELIVERABLES_LABEL: Record<OfferDeliverables, string> = { photos: "Photos", video: "Vidéo", photos_video: "Photos + vidéo", au_choix: "Photos, vidéo ou les deux" };
export const CATEGORY_LABEL: Record<Category, string> = { sportif: "Sportif", famille: "Famille", groupes: "Groupes" };

/** Deliverables a customer can pick for this offer. */
export function deliverableChoices(o: Pick<Offer, "deliverables">): Deliverables[] {
  return o.deliverables === "au_choix" ? ["photos", "video", "photos_video"] : [o.deliverables];
}

export function isConfigured(o: Offer): o is Offer & { durationMinutes: number; priceCents: number; depositCents: number } {
  return o.active && o.durationMinutes != null && o.priceCents != null && o.depositCents != null;
}

export interface Quote { priceCents: number; depositCents: number; balanceCents: number; durationMinutes: number }

/** Same formula as hold_booking() in the database. */
export function quote(o: Offer, participants: number): Quote {
  if (!isConfigured(o)) throw new Error("Formule non configurée");
  const price = o.priceCents + Math.max(participants - 1, 0) * o.extraParticipantCents;
  const deposit = Math.min(o.depositCents, price);
  return { priceCents: price, depositCents: deposit, balanceCents: price - deposit, durationMinutes: o.durationMinutes };
}

export function euros(cents: number): string {
  const n = cents / 100;
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
}

export function durationLabel(minutes: number): string {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}
