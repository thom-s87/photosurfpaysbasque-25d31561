// Thom's back office (/admin). Every call carries the Supabase Auth access
// token; the server checks it and that the e-mail is listed in ADMIN_EMAILS.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const token = z.string().min(20).max(4000);
const mode = z.enum(["plage", "eau"]).nullable();

async function requireAdmin(accessToken: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.getUser(accessToken);
  const email = data.user?.email?.toLowerCase();
  const allowed = (process.env["ADMIN_EMAILS"] ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (error || !email || !data.user?.email_confirmed_at || !allowed.includes(email)) throw new Error("FORBIDDEN");
  const { db } = await import("./booking.server");
  return db();
}

const check = <T,>(r: { data: T; error: { message: string } | null }) => {
  if (r.error) throw new Error(r.error.message);
  return r.data;
};

export const adminOverview = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    const { stripeMode, emailConfigured } = await import("./booking.server");
    const since = new Date(Date.now() - 7 * 86400_000).toISOString();
    const [settings, offers, rules, blocked, extra, bookings, cards, zones] = await Promise.all([
      db.from("booking_settings").select("*").eq("id", 1).single(),
      db.from("offers").select("*").order("sort"),
      db.from("availability_rules").select("*").order("weekday").order("start_time"),
      db.from("blocked_periods").select("*").gt("ends_at", new Date().toISOString()).order("starts_at"),
      db.from("extra_slots").select("*").gt("starts_at", new Date().toISOString()).order("starts_at"),
      db.from("bookings").select("*").gt("starts_at", since).in("status", ["confirmed", "held", "paid_conflict", "cancelled_weather"]).order("starts_at"),
      db.from("gift_cards").select("*").neq("status", "pending_payment").order("created_at", { ascending: false }).limit(100),
      db.from("travel_zones").select("*").order("sort"),
    ]);
    return {
      stripe: stripeMode(), email: emailConfigured(),
      settings: check(settings), offers: check(offers), rules: check(rules), blocked: check(blocked),
      extra: check(extra), bookings: check(bookings), cards: check(cards), zones: check(zones),
    };
  });

export const adminSaveSettings = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, settings: z.object({
    online_booking_enabled: z.boolean(), min_notice_hours: z.number().int().min(0).max(240),
    horizon_days: z.number().int().min(7).max(365), buffer_minutes: z.number().int().min(0).max(240),
    max_participants: z.number().int().min(1).max(20), gift_card_validity_basis: z.enum(["booking", "session"]),
    club_name: z.string().trim().min(2).max(60), club_discount_percent: z.number().int().min(0).max(90),
    club_code: z.string().trim().max(40).nullable(),
    zone_lock: z.enum(["off", "half_day", "day"]), half_day_split: z.string().regex(/^\d{2}:\d{2}$/),
    group_travel_free: z.boolean(),
  }) }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    check(await db.from("booking_settings").update({ ...data.settings, club_code: data.settings.club_code || null, updated_at: new Date().toISOString() }).eq("id", 1));
    return { ok: true };
  });

export const adminSaveOffer = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, offer: z.object({
    id: z.string().max(60), label: z.string().trim().min(3).max(80),
    duration_minutes: z.number().int().min(15).max(480).nullable(),
    price_cents: z.number().int().min(0).max(500000).nullable(),
    deposit_cents: z.number().int().min(0).max(500000).nullable(),
    extra_participant_cents: z.number().int().min(0).max(100000),
    bookable: z.boolean(), giftable: z.boolean(), active: z.boolean(),
  }) }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    const { id, ...rest } = data.offer;
    const r = await db.from("offers").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", id);
    if (r.error) return { ok: false, message: r.error.message.includes("active_offer_is_configured")
      ? "Renseigne la durée, le prix et l’acompte avant d’activer la formule."
      : r.error.message.includes("deposit_not_above_price") ? "L’acompte ne peut pas dépasser le prix." : r.error.message };
    return { ok: true };
  });

export const adminAddRule = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, rule: z.object({
    weekday: z.number().int().min(1).max(7), start_time: z.string().regex(/^\d{2}:\d{2}$/), end_time: z.string().regex(/^\d{2}:\d{2}$/),
    step_minutes: z.number().int().min(15).max(240), mode,
    valid_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(), valid_to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  }) }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    check(await db.from("availability_rules").insert(data.rule));
    return { ok: true };
  });

/** Blocks [from, to] in Anglet local time (whole days when no time is given). */
export const adminBlock = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, fromDate: z.string(), fromTime: z.string().optional(), toDate: z.string(), toTime: z.string().optional(), mode, reason: z.string().max(120).optional() }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    const { wallTimeToInstant, addDays } = await import("./time");
    const startsAt = wallTimeToInstant(data.fromDate, data.fromTime || "00:00");
    const endsAt = data.toTime ? wallTimeToInstant(data.toDate, data.toTime) : wallTimeToInstant(addDays(data.toDate, 1), "00:00");
    check(await db.from("blocked_periods").insert({ starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString(), mode: data.mode, reason: data.reason ?? null }));
    return { ok: true };
  });

export const adminAddExtraSlot = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, date: z.string(), time: z.string(), mode }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    const { wallTimeToInstant } = await import("./time");
    check(await db.from("extra_slots").insert({ starts_at: wallTimeToInstant(data.date, data.time).toISOString(), mode: data.mode }));
    return { ok: true };
  });

export const adminDelete = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, table: z.enum(["availability_rules", "blocked_periods", "extra_slots"]), id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    check(await db.from(data.table).delete().eq("id", data.id));
    return { ok: true };
  });

export const adminSetSpot = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, bookingId: z.string().uuid(), spot: z.string().max(80) }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    check(await db.from("bookings").update({ spot: data.spot }).eq("id", data.bookingId));
    return { ok: true };
  });

export const adminReschedule = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, bookingId: z.string().uuid(), date: z.string(), time: z.string(), reason: z.enum(["weather", "customer"]) }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    const { wallTimeToInstant } = await import("./time");
    const { bookingErrorMessage } = await import("./errors");
    const r = await db.rpc("reschedule_booking", { p_booking_id: data.bookingId, p_new_starts_at: wallTimeToInstant(data.date, data.time).toISOString(), p_reason: data.reason });
    return r.error ? { ok: false, message: bookingErrorMessage(r.error) } : { ok: true };
  });

export const adminCancelWeather = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, bookingId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    check(await db.rpc("cancel_for_weather", { p_booking_id: data.bookingId }));
    return { ok: true };
  });
export const adminSaveZone = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, zone: z.object({
    id: z.string().max(60), label: z.string().trim().min(2).max(80),
    supplement_cents: z.number().int().min(0).max(50000), active: z.boolean(),
  }) }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    const { id, ...rest } = data.zone;
    check(await db.from("travel_zones").update(rest).eq("id", id));
    return { ok: true };
  });

/** Gift card paid outside the site (or the 180 € commitment): issue it now, or create a payment link. */
export const adminGiftCard = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token, offerId: z.string().max(60), recipientFirstName: z.string().trim().min(1).max(40),
    buyerEmail: z.string().trim().email(), action: z.enum(["issue_paid", "payment_link"]), origin: z.string().max(200).optional() }).parse(d))
  .handler(async ({ data }) => {
    const db = await requireAdmin(data.token);
    const s = await import("./booking.server");
    if (data.action === "payment_link") {
      return { ok: true, url: (await s.startGiftCardCheckout(data, { admin: true })).url };
    }
    const offer = await s.loadOffer(data.offerId);
    if (!offer || offer.priceCents == null) return { ok: false, message: "Formule sans prix." };
    const { generateGiftCode } = await import("./gift-code");
    const { giftCardExpiresAt } = await import("../gift-card-policy");
    const settings = await s.loadSettings();
    const now = new Date();
    const card = check(await db.from("gift_cards").insert({
      code: generateGiftCode(), offer_id: offer.id, mode: offer.mode, deliverables: offer.deliverables === "au_choix" ? "photos_video" : offer.deliverables, offer_label: offer.label,
      duration_minutes: offer.durationMinutes, price_cents: offer.priceCents, recipient_first_name: data.recipientFirstName,
      buyer_email: data.buyerEmail.toLowerCase(), status: "active", purchased_at: now.toISOString(),
      expires_at: giftCardExpiresAt(now, settings.giftCardValidityMonths).toISOString(), issued_manually: true,
    }).select("id, code").single()) as { id: string; code: string };
    if (s.emailConfigured()) await s.sendGiftCardOnce(card.id, s.siteOrigin(data.origin));
    return { ok: true, code: card.code };
  });
