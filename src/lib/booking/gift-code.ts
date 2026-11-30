// Unambiguous alphabet: no 0/O, 1/I/L.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/** PSPB-XXXX-XXXX, 8 random characters (~39 bits). */
export function generateGiftCode(randomBytes: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const out: string[] = [];
  while (out.length < 8) {
    for (const b of randomBytes(16)) {
      if (b >= 248) continue; // 248 = 8 * 31: avoid modulo bias
      out.push(ALPHABET[b % ALPHABET.length] as string);
      if (out.length === 8) break;
    }
  }
  return `PSPB-${out.slice(0, 4).join("")}-${out.slice(4).join("")}`;
}

/** Accepts lower case, spaces and missing dashes: "pspb aaaa bbbb". */
export function normalizeGiftCode(input: string): string {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const body = raw.startsWith("PSPB") ? raw.slice(4) : raw;
  if (body.length !== 8) return input.trim().toUpperCase();
  return `PSPB-${body.slice(0, 4)}-${body.slice(4)}`;
}

export const GIFT_CODE_PATTERN = /^PSPB-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/;
