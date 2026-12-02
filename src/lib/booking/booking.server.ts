// Server-only: database, Stripe and e-mail access for booking and gift cards.
// Never import this file from client code; use booking.functions.ts.
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { generateSlots, isOfferedSlot, type AvailabilityRule, type Mode, type SlotQuery, type ZoneLock } from "./slots.ts";
import { DELIVERABLES_LABEL, MODE_LABEL, PACK, deliverableChoices, durationLabel, euros, isConfigured, paysInFull, type Category, type Club, type Deliverables, type Offer, type OfferDeliverables, type TravelZone } from "./pricing.ts";
import { formatSlotFr, localDate } from "./time.ts";
import { generateGiftCode } from "./gift-code.ts";
import { formatGiftCardExpiry } from "../gift-card-policy.ts";
import { DELIVERY_DELAY } from "./terms.ts";
import { googleCalendarUrl } from "./calendar.ts";

// The generated Database type has no tables until Lovable regenerates it
// after the migration, so queries go through an untyped client.
export const db = () => supabaseAdmin as unknown as SupabaseClient;

const env = (name: string) => process.env[name] ?? "";

// ---------------------------------------------------------------------------
// Settings, offers, availability
// ---------------------------------------------------------------------------
export interface BookingSettings {
  timezone: string;
  onlineBookingEnabled: boolean;
  holdMinutes: number;
  minNoticeHours: number;
  horizonDays: number;
  bufferMinutes: number;
  maxParticipants: number;
  giftCardValidityMonths: number;
  giftCardValidityBasis: "booking" | "session";
  weatherGraceDays: number;
  club: Club;
  zoneLock: ZoneLock;
  halfDaySplit: string;
  groupTravelFree: boolean;
}

export async function loadSettings(): Promise<BookingSettings> {
  const { data, error } = await db().from("booking_settings").select("*").eq("id", 1).single();
  if (error) throw error;
  return {
    timezone: data.timezone,
    onlineBookingEnabled: data.online_booking_enabled,
    holdMinutes: data.hold_minutes,
    minNoticeHours: data.min_notice_hours,
    horizonDays: data.horizon_days,
    bufferMinutes: data.buffer_minutes,
    maxParticipants: data.max_participants,
    giftCardValidityMonths: data.gift_card_validity_months,
    giftCardValidityBasis: data.gift_card_validity_basis,
    weatherGraceDays: data.weather_grace_days,
    // The club code itself never leaves the server.
    zoneLock: data.zone_lock ?? "half_day",
    halfDaySplit: String(data.half_day_split ?? "13:00").slice(0, 5),
    groupTravelFree: data.group_travel_free ?? true,
    club: { name: data.club_name, discountPercent: data.club_discount_percent, enabled: !!data.club_code && data.club_discount_percent > 0 },
  };
}

export async function loadZones(): Promise<TravelZone[]> {
  const { data, error } = await db().from("travel_zones").select("id, label, supplement_cents").eq("active", true).order("sort");
  if (error) throw error;
  return (data ?? []).map((z) => ({ id: z.id, label: z.label, supplementCents: z.supplement_cents }));
}

type OfferRow = {
  id: string; mode: Mode; deliverables: OfferDeliverables; category: Category; session: string; max_participants: number | null; label: string; duration_minutes: number | null;
  price_cents: number | null; deposit_cents: number | null; extra_participant_cents: number;
  bookable: boolean; giftable: boolean; active: boolean; sort: number;
};
export const toOffer = (r: OfferRow): Offer => ({
  id: r.id, mode: r.mode, deliverables: r.deliverables, category: r.category, session: r.session, maxParticipants: r.max_participants, label: r.label, durationMinutes: r.duration_minutes,
  priceCents: r.price_cents, depositCents: r.deposit_cents, extraParticipantCents: r.extra_participant_cents,
  bookable: r.bookable, giftable: r.giftable, active: r.active,
});

export async function loadOffers(): Promise<Offer[]> {
  const { data, error } = await db().from("offers").select("*").order("sort");
  if (error) throw error;
  return (data as OfferRow[]).map(toOffer);
}

export async function loadOffer(id: string): Promise<Offer | null> {
  const { data, error } = await db().from("offers").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? toOffer(data as OfferRow) : null;
}

export async function buildSlotQuery(mode: Mode, durationMinutes: number, from: string, days: number, s: BookingSettings, zoneId: string | null = null): Promise<SlotQuery> {
  const now = new Date();
  const client = db();
  const [rules, blocked, extra, busy] = await Promise.all([
    client.from("availability_rules").select("*").eq("active", true),
    client.from("blocked_periods").select("*").gt("ends_at", now.toISOString()),
    client.from("extra_slots").select("*").gt("starts_at", now.toISOString()),
    client.from("bookings").select("starts_at, blocks_until, status, hold_expires_at, zone_id")
      .in("status", ["held", "confirmed"]).gt("blocks_until", now.toISOString()),
  ]);
  for (const r of [rules, blocked, extra, busy]) if (r.error) throw r.error;
  return {
    mode, durationMinutes, from, days, now,
    zoneId, zoneLock: s.zoneLock, halfDaySplit: s.halfDaySplit,
    bufferMinutes: s.bufferMinutes,
    minNoticeHours: s.minNoticeHours,
    timezone: s.timezone,
    rules: (rules.data ?? []).map((r): AvailabilityRule => ({
      weekday: r.weekday, startTime: String(r.start_time).slice(0, 5), endTime: String(r.end_time).slice(0, 5),
      stepMinutes: r.step_minutes, mode: r.mode, validFrom: r.valid_from, validTo: r.valid_to, active: r.active,
    })),
    blocked: (blocked.data ?? []).map((b) => ({ startsAt: b.starts_at, endsAt: b.ends_at, mode: b.mode })),
    extraSlots: (extra.data ?? []).map((x) => ({ startsAt: x.starts_at, mode: x.mode })),
    // an abandoned hold whose timer ran out no longer blocks the calendar
    busy: (busy.data ?? [])
      .filter((b) => b.status === "confirmed" || !b.hold_expires_at || Date.parse(b.hold_expires_at) > now.getTime())
      .map((b) => ({ startsAt: b.starts_at, blocksUntil: b.blocks_until, zoneId: b.zone_id ?? null })),
  };
}

export async function availability(mode: Mode, durationMinutes: number, from: string | null, days: number, s: BookingSettings, zoneId: string | null = null) {
  const today = localDate(new Date(), s.timezone);
  const start = from && from > today ? from : today;
  const maxDays = Math.max(1, Math.min(days, s.horizonDays));
  return generateSlots(await buildSlotQuery(mode, durationMinutes, start, maxDays, s, zoneId));
}

export async function assertOfferedSlot(mode: Mode, durationMinutes: number, startsAt: string, s: BookingSettings, zoneId: string | null = null) {
  const day = localDate(new Date(startsAt), s.timezone);
  const horizonEnd = localDate(new Date(Date.now() + s.horizonDays * 86400_000), s.timezone);
  if (day > horizonEnd) throw new Error("SLOT_NOT_OFFERED");
  const q = await buildSlotQuery(mode, durationMinutes, day, 1, s, zoneId);
  if (!isOfferedSlot(q, startsAt)) throw new Error("SLOT_NOT_OFFERED");
}

// ---------------------------------------------------------------------------
// Stripe (REST API, no SDK so it runs in the edge runtime)
// ---------------------------------------------------------------------------
export function stripeMode(): "test" | "live" | "missing" {
  const key = env("STRIPE_SECRET_KEY");
  if (!key) return "missing";
  return key.startsWith("sk_live_") || key.startsWith("rk_live_") ? "live" : "test";
}

/** Live payments need an explicit switch on top of a live key. */
export function assertPaymentsAllowed() {
  const mode = stripeMode();
  if (mode === "missing") throw new Error("PAYMENTS_NOT_CONFIGURED");
  if (mode === "live" && env("BOOKING_LIVE_PAYMENTS") !== "true") throw new Error("LIVE_PAYMENTS_DISABLED");
}

function form(params: Record<string, string | number | undefined>): string {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
}

export async function createCheckoutSession(p: {
  name: string; description: string; amountCents: number; email: string;
  successUrl: string; cancelUrl: string; expiresAt: Date; idempotencyKey: string;
  metadata: Record<string, string>;
}): Promise<{ id: string; url: string }> {
  const meta: Record<string, string> = {};
  for (const [k, v] of Object.entries(p.metadata)) {
    meta[`metadata[${k}]`] = v;
    meta[`payment_intent_data[metadata][${k}]`] = v;
  }
  // Stripe accepts expires_at between 30 min and 24 h from now.
  const expires = Math.max(Math.floor(p.expiresAt.getTime() / 1000), Math.floor(Date.now() / 1000) + 31 * 60);
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env("STRIPE_SECRET_KEY")}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": p.idempotencyKey,
    },
    body: form({
      mode: "payment",
      locale: "fr",
      customer_email: p.email,
      success_url: p.successUrl,
      cancel_url: p.cancelUrl,
      expires_at: expires,
      "line_items[0][quantity]": 1,
      "line_items[0][price_data][currency]": "eur",
      "line_items[0][price_data][unit_amount]": p.amountCents,
      "line_items[0][price_data][product_data][name]": p.name,
      "line_items[0][price_data][product_data][description]": p.description,
      ...meta,
    }),
  });
  const json = (await res.json()) as { id?: string; url?: string; error?: { message?: string } };
  if (!res.ok || !json.id || !json.url) throw new Error(`STRIPE_ERROR: ${json.error?.message ?? res.status}`);
  return { id: json.id, url: json.url };
}

const ALLOWED_ORIGIN = /^(https:\/\/([a-z0-9-]+\.)*(photosurfpaysbasque\.fr|lovable\.app|lovableproject\.com)|http:\/\/localhost(:\d+)?)$/;
export function siteOrigin(clientOrigin?: string): string {
  if (clientOrigin && ALLOWED_ORIGIN.test(clientOrigin)) return clientOrigin;
  return env("SITE_URL") || "https://photosurfpaysbasque.fr";
}

// ---------------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------------
export interface BookingInput {
  offerId: string; startsAt: string; name: string; email: string; phone: string;
  participants: number; level: string; notes?: string | undefined; origin?: string | undefined;
  zoneId: string; clubCode?: string | undefined;
}

export async function startDepositCheckout(input: BookingInput, s: BookingSettings) {
  assertPaymentsAllowed();
  const offer = await loadOffer(input.offerId);
  if (!offer || !isConfigured(offer) || !offer.bookable) throw new Error("OFFER_UNAVAILABLE");
  await assertOfferedSlot(offer.mode, offer.durationMinutes, input.startsAt, s, input.zoneId);

  const { data: booking, error } = await db().rpc("hold_booking", {
    p_offer_id: offer.id, p_deliverables: PACK, p_starts_at: input.startsAt, p_name: input.name, p_email: input.email,
    p_phone: input.phone, p_participants: input.participants, p_level: input.level, p_notes: input.notes ?? null,
    p_zone_id: input.zoneId, p_club_code: input.clubCode?.trim() || null,
  });
  if (error) throw new Error(error.message);
  const full = paysInFull(offer);
  const extras = [
    booking.travel_cents > 0 ? `déplacement ${euros(booking.travel_cents)} inclus` : "",
    booking.club_discount_cents > 0 ? `remise ${s.club.name} −${euros(booking.club_discount_cents)}` : "",
  ].filter(Boolean).join(", ");

  const origin = siteOrigin(input.origin);
  try {
    const when = formatSlotFr(new Date(booking.starts_at), s.timezone);
    const session = await createCheckoutSession({
      name: `${full ? "Séance" : "Acompte"} · ${offer.label} · ${DELIVERABLES_LABEL[PACK]}`,
      description: `${when} · ${durationLabel(offer.durationMinutes)} · total ${euros(booking.price_cents)}${extras ? ` (${extras})` : ""}${full ? "" : `, solde ${euros(booking.balance_cents)} le jour de la séance`}`,
      amountCents: booking.deposit_cents,
      email: input.email,
      successUrl: `${origin}/reservation-confirmee?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${origin}/reserver?annule=${booking.manage_token}`,
      expiresAt: new Date(booking.hold_expires_at),
      idempotencyKey: `booking-${booking.id}`,
      metadata: { kind: "booking", booking_id: booking.id },
    });
    const { error: e2 } = await db().rpc("attach_checkout_session", { p_booking_id: booking.id, p_session_id: session.id });
    if (e2) throw e2;
    return { url: session.url };
  } catch (e) {
    // Checkout could not start: free the slot right away.
    await db().from("bookings").update({ status: "expired" }).eq("id", booking.id).eq("status", "held");
    throw e;
  }
}

export async function bookingBySession(sessionId: string) {
  const { data, error } = await db().from("bookings")
    .select("id, status, offer_label, mode, deliverables, starts_at, ends_at, price_cents, deposit_cents, balance_cents, paid_cents, participants, customer_name, travel_cents, club_discount_cents, zone:travel_zones(label)")
    .eq("stripe_session_id", sessionId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const zone = (data as { zone?: { label?: string } | null }).zone;
  return { ...data, zone_label: zone?.label ?? null, email_sent: emailConfigured() };
}

// ---------------------------------------------------------------------------
// Gift cards
// ---------------------------------------------------------------------------
export interface GiftCardInput {
  offerId: string; recipientFirstName: string; buyerEmail: string; origin?: string | undefined;
  /** Optional club member code: the card is sold at the member price. */
  clubCode?: string | undefined;
}

/** Club discount for a gift card, checked against the code stored server-side. */
async function giftClubDiscount(code: string | undefined, priceCents: number): Promise<number> {
  const c = code?.trim();
  if (!c) return 0;
  const { data, error } = await db().from("booking_settings").select("club_code, club_discount_percent").eq("id", 1).single();
  if (error) throw error;
  if (!data.club_code || data.club_discount_percent <= 0 || c.toUpperCase() !== String(data.club_code).trim().toUpperCase()) throw new Error("CLUB_CODE_INVALID");
  return Math.round((priceCents * data.club_discount_percent) / 100);
}

export const COMMITTED_OFFER_ID = "cadeau-180-photos-video";

/** Public purchase: active giftable offers. Thom (admin) can also create a
 *  payment link for the 180 € commitment, which is not listed publicly. */
export async function startGiftCardCheckout(input: GiftCardInput, opts: { admin?: boolean } = {}) {
  assertPaymentsAllowed();
  const offer = await loadOffer(input.offerId);
  const allowed = !!offer && offer.giftable && offer.priceCents != null &&
    (offer.active || (opts.admin === true && offer.id === COMMITTED_OFFER_ID));
  if (!offer || !allowed || offer.priceCents == null) throw new Error("OFFER_UNAVAILABLE");
  const deliverables: Deliverables = deliverableChoices(offer).includes(PACK) ? PACK : (deliverableChoices(offer)[0] as Deliverables);
  const clubDiscount = offer.id === COMMITTED_OFFER_ID ? 0 : await giftClubDiscount(input.clubCode, offer.priceCents);
  const amount = offer.priceCents - clubDiscount;
  // Unique code; retry on the (very unlikely) collision.
  let card: { id: string; code: string } | null = null;
  for (let i = 0; i < 5 && !card; i++) {
    const { data, error } = await db().from("gift_cards").insert({
      code: generateGiftCode(), offer_id: offer.id, mode: offer.mode, deliverables,
      offer_label: offer.label, duration_minutes: offer.durationMinutes, price_cents: amount, club_discount_cents: clubDiscount,
      recipient_first_name: input.recipientFirstName, buyer_email: input.buyerEmail.toLowerCase(),
    }).select("id, code").single();
    if (!error) card = data;
    else if (!String(error.message).includes("duplicate")) throw error;
  }
  if (!card) throw new Error("CODE_GENERATION_FAILED");

  const origin = siteOrigin(input.origin);
  const session = await createCheckoutSession({
    name: `Carte cadeau · ${offer.label}`,
    description: `Pour ${input.recipientFirstName}${clubDiscount > 0 ? " · tarif adhérent club" : ""} · ${MODE_LABEL[offer.mode]} · ${DELIVERABLES_LABEL[deliverables]}${offer.durationMinutes ? ` · ${durationLabel(offer.durationMinutes)}` : ""}`,
    amountCents: amount,
    email: input.buyerEmail,
    successUrl: `${origin}/carte-cadeau-confirmee?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${origin}/offrir?annule=1`,
    expiresAt: new Date(Date.now() + 60 * 60_000),
    idempotencyKey: `gift-${card.id}`,
    metadata: { kind: "gift_card", gift_card_id: card.id },
  });
  const { error } = await db().from("gift_cards").update({ stripe_session_id: session.id }).eq("id", card.id);
  if (error) throw error;
  return { url: session.url };
}

export type GiftCardRow = {
  id: string; code: string; offer_id: string; offer_label: string; mode: Mode; deliverables: Deliverables; duration_minutes: number | null;
  price_cents: number; club_discount_cents?: number | null; recipient_first_name: string; buyer_email: string; status: string; expires_at: string | null;
  purchased_at: string | null; card_sent_at: string | null; booking_id: string | null;
};

/** Public view of a card for the printable page and the e-mail. */
export function giftCardView(c: GiftCardRow) {
  return {
    code: c.code,
    status: c.status,
    prestation: c.offer_label,
    recipient: c.recipient_first_name,
    mode: MODE_LABEL[c.mode],
    deliverables: DELIVERABLES_LABEL[c.deliverables],
    duration: c.duration_minutes ? durationLabel(c.duration_minutes) : null,
    price: euros(c.price_cents),
    clubMember: (c.club_discount_cents ?? 0) > 0,
    expiresAt: c.expires_at,
    expiresLabel: c.expires_at ? formatGiftCardExpiry(new Date(c.expires_at)) : null,
  };
}

export async function giftCardBySession(sessionId: string) {
  const { data, error } = await db().from("gift_cards").select("*").eq("stripe_session_id", sessionId).maybeSingle();
  if (error) throw error;
  return data ? giftCardView(data as GiftCardRow) : null;
}

export async function giftCardByCode(code: string) {
  const { data, error } = await db().from("gift_cards").select("*").eq("code", code).maybeSingle();
  if (error) throw error;
  return (data as GiftCardRow | null) ?? null;
}

// ---------------------------------------------------------------------------
// Thom's Google account (Apps Script web app, see docs/google-agenda-script.gs):
// sends e-mails from his Gmail, notifies him and fills his Google Agenda.
// No business mailbox and no Google Cloud project needed.
// ---------------------------------------------------------------------------
export function googleScriptConfigured() {
  return !!env("GOOGLE_SCRIPT_URL") && !!env("GOOGLE_SCRIPT_TOKEN");
}

async function callGoogleScript(payload: Record<string, unknown>) {
  const res = await fetch(env("GOOGLE_SCRIPT_URL"), {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ token: env("GOOGLE_SCRIPT_TOKEN"), ...payload }),
    redirect: "follow",
  });
  const text = (await res.text()).trim();
  if (!res.ok || !text.startsWith("ok")) throw new Error(`GOOGLE_SCRIPT_ERROR: ${res.status} ${text.slice(0, 120)}`);
}

// ---------------------------------------------------------------------------
// E-mails: Resend when configured, otherwise Thom's Gmail through the script.
// ---------------------------------------------------------------------------
const resendConfigured = () => !!env("RESEND_API_KEY") && !!env("EMAIL_FROM");
export function emailConfigured() {
  return resendConfigured() || googleScriptConfigured();
}

export async function sendEmail(p: { to: string; subject: string; html: string; replyTo?: string; bcc?: string }) {
  if (!resendConfigured()) {
    if (!googleScriptConfigured()) throw new Error("EMAIL_NOT_CONFIGURED");
    // Sent from Thom's own Gmail: no copy to himself needed.
    await callGoogleScript({ action: "mail", to: p.to, subject: p.subject, html: p.html });
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env("EMAIL_FROM"), to: [p.to], subject: p.subject, html: p.html,
      ...(p.replyTo ? { reply_to: p.replyTo } : {}), ...(p.bcc ? { bcc: [p.bcc] } : {}),
    }),
  });
  if (!res.ok) throw new Error(`EMAIL_ERROR ${res.status}: ${await res.text()}`);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const WHATSAPP = "https://wa.me/33695349187";
const shell = (title: string, body: string) => `<!doctype html><html lang="fr"><body style="margin:0;background:#f6efe0;font-family:Arial,Helvetica,sans-serif;color:#111">
<div style="max-width:600px;margin:0 auto;padding:24px">
<p style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#e0106f;font-weight:bold;margin:0 0 8px">PhotoSurfPaysBasque</p>
<h1 style="font-size:26px;margin:0 0 18px">${title}</h1>${body}
<p style="font-size:14px;margin-top:28px">Une question ? Écris-moi sur <a href="${WHATSAPP}" style="color:#e0106f">WhatsApp</a> ou au 06 95 34 91 87.<br>Thom · PhotoSurfPaysBasque, Anglet</p>
</div></body></html>`;

const row = (k: string, v: string) => `<tr><td style="padding:6px 12px 6px 0;color:#555;vertical-align:top">${k}</td><td style="padding:6px 0;font-weight:bold">${v}</td></tr>`;

export function bookingConfirmationEmail(b: {
  customer_name: string; offer_label: string; mode: Mode; deliverables: Deliverables; starts_at: string; ends_at: string;
  price_cents: number; deposit_cents: number; balance_cents: number; paid_cents: number; participants: number;
  surf_level: string; gift_card_id: string | null; travel_cents?: number; club_discount_cents?: number;
}, timezone: string) {
  const minutes = Math.round((Date.parse(b.ends_at) - Date.parse(b.starts_at)) / 60_000);
  const travel = b.travel_cents ?? 0;
  const payment = b.gift_card_id
    ? row("Paiement", "Réglé par carte cadeau") + (travel > 0 ? row("Déplacement, à régler le jour de la séance", euros(travel)) : "")
    : row("Prix total", euros(b.price_cents) + (travel > 0 ? ` (dont déplacement ${euros(travel)})` : "") + ((b.club_discount_cents ?? 0) > 0 ? ` · remise club −${euros(b.club_discount_cents ?? 0)}` : ""))
      + (b.balance_cents > 0
        ? row("Acompte payé", euros(b.paid_cents || b.deposit_cents)) + row("Solde le jour de la séance", euros(b.balance_cents))
        : row("Payé", euros(b.paid_cents || b.price_cents)));
  const waterNote = b.mode === "eau" ? "<p>Dans l’eau, la prise de vue dépend des conditions de mer. Si elles ne le permettent pas, je te propose une autre date ou une séance depuis la plage.</p>" : "";
  return shell(`Ta séance est réservée, ${esc(b.customer_name.split(" ")[0] ?? "")} !`, `
<table style="border-collapse:collapse;font-size:15px">
${row("Séance", esc(b.offer_label))}
${row("Date", esc(formatSlotFr(new Date(b.starts_at), timezone)) + " (heure d’Anglet)")}
${row("Durée", durationLabel(minutes))}
${row("Participants", `${b.participants} · niveau ${esc(b.surf_level)}`)}
${payment}
</table>
<p>Je te confirme le spot la veille selon la houle, le vent et la marée.</p>${waterNote}
<p><b>Météo :</b> si les conditions sont mauvaises, on décale sans frais et tu gardes ton droit à la séance.</p>
<p><b>Livraison :</b> ta galerie privée arrive sous ${DELIVERY_DELAY} après la séance.</p>
<p><a href="${esc(googleCalendarUrl({ title: `Séance photo PhotoSurfPaysBasque · ${b.offer_label}`, startsAt: b.starts_at, endsAt: b.ends_at, details: `${b.customer_name} · ${b.participants} pers. · spot confirmé la veille. WhatsApp : ${WHATSAPP}`, location: "Spot confirmé la veille selon les conditions" }))}" style="display:inline-block;background:#f6e23c;color:#111;font-weight:bold;padding:10px 16px;border:2px solid #111;border-radius:999px;text-decoration:none">Ajouter à Google Agenda</a></p>`);
}

export function giftCardHtml(v: ReturnType<typeof giftCardView>) {
  return `<div style="border:4px solid #111;border-radius:14px;background:#fff;padding:22px;margin:8px 0 18px">
<p style="margin:0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#e0106f;font-weight:bold">Carte cadeau · PhotoSurfPaysBasque</p>
<p style="font-size:24px;font-weight:bold;margin:10px 0 4px">Pour ${esc(v.recipient)}</p>
<p style="margin:0 0 14px;font-size:16px">${esc(v.prestation)}</p>${v.clubMember ? '<p style="margin:-8px 0 14px;font-size:13px;opacity:.8">Tarif adhérent club · carte du club à présenter le jour de la séance</p>' : ""}
<table style="border-collapse:collapse;font-size:15px">
${row("Prise de vue", esc(v.mode))}
${row("Livrables", esc(v.deliverables))}
${v.duration ? row("Durée", esc(v.duration)) : ""}
${row("Code", `<span style="font-family:Courier New,monospace;font-size:20px;letter-spacing:.08em">${esc(v.code)}</span>`)}
${row("Valable jusqu’au", esc(v.expiresLabel ?? ""))}
</table>
<p style="font-size:13px;color:#555;margin:14px 0 0">À utiliser sur photosurfpaysbasque.fr › Utiliser ma carte cadeau : choisis ton créneau, la séance est déjà payée.</p>
</div>`;
}

export function giftCardEmail(v: ReturnType<typeof giftCardView>, printUrl: string) {
  return shell("Ta carte cadeau est prête", `
<p>Merci ! Voici la carte cadeau à imprimer ou à transférer à ${esc(v.recipient)}.</p>
${giftCardHtml(v)}
<p><a href="${esc(printUrl)}" style="display:inline-block;background:#f6e23c;border:3px solid #111;color:#111;padding:10px 18px;font-weight:bold;text-decoration:none;border-radius:6px">Ouvrir la version à imprimer</a></p>
<p style="font-size:14px">Non remboursable, sous réserve des droits légaux. En cas de mauvaise météo, la séance est reportée et le droit à la séance est conservé.</p>`);
}

/** Sends the confirmation once, even if Stripe re-sends the notification. */
export async function sendBookingConfirmationOnce(bookingId: string, timezone: string) {
  const client = db();
  const { data: claimed, error } = await client.from("bookings")
    .update({ confirmation_sent_at: new Date().toISOString() })
    .eq("id", bookingId).eq("status", "confirmed").is("confirmation_sent_at", null)
    .select("*").maybeSingle();
  if (error) throw error;
  if (!claimed) return false;
  try {
    await sendEmail({
      to: claimed.customer_email,
      subject: `Réservation confirmée · ${formatSlotFr(new Date(claimed.starts_at), timezone)}`,
      html: bookingConfirmationEmail(claimed, timezone),
      ...(env("OWNER_EMAIL") ? { bcc: env("OWNER_EMAIL"), replyTo: env("OWNER_EMAIL") } : {}),
    });
    return true;
  } catch (e) {
    await client.from("bookings").update({ confirmation_sent_at: null }).eq("id", bookingId);
    throw e;
  }
}

export async function sendGiftCardOnce(cardId: string, origin: string) {
  const client = db();
  const { data: claimed, error } = await client.from("gift_cards")
    .update({ card_sent_at: new Date().toISOString() })
    .eq("id", cardId).eq("status", "active").is("card_sent_at", null)
    .select("*").maybeSingle();
  if (error) throw error;
  if (!claimed) return false;
  const { data: s } = await client.from("gift_cards").select("stripe_session_id").eq("id", cardId).single();
  try {
    const v = giftCardView(claimed as GiftCardRow);
    const printUrl = s?.stripe_session_id ? `${origin}/carte-cadeau-confirmee?session_id=${encodeURIComponent(s.stripe_session_id)}` : origin;
    await sendEmail({
      to: claimed.buyer_email,
      subject: `Carte cadeau pour ${claimed.recipient_first_name} · PhotoSurfPaysBasque`,
      html: giftCardEmail(v, printUrl),
      ...(env("OWNER_EMAIL") ? { bcc: env("OWNER_EMAIL"), replyTo: env("OWNER_EMAIL") } : {}),
    });
    return true;
  } catch (e) {
    await client.from("gift_cards").update({ card_sent_at: null }).eq("id", cardId);
    throw e;
  }
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** "📸 Léa Martin · jeu. 26 nov. à 17 h · Anglet, Biarritz, Bayonne" + Google Agenda event. Once per booking. */
export async function notifyOwnerOnce(bookingId: string, timezone: string) {
  if (!googleScriptConfigured()) return false;
  const client = db();
  const { data: b, error } = await client.from("bookings")
    .update({ owner_notified_at: new Date().toISOString() })
    .eq("id", bookingId).eq("status", "confirmed").is("owner_notified_at", null)
    .select("*, zone:travel_zones(label)").maybeSingle();
  if (error) throw error;
  if (!b) return false;
  const zone = (b as { zone?: { label?: string } | null }).zone?.label ?? "";
  const when = formatSlotFr(new Date(b.starts_at), timezone);
  const money = b.gift_card_id
    ? `Carte cadeau${b.balance_cents > 0 ? ` · déplacement à encaisser : ${euros(b.balance_cents)}` : ""}`
    : `Payé ${euros(b.paid_cents)}${b.balance_cents > 0 ? ` · à encaisser le jour J : ${euros(b.balance_cents)}` : " · rien à encaisser"}`;
  const lines = [
    `${b.customer_name} · ${b.customer_phone} · ${b.customer_email}`,
    `${b.offer_label} · ${b.participants} pers. · niveau ${b.surf_level}`,
    zone ? `Secteur : ${zone}` : "",
    money,
    b.club_discount_cents > 0 ? `Remise club : −${euros(b.club_discount_cents)} (vérifier la carte du club)` : "",
    b.notes ? `Note du client : « ${b.notes} »` : "",
    `WhatsApp : https://wa.me/${String(b.customer_phone).replace(/[^0-9]/g, "").replace(/^0/, "33")}`,
  ].filter(Boolean);
  try {
    await callGoogleScript({
      action: "booking",
      id: b.id,
      title: `📸 ${b.customer_name} · ${b.offer_label}`,
      start: b.starts_at, end: b.ends_at,
      location: zone,
      description: lines.join("\n"),
      subject: `📸 ${firstName(b.customer_name)} a réservé le ${when}${zone ? ` · ${zone.split(",")[0]}` : ""}`,
      body: lines.join("\n"),
    });
    return true;
  } catch (e) {
    await client.from("bookings").update({ owner_notified_at: null }).eq("id", bookingId);
    throw e;
  }
}

/** "🎁 Carte cadeau vendue" notification. Once per card. */
export async function notifyGiftSaleOnce(cardId: string) {
  if (!googleScriptConfigured()) return false;
  const client = db();
  const { data: c, error } = await client.from("gift_cards")
    .update({ owner_notified_at: new Date().toISOString() })
    .eq("id", cardId).eq("status", "active").is("owner_notified_at", null)
    .select("*").maybeSingle();
  if (error) throw error;
  if (!c) return false;
  try {
    await callGoogleScript({
      action: "notify",
      subject: `🎁 Carte cadeau vendue : ${euros(c.price_cents)} pour ${c.recipient_first_name}`,
      body: [`${c.offer_label} · code ${c.code}`, `Acheteur : ${c.buyer_email}`, c.expires_at ? `Valable jusqu’au ${formatGiftCardExpiry(new Date(c.expires_at))}` : ""].filter(Boolean).join("\n"),
    });
    return true;
  } catch (e) {
    await client.from("gift_cards").update({ owner_notified_at: null }).eq("id", cardId);
    throw e;
  }
}

// ---------------------------------------------------------------------------
// Stripe webhook processing (idempotent)
// ---------------------------------------------------------------------------
type CheckoutSession = {
  id: string; payment_status: string; payment_intent: string | null; amount_total: number | null;
  metadata: Record<string, string> | null;
};

export async function handleStripeEvent(event: { id: string; type: string; data: { object: CheckoutSession } }) {
  const s = await loadSettings();
  const session = event.data.object;
  const kind = session.metadata?.["kind"];
  const origin = siteOrigin();
  const client = db();

  const paid =
    (event.type === "checkout.session.completed" && session.payment_status === "paid") ||
    event.type === "checkout.session.async_payment_succeeded";
  const failed = event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed";

  if (kind === "booking") {
    if (paid) {
      const { data, error } = await client.rpc("confirm_booking_payment", {
        p_session_id: session.id, p_payment_intent: session.payment_intent, p_amount_cents: session.amount_total ?? 0,
      });
      if (error) throw new Error(error.message);
      const res = (Array.isArray(data) ? data[0] : data) as { booking: { id: string; status: string } };
      if (res.booking.status === "confirmed") {
        if (emailConfigured()) await sendBookingConfirmationOnce(res.booking.id, s.timezone);
        await notifyOwnerOnce(res.booking.id, s.timezone);
      }
      if (res.booking.status === "paid_conflict" && googleScriptConfigured()) {
        await callGoogleScript({ action: "notify", subject: "⚠️ Acompte payé sur un créneau déjà pris",
          body: `Le paiement ${session.id} est arrivé après l’expiration de la réservation et le créneau a été repris. Propose une autre date ou rembourse depuis Stripe.` }).catch(() => {});
      } else if (res.booking.status === "paid_conflict" && env("OWNER_EMAIL")) {
        await sendEmail({ to: env("OWNER_EMAIL"), subject: "⚠️ Acompte payé sur un créneau déjà pris",
          html: shell("Acompte payé après expiration", `<p>Le paiement ${esc(session.id)} est arrivé après l’expiration de la réservation et le créneau a été repris. Propose une autre date ou rembourse l’acompte depuis Stripe.</p>`) }).catch(() => {});
      }
    } else if (failed) {
      const { error } = await client.rpc("release_booking", { p_session_id: session.id });
      if (error) throw new Error(error.message);
    }
  } else if (kind === "gift_card") {
    if (paid) {
      const { data, error } = await client.rpc("activate_gift_card", { p_session_id: session.id, p_payment_intent: session.payment_intent });
      if (error) throw new Error(error.message);
      const res = (Array.isArray(data) ? data[0] : data) as { card: { id: string; status: string } };
      if (res.card.status === "active") {
        if (emailConfigured()) await sendGiftCardOnce(res.card.id, origin);
        await notifyGiftSaleOnce(res.card.id);
      }
    } else if (failed) {
      await client.from("gift_cards").update({ status: "cancelled" }).eq("stripe_session_id", session.id).eq("status", "pending_payment");
    }
  }
  // Log the event (the handlers above are already idempotent).
  await client.from("stripe_events").upsert({ id: event.id, type: event.type }, { onConflict: "id", ignoreDuplicates: true });
}

// ---------------------------------------------------------------------------
// Gift card redemption
// ---------------------------------------------------------------------------
export async function redeemGiftCard(input: Omit<BookingInput, "offerId" | "clubCode"> & { code: string }, s: BookingSettings) {
  const card = await giftCardByCode(input.code);
  if (!card || card.status === "pending_payment" || card.status === "cancelled") throw new Error("CODE_INVALID");
  if (card.status === "redeemed") throw new Error("CODE_ALREADY_USED");
  const offer = await loadOffer(card.offer_id);
  const duration = card.duration_minutes ?? offer?.durationMinutes;
  if (!duration) throw new Error("OFFER_NOT_CONFIGURED");
  await assertOfferedSlot(card.mode, duration, input.startsAt, s, input.zoneId);
  const { data: booking, error } = await db().rpc("redeem_gift_card", {
    p_code: input.code, p_starts_at: input.startsAt, p_name: input.name, p_email: input.email, p_phone: input.phone,
    p_participants: input.participants, p_level: input.level, p_notes: input.notes ?? null, p_zone_id: input.zoneId,
  });
  if (error) throw new Error(error.message);
  if (emailConfigured()) await sendBookingConfirmationOnce(booking.id, s.timezone).catch((e) => console.error(e));
  await notifyOwnerOnce(booking.id, s.timezone).catch((e) => console.error(e));
  return { startsAt: booking.starts_at as string, endsAt: booking.ends_at as string, label: booking.offer_label as string };
}

/** What the "Utiliser ma carte cadeau" page shows after the code is typed. */
export async function checkGiftCard(code: string) {
  const card = await giftCardByCode(code);
  if (!card || card.status === "pending_payment" || card.status === "cancelled") return { ok: false as const, error: "CODE_INVALID" };
  if (card.status === "redeemed") return { ok: false as const, error: "CODE_ALREADY_USED" };
  if (card.status === "expired" || (card.expires_at && Date.parse(card.expires_at) < Date.now())) return { ok: false as const, error: "CODE_EXPIRED" };
  const offer = await loadOffer(card.offer_id);
  const duration = card.duration_minutes ?? offer?.durationMinutes ?? null;
  return { ok: true as const, card: { ...giftCardView(card), modeKey: card.mode, durationMinutes: duration } };
}

/** Customer came back from Stripe without paying: free the slot now and close the checkout. */
export async function releaseAbandonedHold(manageToken: string) {
  const client = db();
  const { data, error } = await client.from("bookings").update({ status: "expired", hold_expires_at: null })
    .eq("manage_token", manageToken).eq("status", "held").select("stripe_session_id").maybeSingle();
  if (error) throw error;
  const sessionId = data?.stripe_session_id as string | undefined;
  if (sessionId && env("STRIPE_SECRET_KEY")) {
    // A closed checkout can no longer be paid, so the freed slot cannot be paid twice.
    await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}/expire`, {
      method: "POST", headers: { Authorization: `Bearer ${env("STRIPE_SECRET_KEY")}` },
    }).catch(() => undefined);
  }
  return !!data;
}
