import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface Customer { name: string; email: string; phone: string; participants: number; level: string; notes: string }
export const emptyCustomer: Customer = { name: "", email: "", phone: "", participants: 1, level: "", notes: "" };
export const LEVELS = ["débutant", "intermédiaire", "confirmé", "expert"] as const;

export function customerIsValid(c: Customer) {
  return c.name.trim().length >= 2 && /\S+@\S+\.\S+/.test(c.email) && c.phone.replace(/\D/g, "").length >= 6 && c.participants >= 1 && !!c.level;
}

export function CustomerFields({ value, onChange, maxParticipants }: { value: Customer; onChange: (c: Customer) => void; maxParticipants: number }) {
  const set = <K extends keyof Customer>(k: K, v: Customer[K]) => onChange({ ...value, [k]: v });
  const select = "flex h-11 w-full rounded-md border border-input bg-background px-3 text-base";
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><Label htmlFor="c-name">Prénom et nom</Label><Input id="c-name" autoComplete="name" required className="mt-1 h-11 text-base" value={value.name} onChange={(e) => set("name", e.target.value)} /></div>
      <div><Label htmlFor="c-email">E-mail</Label><Input id="c-email" type="email" autoComplete="email" required className="mt-1 h-11 text-base" value={value.email} onChange={(e) => set("email", e.target.value)} /></div>
      <div><Label htmlFor="c-phone">Téléphone</Label><Input id="c-phone" type="tel" autoComplete="tel" required className="mt-1 h-11 text-base" value={value.phone} onChange={(e) => set("phone", e.target.value)} /></div>
      <div>
        <Label htmlFor="c-part">Nombre de participants</Label>
        <select id="c-part" className={`${select} mt-1`} value={value.participants} onChange={(e) => set("participants", Number(e.target.value))}>
          {Array.from({ length: maxParticipants }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      <div>
        <Label htmlFor="c-level">Niveau de surf</Label>
        <select id="c-level" required className={`${select} mt-1`} value={value.level} onChange={(e) => set("level", e.target.value)}>
          <option value="" disabled>Choisir…</option>
          {LEVELS.map((l) => <option key={l} value={l}>{l[0]?.toUpperCase() + l.slice(1)}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2"><Label htmlFor="c-notes">Précisions (facultatif)</Label><Textarea id="c-notes" rows={3} className="mt-1 text-base" placeholder="Spot préféré, planche, ce que tu veux mettre en avant…" value={value.notes} onChange={(e) => set("notes", e.target.value)} /></div>
    </div>
  );
}
