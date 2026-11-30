import assert from "node:assert/strict";
import { test } from "node:test";
import { generateSlots, isOfferedSlot } from "./slots.ts";
import { wallTimeToInstant, localTime, formatSlotFr } from "./time.ts";
import { quote, euros, durationLabel } from "./pricing.ts";
import { generateGiftCode, normalizeGiftCode, GIFT_CODE_PATTERN } from "./gift-code.ts";
import { bookingErrorMessage } from "./errors.ts";
import { verifyStripeSignature, signStripePayload } from "./stripe-signature.ts";

const rules = [
  { weekday: 6, startTime: "08:00", endTime: "12:00", stepMinutes: 60, mode: null },   // samedi, les deux modes
  { weekday: 6, startTime: "17:00", endTime: "20:00", stepMinutes: 90, mode: "eau" },   // samedi soir, eau seulement
];
const base = { durationMinutes: 60, bufferMinutes: 30, minNoticeHours: 24, blocked: [], busy: [], rules,
  now: new Date("2026-06-01T08:00:00Z") };

test("les créneaux sont à l’heure d’Anglet, été comme hiver", () => {
  assert.equal(wallTimeToInstant("2026-07-04", "08:00").toISOString(), "2026-07-04T06:00:00.000Z");
  assert.equal(wallTimeToInstant("2026-12-05", "08:00").toISOString(), "2026-12-05T07:00:00.000Z");
  // passage à l’heure d’été (29 mars 2026, 2 h -> 3 h)
  assert.equal(wallTimeToInstant("2026-03-29", "09:00").toISOString(), "2026-03-29T07:00:00.000Z");
  assert.equal(localTime(new Date("2026-07-04T06:00:00Z")), "08:00");
  assert.equal(formatSlotFr(new Date("2026-07-04T06:00:00Z")), "samedi 4 juillet 2026 à 08 h 00");
});

test("les règles plage et eau donnent des créneaux différents", () => {
  const [plage] = generateSlots({ ...base, mode: "plage", from: "2026-07-04", days: 1 });
  const [eau] = generateSlots({ ...base, mode: "eau", from: "2026-07-04", days: 1 });
  assert.deepEqual(plage.slots.map((s) => s.time), ["08:00", "09:00", "10:00", "11:00"]);
  assert.deepEqual(eau.slots.map((s) => s.time), ["08:00", "09:00", "10:00", "11:00", "17:00", "18:30"]);
  const [eau90] = generateSlots({ ...base, durationMinutes: 90, mode: "eau", from: "2026-07-04", days: 1 });
  assert.deepEqual(eau90.slots.map((s) => s.time), ["08:00", "09:00", "10:00", "17:00", "18:30"]);
});

test("un créneau réservé ou en cours de paiement bloque aussi la marge de déplacement", () => {
  const busy = [{ startsAt: "2026-07-04T07:00:00Z", blocksUntil: "2026-07-04T08:30:00Z" }]; // 09:00-10:00 + 30 min
  const [d] = generateSlots({ ...base, busy, mode: "plage", from: "2026-07-04", days: 1 });
  assert.deepEqual(d.slots.map((s) => s.time), ["11:00"]); // 08:00 finit à 09:00 + 30 min de marge : refusé
});

test("dates bloquées, délai de prévenance et jours sans règle", () => {
  const blocked = [{ startsAt: "2026-07-04T08:00:00Z", endsAt: "2026-07-04T09:30:00Z", mode: "plage" }];
  const [d] = generateSlots({ ...base, blocked, mode: "plage", from: "2026-07-04", days: 1 });
  assert.deepEqual(d.slots.map((s) => s.time), ["08:00", "09:00"]);
  const [e] = generateSlots({ ...base, blocked, mode: "eau", from: "2026-07-04", days: 1 });
  assert.equal(e.slots.length, 6); // le blocage plage ne touche pas l’eau
  const soon = generateSlots({ ...base, now: new Date("2026-07-03T07:30:00Z"), mode: "plage", from: "2026-07-04", days: 1 });
  assert.deepEqual(soon[0].slots.map((s) => s.time), ["10:00", "11:00"]);
  const [sun] = generateSlots({ ...base, mode: "plage", from: "2026-07-05", days: 1 });
  assert.equal(sun.slots.length, 0);
});

test("créneaux ajoutés à la main et vérification d’un créneau proposé", () => {
  const extraSlots = [{ startsAt: "2026-07-05T05:30:00Z", mode: "eau" }];
  const q = { ...base, extraSlots, mode: "eau", from: "2026-07-05", days: 1 };
  assert.deepEqual(generateSlots(q)[0].slots.map((s) => s.time), ["07:30"]);
  assert.equal(isOfferedSlot(q, "2026-07-05T05:30:00Z"), true);
  assert.equal(isOfferedSlot(q, "2026-07-05T06:00:00Z"), false);
  assert.equal(isOfferedSlot({ ...q, mode: "plage" }, "2026-07-05T05:30:00Z"), false);
});

test("prix total, acompte et solde", () => {
  const o = { id: "plage-photos", mode: "plage", deliverables: "photos", label: "x", durationMinutes: 60, priceCents: 12000,
    depositCents: 3600, extraParticipantCents: 3000, bookable: true, giftable: true, active: true };
  const pick = (q) => [q.priceCents, q.depositCents, q.balanceCents];
  // full pack, no per-person add-on
  assert.deepEqual(pick(quote(o)), [12000, 3600, 8400]);
  // travel supplement: 30 % deposit on the total (same as hold_booking)
  assert.deepEqual(pick(quote(o, { travelCents: 3000 })), [15000, 4500, 10500]);
  // club -50 % on the session only
  const c = quote(o, { travelCents: 500, clubPercent: 50 });
  assert.deepEqual([c.clubDiscountCents, ...pick(c)], [6000, 6500, 1950, 4550]);
  // family / groups: paid in full
  const fam = quote({ ...o, priceCents: 29000, depositCents: 29000 }, { travelCents: 1000 });
  assert.deepEqual([fam.full, ...pick(fam)], [true, 30000, 30000, 0]);
  assert.throws(() => quote({ ...o, priceCents: null }));
  const sp = (x) => x.replace(/\s/g, " ");
  assert.equal(sp(euros(3600)), "36 €");
  assert.equal(sp(euros(3650)), "36,50 €");
  assert.equal(durationLabel(90), "1 h 30");
});

test("codes de carte cadeau uniques et lisibles", () => {
  const codes = new Set(Array.from({ length: 2000 }, () => generateGiftCode()));
  assert.equal(codes.size, 2000);
  for (const c of codes) assert.match(c, GIFT_CODE_PATTERN);
  assert.equal(normalizeGiftCode(" pspb abcd efgh "), "PSPB-ABCD-EFGH");
  assert.equal(normalizeGiftCode("abcd-efgh"), "PSPB-ABCD-EFGH");
});

test("messages d’erreur clairs pour le client", () => {
  assert.match(bookingErrorMessage(new Error("ERROR: SLOT_TAKEN")), /vient d’être réservé/);
  assert.match(bookingErrorMessage({ message: "CODE_EXPIRED" }), /expiré/);
  assert.match(bookingErrorMessage({ message: "CODE_ALREADY_USED" }), /déjà été utilisé/);
  assert.match(bookingErrorMessage(new Error("boom")), /WhatsApp/);
});

test("signature des notifications Stripe", async () => {
  const payload = '{"id":"evt_1","type":"checkout.session.completed"}';
  const t = 1_800_000_000;
  const header = await signStripePayload(payload, "whsec_test", t);
  assert.equal(await verifyStripeSignature(payload, header, "whsec_test", 300, t + 10), true);
  assert.equal(await verifyStripeSignature(payload + " ", header, "whsec_test", 300, t + 10), false);
  assert.equal(await verifyStripeSignature(payload, header, "autre", 300, t + 10), false);
  assert.equal(await verifyStripeSignature(payload, header, "whsec_test", 300, t + 1000), false);
  assert.equal(await verifyStripeSignature(payload, null, "whsec_test"), false);
});

import { googleCalendarUrl } from "./calendar.ts";
test("lien Google Agenda pré-rempli", () => {
  const u = new URL(googleCalendarUrl({ title: "Séance surf", startsAt: "2026-12-05T08:00:00.000Z", endsAt: "2026-12-05T09:00:00.000Z", location: "Anglet" }));
  assert.equal(u.hostname, "calendar.google.com");
  assert.equal(u.searchParams.get("action"), "TEMPLATE");
  assert.equal(u.searchParams.get("dates"), "20261205T080000Z/20261205T090000Z");
  assert.equal(u.searchParams.get("text"), "Séance surf");
  assert.equal(u.searchParams.get("location"), "Anglet");
});

import { zonePeriod } from "./slots.ts";
test("regroupement par secteur : la journée ou la demi-journée suit le premier secteur réservé", () => {
  // Hossegor réservé à 8 h le samedi 4 juillet (06:00Z)
  const busy = [{ startsAt: "2026-07-04T06:00:00Z", blocksUntil: "2026-07-04T07:30:00Z", zoneId: "hossegor" }];
  const day = { ...base, mode: "eau", from: "2026-07-04", days: 1, busy, zoneLock: "day" };
  const hossegor = generateSlots({ ...day, zoneId: "hossegor" })[0].slots;
  const anglet = generateSlots({ ...day, zoneId: "anglet" })[0].slots;
  assert.ok(hossegor.length > 0 && hossegor.every((s) => s.grouped), "Hossegor : journée proposée, déplacement groupé");
  assert.equal(anglet.length, 0, "Anglet : journée prise par Hossegor");
  // demi-journée : l'après-midi reste libre pour Anglet
  const half = generateSlots({ ...day, zoneLock: "half_day", zoneId: "anglet" })[0].slots;
  assert.ok(half.length > 0 && half.every((s) => s.time >= "13:00" && !s.grouped));
  // sans regroupement, ou sans secteur choisi : comme avant
  assert.ok(generateSlots({ ...day, zoneLock: "off", zoneId: "anglet" })[0].slots.some((s) => s.time === "09:00" || s.time === "10:00"));
  assert.equal(zonePeriod("2026-07-04T06:00:00Z", "half_day"), "2026-07-04 am");
  assert.equal(zonePeriod("2026-07-04T15:00:00Z", "half_day"), "2026-07-04 pm");
  assert.equal(zonePeriod("2026-07-04T15:00:00Z", "day"), "2026-07-04");
});

import { PRICE_GRID } from "./grid.ts";
import { readFileSync } from "node:fs";
test("la grille affichée sur le site = les formules de la base", () => {
  const sql = readFileSync(new URL("../../../supabase/migrations/20261130100000_reservation_cartes_cadeaux.sql", import.meta.url), "utf8");
  for (const r of PRICE_GRID) {
    const m = new RegExp(`\\('${r.id}',\\s*'${r.category}',[^\\n]*?'${r.mode}',[^\\n]*?,\\s*(\\d+),\\s*(\\d+),\\s*(\\d+),`).exec(sql);
    assert.ok(m, r.id);
    assert.equal(Number(m[1]), r.durationMinutes, `${r.id} durée`);
    assert.equal(Number(m[2]), r.priceCents, `${r.id} prix`);
  }
});
