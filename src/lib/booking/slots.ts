import { addDays, isoWeekday, localDate, localTime, minutesOf, timeOf, wallTimeToInstant, BOOKING_TIMEZONE } from "./time.ts";

export type Mode = "plage" | "eau";

export interface AvailabilityRule {
  weekday: number;          // ISO 1..7
  startTime: string;        // "09:00"
  endTime: string;          // "12:00"
  stepMinutes: number;
  mode: Mode | null;        // null = both modes
  validFrom?: string | null;
  validTo?: string | null;
  active?: boolean;
}
export interface Period { startsAt: string; endsAt: string; mode?: Mode | null }
export interface Busy { startsAt: string; blocksUntil: string; zoneId?: string | null }

/**
 * Geographic grouping: once a session is booked in a sector, the rest of the
 * day (or half-day) is only offered in that same sector, so Thom never has to
 * cross the coast between two sessions.
 */
export type ZoneLock = "off" | "half_day" | "day";
export interface ExtraSlot { startsAt: string; mode: Mode | null }

export interface SlotQuery {
  mode: Mode;
  durationMinutes: number;
  bufferMinutes: number;
  from: string;             // first local date "YYYY-MM-DD"
  days: number;
  now: Date;
  minNoticeHours: number;
  rules: AvailabilityRule[];
  blocked: Period[];
  busy: Busy[];
  extraSlots?: ExtraSlot[];
  timezone?: string;
  /** Sector chosen by the customer; with zoneLock, other sectors' days are hidden. */
  zoneId?: string | null;
  zoneLock?: ZoneLock;
  /** Local time splitting morning and afternoon for "half_day", e.g. "13:00". */
  halfDaySplit?: string;
}

/** grouped: Thom is already in this sector during that day / half-day. */
export interface Slot { startsAt: string; time: string; grouped?: boolean }
export interface DaySlots { date: string; slots: Slot[] }

const overlaps = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 && b0 < a1;

/** Day or half-day a session belongs to (by its start, Anglet time). Same as zone_period() in the database. */
export function zonePeriod(startsAt: string | number | Date, lock: ZoneLock, split = "13:00", tz: string = BOOKING_TIMEZONE): string {
  const d = new Date(startsAt);
  const date = localDate(d, tz);
  if (lock !== "half_day") return date;
  return `${date} ${minutesOf(localTime(d, tz)) < minutesOf(split) ? "am" : "pm"}`;
}

/**
 * Free slots per local day. Mirrors the database rules: a slot is free when
 * [start, end + buffer) does not overlap any held/confirmed booking, and
 * [start, end) does not overlap a blocked period for that mode.
 */
export function generateSlots(q: SlotQuery): DaySlots[] {
  const tz = q.timezone ?? BOOKING_TIMEZONE;
  const earliest = q.now.getTime() + q.minNoticeHours * 3600_000;
  const durMs = q.durationMinutes * 60_000;
  const bufMs = q.bufferMinutes * 60_000;
  const blocked = q.blocked
    .filter((b) => !b.mode || b.mode === q.mode)
    .map((b) => [Date.parse(b.startsAt), Date.parse(b.endsAt)] as const);
  const busy = q.busy.map((b) => [Date.parse(b.startsAt), Date.parse(b.blocksUntil)] as const);
  const lock: ZoneLock = q.zoneId ? q.zoneLock ?? "off" : "off";
  const split = q.halfDaySplit ?? "13:00";
  // sectors already booked per period
  const zonesByPeriod = new Map<string, Set<string>>();
  if (lock !== "off") {
    for (const b of q.busy) {
      if (!b.zoneId) continue;
      const k = zonePeriod(b.startsAt, lock, split, tz);
      if (!zonesByPeriod.has(k)) zonesByPeriod.set(k, new Set());
      zonesByPeriod.get(k)!.add(b.zoneId);
    }
  }
  const zoneState = (start: number): "free" | "grouped" | "other" => {
    if (lock === "off") return "free";
    const zones = zonesByPeriod.get(zonePeriod(start, lock, split, tz));
    if (!zones || zones.size === 0) return "free";
    return zones.has(q.zoneId as string) ? "grouped" : "other";
  };

  const isFree = (start: number) => {
    const end = start + durMs;
    if (start < earliest) return false;
    if (blocked.some(([b0, b1]) => overlaps(start, end, b0, b1))) return false;
    if (busy.some(([b0, b1]) => overlaps(start, end + bufMs, b0, b1))) return false;
    if (zoneState(start) === "other") return false;
    return true;
  };

  const out: DaySlots[] = [];
  for (let i = 0; i < q.days; i++) {
    const date = addDays(q.from, i);
    const wd = isoWeekday(date);
    const starts = new Set<number>();
    for (const r of q.rules) {
      if (r.active === false || r.weekday !== wd) continue;
      if (r.mode && r.mode !== q.mode) continue;
      if (r.validFrom && date < r.validFrom) continue;
      if (r.validTo && date > r.validTo) continue;
      const end = minutesOf(r.endTime);
      for (let t = minutesOf(r.startTime); t + q.durationMinutes <= end; t += r.stepMinutes) {
        starts.add(wallTimeToInstant(date, timeOf(t), tz).getTime());
      }
    }
    for (const x of q.extraSlots ?? []) {
      if (x.mode && x.mode !== q.mode) continue;
      const t = Date.parse(x.startsAt);
      if (localDate(new Date(t), tz) === date) starts.add(t);
    }
    const slots = [...starts].sort((a, b) => a - b).filter(isFree)
      .map((t) => ({ startsAt: new Date(t).toISOString(), time: localTime(new Date(t), tz), ...(zoneState(t) === "grouped" ? { grouped: true } : {}) }));
    out.push({ date, slots });
  }
  return out;
}

/** True when `startsAt` is one of the slots offered for that day. */
export function isOfferedSlot(q: SlotQuery, startsAt: string): boolean {
  const day = localDate(new Date(startsAt), q.timezone ?? BOOKING_TIMEZONE);
  const [res] = generateSlots({ ...q, from: day, days: 1 });
  return !!res?.slots.some((s) => Date.parse(s.startsAt) === Date.parse(startsAt));
}
