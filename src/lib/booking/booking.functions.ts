// Server functions called by the booking and gift card pages.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const mode = z.enum(["plage", "eau"]);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const customer = {
  startsAt: z.string().datetime(),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(6).max(30),
  participants: z.number().int().min(1).max(20),
  level: z.enum(["débutant", "intermédiaire", "confirmé", "expert"]),
  notes: z.string().trim().max(600).optional(),
  origin: z.string().max(200).optional(),
};

/** Offers + public settings. `apercu` shows the booking in test mode before go-live. */
export const getBookingCatalog = createServerFn({ method: "GET" })
  .inputValidator((d: { apercu?: boolean } | undefined) => z.object({ apercu: z.boolean().optional() }).parse(d ?? {}))
  .handler(async ({ data }) => {
    const { loadOffers, loadSettings, loadZones, stripeMode } = await import("./booking.server");
    try {
      const [offers, s, zones] = await Promise.all([loadOffers(), loadSettings(), loadZones()]);
      const testMode = stripeMode() === "test";
      return {
        available: true,
        open: s.onlineBookingEnabled || (data.apercu === true && testMode),
        testMode,
        maxParticipants: s.maxParticipants,
        giftCardValidityMonths: s.giftCardValidityMonths,
        offers: offers.filter((o) => o.active),
        zones,
        club: s.club,
        groupTravelFree: s.groupTravelFree,
      };
    } catch (e) {
      console.error(e);
      return { available: false, open: false, testMode: false, maxParticipants: 3, giftCardValidityMonths: 12, offers: [], zones: [], club: { name: "Anglet Surf Club", discountPercent: 50, enabled: false }, groupTravelFree: true };
    }
  });

async function assertOpen(apercu: boolean | undefined) {
  const { loadSettings, stripeMode } = await import("./booking.server");
  const s = await loadSettings();
  if (!s.onlineBookingEnabled && !(apercu && stripeMode() === "test")) throw new Error("BOOKING_DISABLED");
  return s;
}

const fail = async (e: unknown) => {
  const { bookingErrorCode, bookingErrorMessage } = await import("./errors");
  console.error(e);
  return { ok: false as const, code: bookingErrorCode(e), message: bookingErrorMessage(e) };
};

export const getAvailability = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({
    mode, durationMinutes: z.number().int().min(15).max(480), from: isoDate.nullable(), days: z.number().int().min(1).max(62),
    zoneId: z.string().max(60).nullable().optional(), apercu: z.boolean().optional(),
  }).parse(d))
  .handler(async ({ data }) => {
    try {
      const s = await assertOpen(data.apercu);
      const { availability } = await import("./booking.server");
      return { ok: true as const, days: await availability(data.mode, data.durationMinutes, data.from, data.days, s, data.zoneId ?? null), timezone: s.timezone };
    } catch (e) { return fail(e); }
  });

const zoneId = z.string().min(1).max(60);

export const startBooking = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ offerId: z.string().max(60), zoneId, clubCode: z.string().trim().max(40).optional(), apercu: z.boolean().optional(), ...customer }).parse(d))
  .handler(async ({ data }) => {
    try {
      const s = await assertOpen(data.apercu);
      const { startDepositCheckout } = await import("./booking.server");
      return { ok: true as const, url: (await startDepositCheckout(data, s)).url };
    } catch (e) { return fail(e); }
  });

export const getBookingResult = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ sessionId: z.string().startsWith("cs_").max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { bookingBySession } = await import("./booking.server");
    return bookingBySession(data.sessionId);
  });

export const startGiftCard = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    offerId: z.string().max(60), recipientFirstName: z.string().trim().min(1).max(40),
    buyerEmail: z.string().trim().email().max(160), origin: z.string().max(200).optional(), apercu: z.boolean().optional(),
    clubCode: z.string().trim().max(40).optional(),
  }).parse(d))
  .handler(async ({ data }) => {
    try {
      await assertOpen(data.apercu);
      const { startGiftCardCheckout } = await import("./booking.server");
      return { ok: true as const, url: (await startGiftCardCheckout(data)).url };
    } catch (e) { return fail(e); }
  });

export const getGiftCardResult = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ sessionId: z.string().startsWith("cs_").max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { giftCardBySession } = await import("./booking.server");
    return giftCardBySession(data.sessionId);
  });

export const checkGiftCode = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ code: z.string().max(40), apercu: z.boolean().optional() }).parse(d))
  .handler(async ({ data }) => {
    try {
      await assertOpen(data.apercu);
      const { normalizeGiftCode } = await import("./gift-code");
      const { checkGiftCard } = await import("./booking.server");
      const r = await checkGiftCard(normalizeGiftCode(data.code));
      if (!r.ok) return fail(new Error(r.error));
      return r;
    } catch (e) { return fail(e); }
  });

export const redeemGiftCode = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ code: z.string().max(40), zoneId, apercu: z.boolean().optional(), ...customer }).parse(d))
  .handler(async ({ data }) => {
    try {
      const s = await assertOpen(data.apercu);
      const { normalizeGiftCode } = await import("./gift-code");
      const { redeemGiftCard } = await import("./booking.server");
      return { ok: true as const, ...(await redeemGiftCard({ ...data, code: normalizeGiftCode(data.code) }, s)) };
    } catch (e) { return fail(e); }
  });

export const releaseHold = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { releaseAbandonedHold } = await import("./booking.server");
    return { released: await releaseAbandonedHold(data.token) };
  });
