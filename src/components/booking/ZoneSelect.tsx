import { Label } from "@/components/ui/label";
import { euros, type TravelZone } from "@/lib/booking/pricing";

/** Area of the session: the only supplement ever charged (travel). */
export function ZoneSelect({ zones, value, onChange, hint }: { zones: TravelZone[]; value: string | null; onChange: (id: string) => void; hint?: string }) {
  return (
    <div>
      <Label htmlFor="zone">Secteur de la séance</Label>
      <select id="zone" value={value ?? ""} onChange={(e) => onChange(e.target.value)}
        className="mt-1 h-12 w-full rounded-xl border-2 border-border bg-background px-3 text-base focus:border-primary focus:outline-none">
        <option value="" disabled>Choisis ton secteur</option>
        {zones.map((z) => (
          <option key={z.id} value={z.id}>{z.label} · {z.supplementCents > 0 ? `déplacement +${euros(z.supplementCents)}` : "déplacement inclus"}</option>
        ))}
      </select>
      <p className="mt-1 text-sm text-muted-foreground">{hint ?? "Le spot exact se cale la veille selon la houle, le vent et la marée, dans ce secteur."}</p>
    </div>
  );
}
