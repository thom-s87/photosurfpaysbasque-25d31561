import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getAvailability } from "@/lib/booking/booking.functions";
import type { DaySlots, Mode } from "@/lib/booking/slots";

const WEEKDAYS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
const monthLabel = (y: number, m: number) =>
  new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
const dayLabel = (date: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

/** Month calendar of real free slots, in Anglet time. */
export function SlotPicker({ mode, durationMinutes, apercu, value, onChange, refreshKey = 0, zoneId = null, groupedLabel }: {
  mode: Mode; durationMinutes: number; apercu: boolean; value: string | null;
  /** grouped: Thom is already in this sector that day (travel offered). */
  onChange: (startsAt: string | null, grouped?: boolean) => void; refreshKey?: number;
  zoneId?: string | null; groupedLabel?: string;
}) {
  const [days, setDays] = useState<DaySlots[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [cursor, setCursor] = useState<{ y: number; m: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setDays(null); setError(null);
    getAvailability({ data: { mode, durationMinutes, from: null, days: 62, zoneId, apercu } })
      .then((r) => {
        if (cancelled) return;
        if (!r.ok) { setError(r.message); return; }
        setDays(r.days);
        const first = r.days.find((d) => d.slots.length > 0) ?? r.days[0];
        if (first) {
          const [y, m] = first.date.split("-").map(Number) as [number, number];
          setCursor((c) => c ?? { y, m });
          setSelectedDate((d) => (d && r.days.some((x) => x.date === d && x.slots.length) ? d : first.slots.length ? first.date : null));
        }
      })
      .catch(() => !cancelled && setError("Impossible de charger le calendrier. Réessaie dans un instant."));
    return () => { cancelled = true; };
  }, [mode, durationMinutes, apercu, refreshKey, zoneId]);

  const byDate = useMemo(() => new Map((days ?? []).map((d) => [d.date, d.slots])), [days]);

  if (error) return <p role="alert" className="rounded-lg bg-destructive/10 p-4 text-sm text-destructive">{error}</p>;
  if (!days || !cursor) return <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" aria-hidden="true" /> Chargement des créneaux…</p>;

  const firstDow = (new Date(Date.UTC(cursor.y, cursor.m - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(cursor.y, cursor.m, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array(firstDow).fill(null)];
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${cursor.y}-${String(cursor.m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  const months = [...new Set(days.map((d) => d.date.slice(0, 7)))];
  const key = `${cursor.y}-${String(cursor.m).padStart(2, "0")}`;
  const idx = months.indexOf(key);
  const move = (delta: number) => {
    const target = months[idx + delta];
    if (!target) return;
    const [y, m] = target.split("-").map(Number) as [number, number];
    setCursor({ y, m });
  };
  const slots = selectedDate ? byDate.get(selectedDate) ?? [] : [];
  const anySlot = days.some((d) => d.slots.length > 0);

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,320px)_1fr]">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <Button type="button" variant="ghost" size="icon" onClick={() => move(-1)} disabled={idx <= 0} aria-label="Mois précédent"><ChevronLeft /></Button>
          <p className="font-semibold capitalize">{monthLabel(cursor.y, cursor.m)}</p>
          <Button type="button" variant="ghost" size="icon" onClick={() => move(1)} disabled={idx < 0 || idx >= months.length - 1} aria-label="Mois suivant"><ChevronRight /></Button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">{WEEKDAYS.map((w) => <span key={w}>{w}</span>)}</div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((date, i) => {
            if (!date) return <span key={`e${i}`} />;
            const free = (byDate.get(date)?.length ?? 0) > 0;
            const grouped = !!groupedLabel && (byDate.get(date) ?? []).some((s) => s.grouped);
            const sel = date === selectedDate;
            return (
              <button key={date} type="button" disabled={!free} onClick={() => { setSelectedDate(date); onChange(null); }}
                aria-pressed={sel} aria-label={`${dayLabel(date)}${free ? ", créneaux disponibles" : ", complet ou fermé"}`}
                className={cn("relative aspect-square rounded-lg text-sm font-medium transition-colors",
                  sel ? "bg-primary text-primary-foreground" : free ? "bg-primary/10 text-foreground hover:bg-primary/25" : "text-muted-foreground/40")}>
                {Number(date.slice(8))}
                {grouped && <span aria-hidden="true" className="absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-golden ring-1 ring-foreground" />}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Horaires à l’heure d’Anglet (France).</p>
        {groupedLabel && days.some((d) => d.slots.some((s) => s.grouped)) && <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><span className="inline-block size-2 rounded-full bg-golden ring-1 ring-foreground" /> Je suis déjà dans ton secteur ce jour-là : {groupedLabel.toLowerCase()}.</p>}
      </div>
      <div>
        {!anySlot && <p className="text-muted-foreground">Aucun créneau libre pour le moment. Écris-moi sur WhatsApp, je te trouve une date.</p>}
        {selectedDate && (
          <>
            <p className="mb-3 font-semibold capitalize">{dayLabel(selectedDate)}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Heures disponibles">
              {slots.map((s) => (
                <button key={s.startsAt} type="button" onClick={() => onChange(s.startsAt, !!s.grouped)} aria-pressed={value === s.startsAt}
                  className={cn("min-h-11 rounded-full border-2 px-5 text-base font-semibold transition-colors",
                    value === s.startsAt ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary")}>
                  {s.time.replace(":", " h ")}
                  {groupedLabel && s.grouped && <span className="block text-[11px] font-medium leading-tight">{groupedLabel}</span>}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
