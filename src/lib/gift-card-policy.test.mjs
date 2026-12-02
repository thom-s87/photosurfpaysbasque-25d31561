import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import {
  giftCardExpiresAt, canRescheduleGiftCard, canRefundGiftCard, giftCardOffer, giftCardPolicy,
  committedGiftCardOffer, formatGiftCardExpiry, giftCardUsableFor,
} from "./gift-card-policy.ts";

test("la carte cadeau actuelle coûte 120 euros pour une heure, photos incluses", () => {
  assert.equal(giftCardOffer.priceCents, 12000);
  assert.equal(giftCardOffer.currency, "EUR");
  assert.equal(giftCardOffer.durationMinutes, 60);
  assert.equal(giftCardOffer.allDigitalPhotosIncluded, true);
  assert.equal(giftCardOffer.videoIncluded, true);
});

test("l’engagement à 180 euros avec vidéo est respecté", () => {
  assert.equal(committedGiftCardOffer.priceCents, 18000);
  assert.equal(committedGiftCardOffer.deliverables, "photos_video");
  assert.equal(committedGiftCardOffer.videoIncluded, true);
});

test("la carte cadeau est valable douze mois calendaires à l’heure d’Anglet", () => {
  assert.equal(giftCardPolicy.validityMonths, 12);
  // 26 octobre 2026 15 h 25 à Anglet (UTC+1 après le changement d’heure) -> 26 octobre 2027 15 h 25 (UTC+2)
  assert.equal(giftCardExpiresAt(new Date("2026-10-26T14:25:00Z")).toISOString(), "2027-10-26T13:25:00.000Z");
  // 29 février -> 28 février l’année suivante
  assert.equal(giftCardExpiresAt(new Date("2028-02-29T10:00:00Z")).toISOString(), "2029-02-28T10:00:00.000Z");
  // achat juste avant minuit heure locale : la date locale est conservée
  assert.equal(formatGiftCardExpiry(giftCardExpiresAt(new Date("2026-12-31T23:30:00Z"))), "1 janvier 2028");
});

test("la date d’expiration écrite sur la carte est exacte", () => {
  assert.equal(formatGiftCardExpiry(new Date("2027-11-30T10:00:00Z")), "30 novembre 2027");
});

test("validité : réservation avant expiration ou séance avant expiration", () => {
  const exp = new Date("2027-06-01T10:00:00Z");
  const now = new Date("2027-05-20T10:00:00Z");
  const later = new Date("2027-06-15T08:00:00Z");
  assert.equal(giftCardPolicy.validityBasis, "booking");
  assert.equal(giftCardUsableFor(exp, now, later, "booking"), true);
  assert.equal(giftCardUsableFor(exp, now, later, "session"), false);
  assert.equal(giftCardUsableFor(exp, new Date("2027-06-02T10:00:00Z"), later, "booking"), false);
});

test("un seul report à la demande du client, reports météo illimités", () => {
  assert.equal(canRescheduleGiftCard(0), true);
  assert.equal(canRescheduleGiftCard(1), false);
  assert.equal(canRescheduleGiftCard(-1), false);
  assert.equal(canRescheduleGiftCard(5, "weather"), true);
  assert.equal(giftCardPolicy.weatherGraceDays, 90);
});

test("la carte n’est pas remboursable hors droits légaux", () => {
  assert.equal(canRefundGiftCard(false), false);
  assert.equal(canRefundGiftCard(true), true);
});

test("la base de données reprend les mêmes conditions", () => {
  const dir = new URL("../../supabase/migrations/", import.meta.url);
  const file = readdirSync(dir).find((f) => f.endsWith("_reservation_cartes_cadeaux.sql"));
  const sql = readFileSync(new URL(file, dir), "utf8");
  assert.match(sql, new RegExp(`gift_card_validity_months integer not null default ${giftCardPolicy.validityMonths}`));
  assert.match(sql, new RegExp(`gift_card_validity_basis text not null default '${giftCardPolicy.validityBasis}'`));
  assert.match(sql, new RegExp(`weather_grace_days integer not null default ${giftCardPolicy.weatherGraceDays}`));
  assert.match(sql, new RegExp(`timezone text not null default '${giftCardPolicy.timezone}'`));
  assert.match(sql, /'cadeau-180-photos-video', 'sportif', 'Carte cadeau 180 €', 'plage', 'photos_video', 'Carte cadeau 180 € · Photos \+ vidéo', 18000/);
});
