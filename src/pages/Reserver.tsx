import { useEffect, useMemo, useState } from "react";
import { Loader2, Lock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingShell, Step, SummaryRow } from "@/components/booking/BookingShell";
import { ChoiceCards } from "@/components/booking/ChoiceCards";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { CustomerFields, customerIsValid, emptyCustomer, type Customer } from "@/components/booking/CustomerFields";
import { useCatalog } from "@/components/booking/useCatalog";
import { useBookingPreview } from "@/lib/booking/launch";
import { releaseHold, startBooking } from "@/lib/booking/booking.functions";
import { DELIVERABLES_LABEL, MODE_LABEL, durationLabel, euros, quote, type Deliverables } from "@/lib/booking/pricing";
import type { Mode } from "@/lib/booking/slots";
import { formatSlotFr } from "@/lib/booking/time";
import { WHATSAPP_URL } from "@/lib/contact";

const DELIVERABLES: Deliverables[] = ["photos", "video", "photos_video"];

export default function Reserver() {
  const apercu = useBookingPreview();
  const catalog = useCatalog(apercu);
  const [mode, setMode] = useState<Mode | null>(null);
  const [deliverables, setDeliverables] = useState<Deliverables | null>(null);
  const [startsAt, setStartsAt] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [cancelled, setCancelled] = useState(false);
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("annule");
    if (!token) return;
    setCancelled(true);
    if (/^[0-9a-f-]{36}$/.test(token)) releaseHold({ data: { token } }).catch(() => undefined).finally(() => setRefreshKey((k) => k + 1));
  }, []);

  const offers = useMemo(() => (catalog?.offers ?? []).filter((o) => o.bookable), [catalog]);
  const offer = offers.find((o) => o.mode === mode && o.deliverables === deliverables) ?? null;
  const q = offer ? quote(offer, customer.participants) : null;

  if (!catalog) return <BookingShell kicker="Réservation" title="Réserver une session"><p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Chargement…</p></BookingShell>;
  if (!catalog.open || offers.length === 0) {
    return (
      <BookingShell kicker="Réservation" title="Réserver une session" intro="La réservation en ligne ouvre très bientôt. En attendant, écris-moi sur WhatsApp : je te réponds vite avec les créneaux et les conditions de mer.">
        <Button asChild size="lg" className="rounded-full bg-gradient-sunset text-foreground"><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><MessageCircle /> Réserver sur WhatsApp</a></Button>
      </BookingShell>
    );
  }

  const modes = (["plage", "eau"] as Mode[]).filter((m) => offers.some((o) => o.mode === m));
  const submit = async () => {
    if (!offer || !startsAt || !customerIsValid(customer)) return;
    setBusy(true); setError(null);
    const r = await startBooking({ data: {
      offerId: offer.id, startsAt, name: customer.name, email: customer.email, phone: customer.phone,
      participants: customer.participants, level: customer.level as "débutant", notes: customer.notes || undefined,
      origin: window.location.origin, apercu,
    } }).catch(() => ({ ok: false as const, code: null, message: "Une erreur est survenue. Réessaie ou écris-moi sur WhatsApp." }));
    if (r.ok) { window.location.assign(r.url); return; }
    setBusy(false); setError(r.message);
    if (r.code === "SLOT_TAKEN" || r.code === "SLOT_BLOCKED" || r.code === "SLOT_NOT_OFFERED") { setStartsAt(null); setRefreshKey((k) => k + 1); }
  };

  return (
    <BookingShell kicker="Réservation directe" title="Réserver une session" testMode={catalog.testMode}
      intro={<p>Choisis ta prise de vue, tes livrables et ton créneau. Tu paies l’acompte en ligne, le solde se règle le jour de la séance.</p>}>
      {cancelled && <p className="mb-6 rounded-lg bg-muted p-4 text-sm">Paiement annulé : ton créneau a été libéré. Tu peux en choisir un autre.</p>}

      <Step n={1} title="Mode de prise de vue">
        <ChoiceCards name="mode" legend="Où je te photographie" value={mode} onChange={(m) => { setMode(m); setStartsAt(null); if (deliverables && !offers.some((o) => o.mode === m && o.deliverables === deliverables)) setDeliverables(null); }}
          choices={[
            { value: "plage", title: MODE_LABEL.plage, hint: "Au téléobjectif depuis le sable.", disabled: !modes.includes("plage") },
            { value: "eau", title: MODE_LABEL.eau, hint: "Au caisson, à côté de toi. Selon les conditions de mer.", disabled: !modes.includes("eau") },
          ]} />
      </Step>

      <Step n={2} title="Livrables">
        <ChoiceCards name="deliverables" legend="Ce que tu reçois" columns={3} value={deliverables} onChange={(d) => { setDeliverables(d); setStartsAt(null); }}
          choices={DELIVERABLES.map((d) => ({ value: d, title: DELIVERABLES_LABEL[d], disabled: !mode || !offers.some((o) => o.mode === mode && o.deliverables === d) }))} />
        {mode === "eau" && <p className="mt-3 text-sm text-muted-foreground">Dans l’eau, la réalisation dépend des conditions de mer. Je te confirme le spot la veille ; si la mer ne le permet pas, on décale sans frais.</p>}
        {q && (
          <dl className="mt-6 rounded-xl border-2 border-foreground/80 bg-card p-5">
            <SummaryRow label="Durée" value={durationLabel(q.durationMinutes)} />
            <SummaryRow label={`Prix total${customer.participants > 1 ? ` (${customer.participants} participants)` : ""}`} value={euros(q.priceCents)} />
            <SummaryRow label="Acompte à payer maintenant" value={euros(q.depositCents)} strong />
            <SummaryRow label="Solde le jour de la séance" value={euros(q.balanceCents)} />
          </dl>
        )}
      </Step>

      <Step n={3} title="Créneau">
        {offer && mode ? (
          <SlotPicker mode={mode} durationMinutes={offer.durationMinutes ?? 60} apercu={apercu} value={startsAt} onChange={setStartsAt} refreshKey={refreshKey} />
        ) : <p className="text-muted-foreground">Choisis d’abord le mode et les livrables.</p>}
      </Step>

      <Step n={4} title="Tes coordonnées">
        <CustomerFields value={customer} onChange={setCustomer} maxParticipants={catalog.maxParticipants} />
      </Step>

      <section className="border-t border-border pt-8" aria-label="Paiement">
        {startsAt && q && <p className="mb-4 font-semibold">{formatSlotFr(new Date(startsAt))} · {offer?.label}</p>}
        {error && <p role="alert" className="mb-4 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}
        <Button size="lg" disabled={!offer || !startsAt || !customerIsValid(customer) || busy} onClick={submit}
          className="h-auto min-h-12 w-full rounded-full bg-gradient-sunset px-8 py-3 text-base font-semibold text-foreground hover:opacity-90 sm:w-auto">
          {busy ? <Loader2 className="animate-spin" /> : <Lock />} {q ? `Payer l’acompte de ${euros(q.depositCents)}` : "Payer l’acompte"}
        </Button>
        <p className="mt-3 text-sm text-muted-foreground">Paiement sécurisé par Stripe. Le créneau t’est réservé pendant le paiement ; la réservation est confirmée par e-mail dès que l’acompte est validé.</p>
      </section>
    </BookingShell>
  );
}
