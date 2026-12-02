import { useCallback, useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import {
  adminAddExtraSlot, adminAddRule, adminBlock, adminCancelWeather, adminDelete, adminGiftCard, adminOverview,
  adminReschedule, adminSaveOffer, adminSaveSettings, adminSaveZone, adminSetSpot,
} from "@/lib/booking/admin.functions";
import { euros } from "@/lib/booking/pricing";
import { formatSlotFr } from "@/lib/booking/time";
import { googleCalendarUrl } from "@/lib/booking/calendar";

type Overview = Awaited<ReturnType<typeof adminOverview>>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
const DAYS = ["", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const MODE = (m: string | null) => (m === "plage" ? "Plage" : m === "eau" ? "Eau" : "Plage + eau");
const STATUS: Record<string, string> = { confirmed: "Confirmée", held: "Paiement en cours", paid_conflict: "⚠️ Payée sur créneau pris", cancelled_weather: "Annulée météo",
  active: "Active", redeemed: "Utilisée", expired: "Expirée", cancelled: "Annulée" };
const cents = (v: string) => (v.trim() === "" ? null : Math.round(Number(v.replace(",", ".")) * 100));
const fromCents = (v: number | null) => (v == null ? "" : String(v / 100));

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="border-t border-border py-8"><h2 className="mb-4 font-display text-2xl">{title}</h2>{children}</section>;
}

export default function Admin() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [data, setData] = useState<Overview | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setToken(data.session?.access_token ?? null); setLoading(false); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setToken(s?.access_token ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const reload = useCallback(async () => {
    if (!token) return;
    try { setData(await adminOverview({ data: { token } })); setMsg(null); }
    catch { setMsg("Accès refusé : cette adresse n’est pas autorisée (ADMIN_EMAILS)."); setData(null); }
  }, [token]);
  useEffect(() => { reload(); }, [reload]);

  const run = async (p: Promise<{ ok: boolean; message?: string; url?: string; code?: string } | unknown>, ok = "Enregistré.") => {
    try {
      const r = (await p) as { ok?: boolean; message?: string; url?: string; code?: string };
      setMsg(r?.ok === false ? r.message ?? "Erreur." : r?.url ? `Lien de paiement : ${r.url}` : r?.code ? `Carte créée : ${r.code}` : ok);
      await reload();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Erreur."); }
  };

  if (loading) return <main className="p-10"><Loader2 className="animate-spin" /></main>;
  if (!token) {
    return (
      <main className="mx-auto max-w-md px-5 py-20">
        <h1 className="mb-6 font-display text-4xl">Espace Thom</h1>
        {sent ? <p>Lien de connexion envoyé à {email}. Ouvre-le sur cet appareil.</p> : (
          <form className="grid gap-3" onSubmit={async (e) => { e.preventDefault(); await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/admin`, shouldCreateUser: true } }); setSent(true); }}>
            <Label htmlFor="a-email">E-mail</Label><Input id="a-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit">Recevoir un lien de connexion</Button>
          </form>
        )}
      </main>
    );
  }
  if (!data) return <main className="mx-auto max-w-3xl px-5 py-20"><p>{msg ?? "Chargement…"}</p><Button variant="outline" className="mt-4" onClick={() => supabase.auth.signOut()}><LogOut /> Déconnexion</Button></main>;

  const s = data.settings as Row;
  return (
    <main className="mx-auto max-w-5xl px-5 py-10 text-sm">
      <div className="flex items-center justify-between"><h1 className="font-display text-4xl">Espace Thom</h1><Button variant="outline" onClick={() => supabase.auth.signOut()}><LogOut /> Déconnexion</Button></div>
      <p className="mt-2">Stripe : <b>{data.stripe === "test" ? "mode test" : data.stripe === "live" ? "paiements réels" : "non configuré"}</b> · E-mails : <b>{data.email ? "configurés" : "non configurés"}</b></p>
      {msg && <p role="status" className="mt-4 break-all rounded-lg bg-muted p-3">{msg}</p>}

      <Section title="Réservations à venir">
        {(data.bookings as Row[]).length === 0 && <p className="text-muted-foreground">Aucune réservation.</p>}
        <div className="grid gap-3">
          {(data.bookings as Row[]).map((b) => <BookingCard key={b.id} b={b} zone={(data.zones as Row[]).find((z) => z.id === b.zone_id)?.label} token={token} run={run} />)}
        </div>
      </Section>

      <Section title="Réglages">
        <SettingsForm s={s} onSave={(v) => run(adminSaveSettings({ data: { token, settings: v } }))} />
      </Section>

      <Section title="Formules (pack complet photos + vidéo)">
        <p className="mb-3 text-muted-foreground">Chaque séance est vendue en pack complet, sans option. Acompte égal au prix = payé en entier à la réservation (famille, groupes). Une formule ne s’affiche en ligne qu’une fois sa durée, son prix et son acompte renseignés et « Active » cochée. La carte cadeau à 180 € n’est pas en vente publique : crée-la ou envoie un lien de paiement plus bas.</p>
        <div className="grid gap-3">{(data.offers as Row[]).map((o) => <OfferRow key={o.id} o={o} onSave={(v) => run(adminSaveOffer({ data: { token, offer: v } }))} />)}</div>
      </Section>

      <Section title="Déplacement par secteur">
        <p className="mb-3 text-muted-foreground">Seul supplément possible. Ajouté au prix à la réservation ; avec une carte cadeau, il se règle le jour de la séance. Mets 0 pour l’offrir.</p>
        <div className="grid gap-2">{(data.zones as Row[]).map((z) => <ZoneRow key={z.id} z={z} onSave={(v) => run(adminSaveZone({ data: { token, zone: v } }))} />)}</div>
      </Section>

      <Section title="Disponibilités">
        <h3 className="mb-2 font-semibold">Créneaux habituels</h3>
        <ul className="mb-4 grid gap-1">{(data.rules as Row[]).map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-2">{DAYS[r.weekday]} {String(r.start_time).slice(0, 5)}–{String(r.end_time).slice(0, 5)} · toutes les {r.step_minutes} min · {MODE(r.mode)}{r.valid_from ? ` · du ${r.valid_from}` : ""}{r.valid_to ? ` au ${r.valid_to}` : ""}
            <Button size="sm" variant="ghost" onClick={() => run(adminDelete({ data: { token, table: "availability_rules", id: r.id } }), "Supprimé.")}>Supprimer</Button></li>))}</ul>
        <RuleForm onAdd={(rule) => run(adminAddRule({ data: { token, rule } }))} />
        <h3 className="mb-2 mt-8 font-semibold">Dates bloquées</h3>
        <ul className="mb-4 grid gap-1">{(data.blocked as Row[]).map((b) => (
          <li key={b.id} className="flex flex-wrap items-center gap-2">{formatSlotFr(new Date(b.starts_at))} → {formatSlotFr(new Date(b.ends_at))} · {MODE(b.mode)} {b.reason ? `· ${b.reason}` : ""}
            <Button size="sm" variant="ghost" onClick={() => run(adminDelete({ data: { token, table: "blocked_periods", id: b.id } }), "Supprimé.")}>Débloquer</Button></li>))}</ul>
        <BlockForm onAdd={(v) => run(adminBlock({ data: { token, ...v } }))} />
        <h3 className="mb-2 mt-8 font-semibold">Créneaux ajoutés (ex. séance dans l’eau un jour de bonnes conditions)</h3>
        <ul className="mb-4 grid gap-1">{(data.extra as Row[]).map((x) => (
          <li key={x.id} className="flex flex-wrap items-center gap-2">{formatSlotFr(new Date(x.starts_at))} · {MODE(x.mode)}
            <Button size="sm" variant="ghost" onClick={() => run(adminDelete({ data: { token, table: "extra_slots", id: x.id } }), "Supprimé.")}>Retirer</Button></li>))}</ul>
        <ExtraForm onAdd={(v) => run(adminAddExtraSlot({ data: { token, ...v } }))} />
      </Section>

      <Section title="Cartes cadeaux">
        <GiftForm offers={data.offers as Row[]} onSubmit={(v) => run(adminGiftCard({ data: { token, ...v, origin: window.location.origin } }))} />
        <ul className="mt-6 grid gap-1">{(data.cards as Row[]).map((c) => (
          <li key={c.id}><span className="font-mono">{c.code}</span> · {c.recipient_first_name} · {c.offer_label} · {euros(c.price_cents)} · {STATUS[c.status] ?? c.status}{c.expires_at ? ` · jusqu’au ${new Date(c.expires_at).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}` : ""}{c.issued_manually ? " · créée à la main" : ""}</li>))}</ul>
      </Section>
    </main>
  );
}

function BookingCard({ b, zone, token, run }: { b: Row; zone?: string; token: string; run: (p: Promise<unknown>, ok?: string) => Promise<void> }) {
  const calendar = googleCalendarUrl({
    title: `📸 ${b.customer_name} · ${b.offer_label}`,
    startsAt: b.starts_at, endsAt: b.ends_at,
    details: [`${b.customer_phone} · ${b.customer_email}`, `${b.participants} pers. · niveau ${b.surf_level}`,
      b.gift_card_id ? "Carte cadeau" : `Payé ${euros(b.paid_cents)}`, b.balance_cents > 0 ? `À encaisser : ${euros(b.balance_cents)}` : "Rien à encaisser",
      b.notes ? `« ${b.notes} »` : ""].filter(Boolean).join("\n"),
    location: zone ?? b.spot ?? "",
  });
  const [spot, setSpot] = useState(b.spot ?? "");
  const [date, setDate] = useState(""); const [time, setTime] = useState("");
  return (
    <div className="rounded-lg border p-4">
      <p className="font-semibold">{formatSlotFr(new Date(b.starts_at))} · {b.offer_label} · {STATUS[b.status] ?? b.status}</p>
      <p>{b.customer_name} · {b.customer_phone} · {b.customer_email} · {b.participants} pers. · {b.surf_level}{b.gift_card_id ? " · carte cadeau" : ` · payé ${euros(b.paid_cents)}`}{b.balance_cents > 0 ? ` · à encaisser ${euros(b.balance_cents)}` : ""}{b.travel_cents > 0 ? ` · dont déplacement ${euros(b.travel_cents)}` : ""}{b.club_discount_cents > 0 ? ` · remise club −${euros(b.club_discount_cents)}` : ""}</p>
      {b.notes && <p className="text-muted-foreground">« {b.notes} »</p>}
      {zone && <p>Secteur : <b>{zone}</b></p>}
      {b.status === "confirmed" && <a href={calendar} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-semibold text-primary underline">+ Ajouter à mon Google Agenda</a>}
      {b.status === "confirmed" && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <div><Label>Spot</Label><Input value={spot} onChange={(e) => setSpot(e.target.value)} className="h-9 w-44" /></div>
          <Button size="sm" variant="outline" onClick={() => run(adminSetSpot({ data: { token, bookingId: b.id, spot } }))}>Enregistrer le spot</Button>
          <div><Label>Nouvelle date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-9" /></div>
          <div><Label>Heure</Label><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-9" /></div>
          <Button size="sm" variant="outline" disabled={!date || !time} onClick={() => run(adminReschedule({ data: { token, bookingId: b.id, date, time, reason: "weather" } }), "Séance reportée (météo).")}>Reporter (météo)</Button>
          <Button size="sm" variant="ghost" onClick={() => run(adminCancelWeather({ data: { token, bookingId: b.id } }), "Annulée pour météo : créneau libéré, droit à la séance conservé.")}>Annuler météo sans date</Button>
        </div>
      )}
    </div>
  );
}

type SettingsValue = { online_booking_enabled: boolean; min_notice_hours: number; horizon_days: number; buffer_minutes: number; max_participants: number; gift_card_validity_basis: "booking" | "session"; club_name: string; club_discount_percent: number; club_code: string | null; zone_lock: "off" | "half_day" | "day"; half_day_split: string; group_travel_free: boolean };
function SettingsForm({ s, onSave }: { s: Row; onSave: (v: SettingsValue) => void }) {
  const [v, setV] = useState<SettingsValue>({ online_booking_enabled: !!s.online_booking_enabled, min_notice_hours: s.min_notice_hours, horizon_days: s.horizon_days, buffer_minutes: s.buffer_minutes, max_participants: s.max_participants, gift_card_validity_basis: s.gift_card_validity_basis, club_name: s.club_name ?? "Anglet Surf Club", club_discount_percent: s.club_discount_percent ?? 50, club_code: s.club_code ?? "", zone_lock: s.zone_lock ?? "half_day", half_day_split: String(s.half_day_split ?? "13:00").slice(0, 5), group_travel_free: s.group_travel_free ?? true });
  const num = (k: keyof SettingsValue) => (e: ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: Number(e.target.value) });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="flex items-center gap-2 sm:col-span-2"><input type="checkbox" checked={v.online_booking_enabled} onChange={(e) => setV({ ...v, online_booking_enabled: e.target.checked })} /> Réservation et cartes cadeaux en ligne ouvertes au public</label>
      <div><Label>Délai minimum avant une séance (heures)</Label><Input type="number" value={v.min_notice_hours} onChange={num("min_notice_hours")} /></div>
      <div><Label>Calendrier ouvert sur (jours)</Label><Input type="number" value={v.horizon_days} onChange={num("horizon_days")} /></div>
      <div><Label>Marge entre deux séances (minutes)</Label><Input type="number" value={v.buffer_minutes} onChange={num("buffer_minutes")} /></div>
      <div><Label>Participants maximum en ligne (si la formule n’en fixe pas)</Label><Input type="number" value={v.max_participants} onChange={num("max_participants")} /></div>
      <div className="sm:col-span-2"><Label>Validité de 12 mois des cartes cadeaux</Label>
        <select className="mt-1 h-10 w-full rounded-md border px-2" value={v.gift_card_validity_basis} onChange={(e) => setV({ ...v, gift_card_validity_basis: e.target.value as "booking" | "session" })}>
          <option value="booking">Le code doit être utilisé (créneau réservé) avant l’expiration</option>
          <option value="session">La séance elle-même doit avoir lieu avant l’expiration</option>
        </select></div>
      <h3 className="mt-4 font-semibold sm:col-span-2">Regroupement par secteur</h3>
      <div className="sm:col-span-2"><Label>Dès qu’une séance est réservée dans un secteur…</Label>
        <select className="mt-1 h-10 w-full rounded-md border px-2" value={v.zone_lock} onChange={(e) => setV({ ...v, zone_lock: e.target.value as SettingsValue["zone_lock"] })}>
          <option value="day">… la journée entière n’est proposée que dans ce secteur</option>
          <option value="half_day">… la demi-journée (matin ou après-midi) n’est proposée que dans ce secteur</option>
          <option value="off">… pas de regroupement</option>
        </select></div>
      <div><Label>Fin de matinée (demi-journée)</Label><Input type="time" value={v.half_day_split} onChange={(e) => setV({ ...v, half_day_split: e.target.value })} /></div>
      <label className="flex items-center gap-2 self-end"><input type="checkbox" checked={v.group_travel_free} onChange={(e) => setV({ ...v, group_travel_free: e.target.checked })} /> Déplacement offert quand je suis déjà dans le secteur</label>
      <h3 className="mt-4 font-semibold sm:col-span-2">Club partenaire</h3>
      <div><Label>Nom du club</Label><Input value={v.club_name} onChange={(e) => setV({ ...v, club_name: e.target.value })} /></div>
      <div><Label>Remise adhérents (%)</Label><Input type="number" value={v.club_discount_percent} onChange={num("club_discount_percent")} /></div>
      <div className="sm:col-span-2"><Label>Code adhérent (donné par le club ; vide = pas de remise en ligne)</Label><Input value={v.club_code ?? ""} onChange={(e) => setV({ ...v, club_code: e.target.value })} /></div>
      <Button className="sm:col-span-2 sm:w-fit" onClick={() => onSave({ ...v, club_code: v.club_code?.trim() || null })}>Enregistrer les réglages</Button>
    </div>
  );
}

function ZoneRow({ z, onSave }: { z: Row; onSave: (v: { id: string; label: string; supplement_cents: number; active: boolean }) => void }) {
  const [v, setV] = useState({ label: z.label as string, supplement: fromCents(z.supplement_cents), active: !!z.active });
  return (
    <div className="grid items-end gap-2 rounded-lg border p-3 sm:grid-cols-[3fr_1fr_auto]">
      <div><Label>Secteur</Label><Input value={v.label} onChange={(e) => setV({ ...v, label: e.target.value })} /></div>
      <div><Label>Supplément (€)</Label><Input inputMode="decimal" value={v.supplement} onChange={(e) => setV({ ...v, supplement: e.target.value })} /></div>
      <div className="flex gap-3">
        <label className="flex items-center gap-1"><input type="checkbox" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} /> Proposé</label>
        <Button size="sm" onClick={() => onSave({ id: z.id, label: v.label, supplement_cents: cents(v.supplement) ?? 0, active: v.active })}>OK</Button>
      </div>
    </div>
  );
}

function OfferRow({ o, onSave }: { o: Row; onSave: (v: { id: string; label: string; duration_minutes: number | null; price_cents: number | null; deposit_cents: number | null; extra_participant_cents: number; bookable: boolean; giftable: boolean; active: boolean }) => void }) {
  const [v, setV] = useState({ label: o.label, duration: o.duration_minutes ?? "", price: fromCents(o.price_cents), deposit: fromCents(o.deposit_cents), bookable: o.bookable, giftable: o.giftable, active: o.active });
  return (
    <div className="grid items-end gap-2 rounded-lg border p-3 sm:grid-cols-[2fr_repeat(3,1fr)_auto]">
      <div><Label>{o.id}{o.category ? ` · ${o.category}` : ""}</Label><Input value={v.label} onChange={(e) => setV({ ...v, label: e.target.value })} /></div>
      <div><Label>Durée (min)</Label><Input inputMode="numeric" value={v.duration} onChange={(e) => setV({ ...v, duration: e.target.value })} /></div>
      <div><Label>Prix (€)</Label><Input inputMode="decimal" value={v.price} onChange={(e) => setV({ ...v, price: e.target.value })} /></div>
      <div><Label>Acompte (€)</Label><Input inputMode="decimal" value={v.deposit} onChange={(e) => setV({ ...v, deposit: e.target.value })} /></div>
      <div className="flex flex-wrap gap-3">
        <label className="flex items-center gap-1"><input type="checkbox" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} /> Active</label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={v.bookable} onChange={(e) => setV({ ...v, bookable: e.target.checked })} /> Réservable</label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={v.giftable} onChange={(e) => setV({ ...v, giftable: e.target.checked })} /> Offrable</label>
        <Button size="sm" onClick={() => onSave({ id: o.id, label: v.label, duration_minutes: v.duration === "" ? null : Number(v.duration), price_cents: cents(v.price), deposit_cents: cents(v.deposit), extra_participant_cents: 0, bookable: v.bookable, giftable: v.giftable, active: v.active })}>OK</Button>
      </div>
    </div>
  );
}

function ModeSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <select className="h-10 rounded-md border px-2" value={value} onChange={(e) => onChange(e.target.value)}><option value="">Plage + eau</option><option value="plage">Plage</option><option value="eau">Eau</option></select>;
}

function RuleForm({ onAdd }: { onAdd: (r: { weekday: number; start_time: string; end_time: string; step_minutes: number; mode: "plage" | "eau" | null; valid_from: string | null; valid_to: string | null }) => void }) {
  const [v, setV] = useState({ weekday: 6, start: "08:00", end: "12:00", step: 60, mode: "", from: "", to: "" });
  return (
    <div className="flex flex-wrap items-end gap-2">
      <select className="h-10 rounded-md border px-2" value={v.weekday} onChange={(e) => setV({ ...v, weekday: Number(e.target.value) })}>{DAYS.slice(1).map((d, i) => <option key={d} value={i + 1}>{d}</option>)}</select>
      <div><Label>De</Label><Input type="time" value={v.start} onChange={(e) => setV({ ...v, start: e.target.value })} /></div>
      <div><Label>À</Label><Input type="time" value={v.end} onChange={(e) => setV({ ...v, end: e.target.value })} /></div>
      <div><Label>Toutes les (min)</Label><Input type="number" value={v.step} onChange={(e) => setV({ ...v, step: Number(e.target.value) })} className="w-24" /></div>
      <ModeSelect value={v.mode} onChange={(mode) => setV({ ...v, mode })} />
      <div><Label>Du (option)</Label><Input type="date" value={v.from} onChange={(e) => setV({ ...v, from: e.target.value })} /></div>
      <div><Label>Au (option)</Label><Input type="date" value={v.to} onChange={(e) => setV({ ...v, to: e.target.value })} /></div>
      <Button onClick={() => onAdd({ weekday: v.weekday, start_time: v.start, end_time: v.end, step_minutes: v.step, mode: (v.mode || null) as "plage" | "eau" | null, valid_from: v.from || null, valid_to: v.to || null })}>Ajouter</Button>
    </div>
  );
}

function BlockForm({ onAdd }: { onAdd: (v: { fromDate: string; fromTime?: string; toDate: string; toTime?: string; mode: "plage" | "eau" | null; reason?: string }) => void }) {
  const [v, setV] = useState({ fromDate: "", fromTime: "", toDate: "", toTime: "", mode: "", reason: "" });
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div><Label>Du</Label><Input type="date" value={v.fromDate} onChange={(e) => setV({ ...v, fromDate: e.target.value, toDate: v.toDate || e.target.value })} /></div>
      <div><Label>Heure (option)</Label><Input type="time" value={v.fromTime} onChange={(e) => setV({ ...v, fromTime: e.target.value })} /></div>
      <div><Label>Au</Label><Input type="date" value={v.toDate} onChange={(e) => setV({ ...v, toDate: e.target.value })} /></div>
      <div><Label>Heure (option)</Label><Input type="time" value={v.toTime} onChange={(e) => setV({ ...v, toTime: e.target.value })} /></div>
      <ModeSelect value={v.mode} onChange={(mode) => setV({ ...v, mode })} />
      <div><Label>Motif</Label><Input value={v.reason} onChange={(e) => setV({ ...v, reason: e.target.value })} /></div>
      <Button disabled={!v.fromDate || !v.toDate} onClick={() => onAdd({ fromDate: v.fromDate, toDate: v.toDate, mode: (v.mode || null) as "plage" | "eau" | null, ...(v.fromTime ? { fromTime: v.fromTime } : {}), ...(v.toTime ? { toTime: v.toTime } : {}), ...(v.reason ? { reason: v.reason } : {}) })}>Bloquer</Button>
    </div>
  );
}

function ExtraForm({ onAdd }: { onAdd: (v: { date: string; time: string; mode: "plage" | "eau" | null }) => void }) {
  const [v, setV] = useState({ date: "", time: "", mode: "eau" });
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div><Label>Date</Label><Input type="date" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} /></div>
      <div><Label>Heure</Label><Input type="time" value={v.time} onChange={(e) => setV({ ...v, time: e.target.value })} /></div>
      <ModeSelect value={v.mode} onChange={(mode) => setV({ ...v, mode })} />
      <Button disabled={!v.date || !v.time} onClick={() => onAdd({ date: v.date, time: v.time, mode: (v.mode || null) as "plage" | "eau" | null })}>Ajouter le créneau</Button>
    </div>
  );
}

function GiftForm({ offers, onSubmit }: { offers: Row[]; onSubmit: (v: { offerId: string; recipientFirstName: string; buyerEmail: string; action: "issue_paid" | "payment_link" }) => void }) {
  const [v, setV] = useState({ offerId: "cadeau-180-photos-video", recipient: "", email: "" });
  const ok = v.recipient.trim() && /\S+@\S+\.\S+/.test(v.email);
  return (
    <div className="flex flex-wrap items-end gap-2">
      <select className="h-10 rounded-md border px-2" value={v.offerId} onChange={(e) => setV({ ...v, offerId: e.target.value })}>
        {offers.filter((o) => o.giftable && o.price_cents != null).map((o) => <option key={o.id} value={o.id}>{o.label} · {euros(o.price_cents)}</option>)}
      </select>
      <div><Label>Prénom bénéficiaire</Label><Input value={v.recipient} onChange={(e) => setV({ ...v, recipient: e.target.value })} /></div>
      <div><Label>E-mail acheteur</Label><Input type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></div>
      <Button disabled={!ok} variant="outline" onClick={() => onSubmit({ offerId: v.offerId, recipientFirstName: v.recipient, buyerEmail: v.email, action: "payment_link" })}>Créer un lien de paiement</Button>
      <Button disabled={!ok} onClick={() => onSubmit({ offerId: v.offerId, recipientFirstName: v.recipient, buyerEmail: v.email, action: "issue_paid" })}>Déjà payée : créer la carte</Button>
    </div>
  );
}
