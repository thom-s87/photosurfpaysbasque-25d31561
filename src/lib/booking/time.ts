// Time-zone helpers without dependencies (works in the browser, Node and Workers).
export const BOOKING_TIMEZONE = "Europe/Paris";

export function zonedParts(date: Date, timeZone: string = BOOKING_TIMEZONE) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day"), h: get("hour"), mi: get("minute"), s: get("second") };
}

/** UTC instant of a wall-clock time ("2026-07-14", "09:30") in the given zone. */
export function wallTimeToInstant(date: string, time: string, timeZone: string = BOOKING_TIMEZONE): Date {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const [h, mi] = time.split(":").map(Number) as [number, number];
  const target = Date.UTC(y, m - 1, d, h, mi, 0);
  let guess = target;
  for (let i = 0; i < 3; i++) {
    const p = zonedParts(new Date(guess), timeZone);
    const diff = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - target;
    if (diff === 0) break;
    guess -= diff;
  }
  return new Date(guess);
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar date "YYYY-MM-DD" of an instant. */
export function localDate(date: Date, timeZone: string = BOOKING_TIMEZONE): string {
  const p = zonedParts(date, timeZone);
  return `${p.y}-${pad(p.m)}-${pad(p.d)}`;
}

/** Local time "HH:MM" of an instant. */
export function localTime(date: Date, timeZone: string = BOOKING_TIMEZONE): string {
  const p = zonedParts(date, timeZone);
  return `${pad(p.h)}:${pad(p.mi)}`;
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** ISO weekday of a calendar date: 1 = Monday … 7 = Sunday. */
export function isoWeekday(date: string): number {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return wd === 0 ? 7 : wd;
}

export function minutesOf(time: string): number {
  const [h, mi] = time.split(":").map(Number) as [number, number];
  return h * 60 + mi;
}

export function timeOf(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

/** "samedi 14 juin à 09:30" in Anglet time. */
export function formatSlotFr(date: Date, timeZone: string = BOOKING_TIMEZONE): string {
  const day = new Intl.DateTimeFormat("fr-FR", { timeZone, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);
  return `${day} à ${localTime(date, timeZone).replace(":", " h ")}`;
}
