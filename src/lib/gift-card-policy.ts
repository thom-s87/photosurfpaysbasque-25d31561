// Gift-card terms and calendar validity. The booking database copies these
// defaults (see supabase/migrations/*_reservation_cartes_cadeaux.sql); the
// policy test checks that both stay identical.

export type GiftCardValidityBasis = "booking" | "session";

export const giftCardPolicy = {
  /** Valid 12 calendar months from the purchase date (Anglet local time). */
  validityMonths: 12,
  /**
   * "booking": the code must be used to book a slot before it expires.
   * "session": the session itself must take place before it expires.
   * Thom can switch it in /admin; this is the default.
   */
  validityBasis: "booking" as GiftCardValidityBasis,
  /** Reports asked by the customer. Weather reports decided by Thom are unlimited. */
  maxReschedules: 1,
  weatherReschedulesUnlimited: true,
  /** A session cancelled for weather gives the code back with at least this many days left. */
  weatherGraceDays: 90,
  refundable: false,
  timezone: "Europe/Paris",
} as const;

/** Starting price shown on the home page and gift card page ("à partir de"):
 *  the buyer picks the session and its options on /offrir. */
export const giftCardOffer = {
  priceCents: 12000,
  currency: "EUR",
  durationMinutes: 60,
  allDigitalPhotosIncluded: true,
  /** Full pack since 30/11/2026: photos + video, no add-ons. */
  videoIncluded: true,
} as const;

/** Commitment already made to a customer: 180 EUR, photos + video included. */
export const committedGiftCardOffer = {
  offerId: "cadeau-180-photos-video",
  priceCents: 18000,
  currency: "EUR",
  deliverables: "photos_video",
  videoIncluded: true,
} as const;

export const giftCardPrice = new Intl.NumberFormat("fr-FR", { style: "currency", currency: giftCardOffer.currency, maximumFractionDigits: 0 }).format(giftCardOffer.priceCents / 100);
export const giftCardDuration = `${giftCardOffer.durationMinutes / 60} h`;

export const GIFT_CARD_WHATSAPP_URL = `https://wa.me/33695349187?text=${encodeURIComponent(`Bonjour Thom, je souhaite offrir une carte cadeau (à partir de ${giftCardPrice}, pack photos + vidéo). Voici la séance que j’aimerais offrir : Peux-tu m’aider à préparer ma carte cadeau ?`)}`;

/** Wall-clock parts of an instant in a time zone. */
function zonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day"), h: get("hour"), mi: get("minute"), s: get("second") };
}

function wallTimeToInstant(y: number, m: number, d: number, h: number, mi: number, s: number, timeZone: string): Date {
  let guess = Date.UTC(y, m - 1, d, h, mi, s);
  for (let i = 0; i < 3; i++) {
    const p = zonedParts(new Date(guess), timeZone);
    const asUtc = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s);
    const diff = asUtc - Date.UTC(y, m - 1, d, h, mi, s);
    if (diff === 0) break;
    guess -= diff;
  }
  return new Date(guess);
}

/**
 * Exact expiry: same local date and time, `validityMonths` later, in Anglet's
 * time zone. A day that does not exist (31st, 29 February) falls back to the
 * last day of the month.
 */
export function giftCardExpiresAt(purchasedAt: Date, months: number = giftCardPolicy.validityMonths): Date {
  if (Number.isNaN(purchasedAt.getTime())) throw new Error("Date d’achat invalide");
  const p = zonedParts(purchasedAt, giftCardPolicy.timezone);
  const totalMonths = p.m - 1 + months;
  const y = p.y + Math.floor(totalMonths / 12);
  const m = (totalMonths % 12) + 1;
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return wallTimeToInstant(y, m, Math.min(p.d, lastDay), p.h, p.mi, p.s, giftCardPolicy.timezone);
}

/** Expiry date written on the card, e.g. "30 novembre 2027". */
export function formatGiftCardExpiry(expiresAt: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { timeZone: giftCardPolicy.timezone, day: "numeric", month: "long", year: "numeric" }).format(expiresAt);
}

/** Can this code still book a session starting at `sessionStartsAt`? */
export function giftCardUsableFor(
  expiresAt: Date, now: Date, sessionStartsAt: Date,
  basis: GiftCardValidityBasis = giftCardPolicy.validityBasis,
): boolean {
  if (now.getTime() > expiresAt.getTime()) return false;
  if (basis === "session" && sessionStartsAt.getTime() > expiresAt.getTime()) return false;
  return true;
}

export function canRescheduleGiftCard(previousReschedules: number, reason: "customer" | "weather" = "customer"): boolean {
  if (reason === "weather") return giftCardPolicy.weatherReschedulesUnlimited;
  return Number.isInteger(previousReschedules) && previousReschedules >= 0 && previousReschedules < giftCardPolicy.maxReschedules;
}

export function canRefundGiftCard(statutoryRightApplies: boolean): boolean {
  return statutoryRightApplies || giftCardPolicy.refundable;
}
