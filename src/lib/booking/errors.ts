// Database error codes raised by the booking functions -> customer messages.
const MESSAGES: Record<string, string> = {
  SLOT_TAKEN: "Ce créneau vient d’être réservé. Choisis-en un autre.",
  SLOT_BLOCKED: "Ce créneau n’est plus disponible. Choisis-en un autre.",
  SLOT_TOO_SOON: "Ce créneau est trop proche. Choisis une date plus lointaine ou écris-moi sur WhatsApp.",
  SLOT_NOT_OFFERED: "Ce créneau n’est pas proposé. Choisis un créneau du calendrier.",
  OFFER_UNAVAILABLE: "Cette formule n’est pas encore disponible en ligne.",
  OFFER_NOT_CONFIGURED: "Cette formule n’est pas encore disponible en ligne.",
  PARTICIPANTS_OUT_OF_RANGE: "Nombre de participants non pris en charge en ligne. Écris-moi sur WhatsApp.",
  CODE_INVALID: "Ce code n’existe pas. Vérifie-le ou écris-moi sur WhatsApp.",
  CODE_ALREADY_USED: "Ce code a déjà été utilisé pour une séance.",
  CODE_EXPIRED: "Ce code a expiré.",
  SESSION_AFTER_EXPIRY: "La séance doit avoir lieu avant la date d’expiration de la carte. Choisis une date plus proche.",
  ZONE_PERIOD_TAKEN: "Ce jour-là, je suis déjà en séance dans un autre secteur. Choisis une autre date.",
  ZONE_UNAVAILABLE: "Choisis le secteur de ta séance dans la liste.",
  CLUB_CODE_INVALID: "Ce code adhérent n’est pas reconnu. Vérifie-le auprès du club ou laisse le champ vide.",
  BOOKING_DISABLED: "La réservation en ligne n’est pas encore ouverte. Écris-moi sur WhatsApp.",
};

export function bookingErrorCode(error: unknown): string | null {
  const text = error instanceof Error ? error.message : typeof error === "object" && error && "message" in error ? String((error as { message: unknown }).message) : String(error);
  const code = Object.keys(MESSAGES).find((k) => text.includes(k));
  return code ?? null;
}

export function bookingErrorMessage(error: unknown): string {
  const code = bookingErrorCode(error);
  return code ? (MESSAGES[code] as string) : "Une erreur est survenue. Réessaie ou écris-moi sur WhatsApp.";
}
