import { useState } from "react";
import { CalendarPlus, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { googleCalendarUrl } from "@/lib/booking/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookingShell, Step, SummaryRow } from "@/components/booking/BookingShell";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { ZoneSelect } from "@/components/booking/ZoneSelect";
import { euros } from "@/lib/booking/pricing";
import { CustomerFields, customerIsValid, emptyCustomer, type Customer } from "@/components/booking/CustomerFields";
import { useCatalog } from "@/components/booking/useCatalog";
import { useBookingPreview } from "@/lib/booking/launch";
import { checkGiftCode, redeemGiftCode } from "@/lib/booking/booking.functions";
import { formatSlotFr } from "@/lib/booking/time";
import type { Mode } from "@/lib/booking/slots";
import { WHATSAPP_URL } from "@/lib/contact";

type Card = { code: string; prestation: string; recipient: string; mode: string; deliverables: string; duration: string | null; expiresLabel: string | null; modeKey: Mode; durationMinutes: number | null };

export default function UtiliserCarteCadeau() {
  const apercu = useBookingPreview();
  const catalog = useCatalog(apercu);
  const [code, setCode] = useState("");
  const [card, setCard] = useState<Card | null>(null);
  const [startsAt, setStartsAt] = useState<string | null>(null);
  const [zoneId, setZoneId] = useState<string | null>(null);
  const [grouped, setGrouped] = useState(false);
  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ startsAt: string; endsAt: string; label: string; travelCents: number } | null>(null);
  const zone = (catalog?.zones ?? []).find((z) => z.id === zoneId) ?? null;
  const travelDue = zone && !(grouped && (catalog?.groupTravelFree ?? true)) ? zone.supplementCents : 0;
  const [refreshKey, setRefreshKey] = useState(0);

  if (catalog && !catalog.open) {
    return (
      <BookingShell kicker="Carte cadeau" title="Utiliser ma carte cadeau" intro="Pour l’instant, envoie-moi ton code sur WhatsApp et on cale la date ensemble.">
        <Button asChild size="lg" className="rounded-full bg-gradient-sunset text-foreground"><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><MessageCircle /> Envoyer mon code</a></Button>
      </BookingShell>
    );
  }

  const check = async () => {
    setBusy(true); setError(null); setCard(null);
    const r = await checkGiftCode({ data: { code, apercu } }).catch(() => ({ ok: false as const, code: null, message: "Une erreur est survenue." }));
    setBusy(false);
    if (r.ok && "card" in r) setCard(r.card as Card); else setError(r.message);
  };
  const confirm = async () => {
    if (!card || !startsAt || !zoneId) return;
    setBusy(true); setError(null);
    const r = await redeemGiftCode({ data: { code: card.code, zoneId, startsAt, name: customer.name, email: customer.email, phone: customer.phone,
      participants: customer.participants, level: customer.level as "débutant", notes: customer.notes || undefined, origin: window.location.origin, apercu } })
      .catch(() => ({ ok: false as const, code: null, message: "Une erreur est survenue." }));
    setBusy(false);
    if (r.ok && "startsAt" in r) { setDone({ startsAt: r.startsAt, endsAt: r.endsAt, label: r.label, travelCents: travelDue }); return; }
    setError(r.message);
    if (r.code === "SLOT_TAKEN" || r.code === "SLOT_BLOCKED" || r.code === "SLOT_NOT_OFFERED" || r.code === "ZONE_PERIOD_TAKEN") { setStartsAt(null); setRefreshKey((k) => k + 1); }
  };

  if (done) {
    return (
      <BookingShell kicker="Carte cadeau" title="C’est réservé !">
        <p className="mb-4 flex items-center gap-2 text-lg font-semibold"><CheckCircle2 className="text-green-600" /> {done.label}</p>
        <p className="text-lg">{formatSlotFr(new Date(done.startsAt))} (heure d’Anglet).</p>
        <p className="mt-4 text-muted-foreground">{done.travelCents > 0 ? `La séance est réglée par la carte cadeau ; seul le déplacement (${euros(done.travelCents)}) se règle le jour J.` : "Rien à payer : la séance est réglée par la carte cadeau."} Je te confirme le spot la veille selon les conditions.</p>
        <a href={googleCalendarUrl({ title: `Séance photo PhotoSurfPaysBasque · ${done.label}`, startsAt: done.startsAt, endsAt: done.endsAt, details: "Séance offerte par carte cadeau. Spot confirmé la veille. Questions : WhatsApp 06 95 34 91 87.", location: zone ? `${zone.label} (spot confirmé la veille)` : "Spot confirmé la veille" })} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-foreground bg-golden px-6 py-3 font-semibold text-foreground shadow-[3px_3px_0_hsl(var(--foreground))] hover:opacity-90"><CalendarPlus className="size-5" /> Ajouter à Google Agenda</a>
      </BookingShell>
    );
  }

  return (
    <BookingShell kicker="Carte cadeau" title="Utiliser ma carte cadeau" testMode={catalog?.testMode}
      intro={<p>Saisis ton code, puis choisis ton créneau dans le calendrier. Le pack photos + vidéo est déjà payé ; seul un déplacement hors Anglet, Biarritz et Bayonne se règle le jour J.</p>}>
      <Step n={1} title="Ton code">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1"><Label htmlFor="gc-code">Code de la carte (ex. PSPB-AB12-CD34)</Label>
            <Input id="gc-code" className="mt-1 h-12 font-mono text-lg uppercase tracking-wider" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" /></div>
          <Button size="lg" className="h-12 rounded-full" onClick={check} disabled={busy || code.trim().length < 8}>{busy && !card ? <Loader2 className="animate-spin" /> : null} Vérifier</Button>
        </div>
        {error && !card && <p role="alert" className="mt-4 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}
        {card && (
          <dl className="mt-6 rounded-xl border-2 border-foreground/80 bg-card p-5">
            <SummaryRow label="Pour" value={card.recipient} />
            <SummaryRow label="Prestation" value={card.prestation} />
            {card.clubMember && <SummaryRow label="Tarif" value="Adhérent club · carte du club à présenter le jour J" />}
            <SummaryRow label="Prise de vue" value={card.mode} />
            <SummaryRow label="Livrables" value={card.deliverables} />
            {card.duration && <SummaryRow label="Durée" value={card.duration} />}
            <SummaryRow label="Valable jusqu’au" value={card.expiresLabel} />
            <SummaryRow label="À payer" value={travelDue > 0 ? `${euros(travelDue)} de déplacement, le jour J` : "0 € (déjà réglé)"} strong />
          </dl>
        )}
      </Step>
      {card && (
        <>
          <Step n={2} title="Secteur et créneau">
            <div className="mb-6"><ZoneSelect zones={catalog?.zones ?? []} value={zoneId} onChange={(z) => { setZoneId(z); setStartsAt(null); setGrouped(false); }} /></div>
            {!zoneId ? <p className="text-muted-foreground">Choisis d’abord le secteur.</p> : card.durationMinutes ? <SlotPicker mode={card.modeKey} durationMinutes={card.durationMinutes} apercu={apercu} value={startsAt} onChange={(v, g) => { setStartsAt(v); setGrouped(!!g); }} refreshKey={refreshKey} zoneId={zoneId}
              groupedLabel={(catalog?.groupTravelFree ?? true) && (zone?.supplementCents ?? 0) > 0 ? "Déplacement offert" : undefined} />
              : <p className="text-muted-foreground">Cette carte se réserve avec moi directement : écris-moi sur WhatsApp.</p>}
          </Step>
          <Step n={3} title="Tes coordonnées">
            <CustomerFields value={customer} onChange={setCustomer} maxParticipants={(catalog?.offers ?? []).find((o) => o.label === card.prestation)?.maxParticipants ?? catalog?.maxParticipants ?? 3} />
          </Step>
          <section className="border-t border-border pt-8">
            {error && <p role="alert" className="mb-4 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}
            <Button size="lg" disabled={!startsAt || !zoneId || !customerIsValid(customer) || busy} onClick={confirm} className="h-auto min-h-12 w-full rounded-full bg-gradient-sunset px-8 py-3 text-base font-semibold text-foreground hover:opacity-90 sm:w-auto">
              {busy ? <Loader2 className="animate-spin" /> : null} Confirmer ma séance
            </Button>
            <p className="mt-3 text-sm text-muted-foreground">Le code est marqué comme utilisé à la confirmation. En cas de mauvaise météo, on décale et tu gardes ton droit à la séance.</p>
          </section>
        </>
      )}
    </BookingShell>
  );
}
