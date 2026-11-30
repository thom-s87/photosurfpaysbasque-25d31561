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
export interface Busy { startsAt: string; blocksUntil: string }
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
}

export interface Slot { startsAt: string; time: string }
export interface DaySlots { date: string; slots: Slot[] }

const overlaps = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 && b0 < a1;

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

  const isFree = (start: number) => {
    const end = start + durMs;
    if (start < earliest) return false;
    if (blocked.some(([b0, b1]) => overlaps(start, end, b0, b1))) return false;
    if (busy.some(([b0, b1]) => overlaps(start, end + bufMs, b0, b1))) return false;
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
      .map((t) => ({ startsAt: new Date(t).toISOString(), time: localTime(new Date(t), tz) }));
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
