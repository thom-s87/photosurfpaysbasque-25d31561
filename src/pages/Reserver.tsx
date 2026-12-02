import { useEffect, useMemo, useState } from "react";
import { Loader2, Lock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingShell, Step, SummaryRow } from "@/components/booking/BookingShell";
import { ChoiceCards } from "@/components/booking/ChoiceCards";
import { ZoneSelect } from "@/components/booking/ZoneSelect";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { CustomerFields, customerIsValid, emptyCustomer, type Customer } from "@/components/booking/CustomerFields";
import { useCatalog } from "@/components/booking/useCatalog";
import { useBookingPreview } from "@/lib/booking/launch";
import { releaseHold, startBooking } from "@/lib/booking/booking.functions";
import { CATEGORY_LABEL, MODE_LABEL, PACK_LABEL, durationLabel, euros, quote, type Category } from "@/lib/booking/pricing";
import type { Mode } from "@/lib/booking/slots";
import { formatSlotFr } from "@/lib/booking/time";
import { WHATSAPP_URL } from "@/lib/contact";

const CATEGORIES: Category[] = ["sportif", "famille", "groupes"];

export default function Reserver() {
  const apercu = useBookingPreview();
  const catalog = useCatalog(apercu);
  const [session, setSession] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [zoneId, setZoneId] = useState<string | null>(null);
  const [clubCode, setClubCode] = useState("");
  const [startsAt, setStartsAt] = useState<string | null>(null);
  const [grouped, setGrouped] = useState(false);
  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [cancelled, setCancelled] = useState(false);
  const [focusCat, setFocusCat] = useState<Category | null>(null);
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("categorie");
    if (c && (CATEGORIES as string[]).includes(c)) setFocusCat(c as Category);
  }, []);
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("annule");
    if (!token) return;
    setCancelled(true);
    if (/^[0-9a-f-]{36}$/.test(token)) releaseHold({ data: { token } }).catch(() => undefined).finally(() => setRefreshKey((k) => k + 1));
  }, []);

  const offers = useMemo(() => (catalog?.offers ?? []).filter((o) => o.bookable), [catalog]);
  const sessionOffers = offers.filter((o) => o.session === session);
  const offer = sessionOffers.find((o) => o.mode === mode) ?? null;
  const maxParticipants = offer?.maxParticipants ?? catalog?.maxParticipants ?? 3;
  const zone = (catalog?.zones ?? []).find((z) => z.id === zoneId) ?? null;
  const club = catalog?.club;
  const withClub = !!club?.enabled && clubCode.trim().length > 0;
  const travelFree = grouped && (catalog?.groupTravelFree ?? true);
  const q = offer && zone ? quote(offer, { travelCents: travelFree ? 0 : zone.supplementCents, clubPercent: withClub ? club?.discountPercent : 0 }) : null;

  if (!catalog) return <BookingShell kicker="Réservation" title="Réserver une session"><p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Chargement…</p></BookingShell>;
  if (!catalog.open || offers.length === 0) {
    return (
      <BookingShell kicker="Réservation" title="Réserver une session" intro="La réservation en ligne ouvre très bientôt. En attendant, écris-moi sur WhatsApp : je te réponds vite avec les créneaux et les conditions de mer.">
        <Button asChild size="lg" className="rounded-full bg-gradient-sunset text-foreground"><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><MessageCircle /> Réserver sur WhatsApp</a></Button>
      </BookingShell>
    );
  }

  const submit = async () => {
    if (!offer || !zoneId || !startsAt || !customerIsValid(customer)) return;
    setBusy(true); setError(null);
    const r = await startBooking({ data: {
      offerId: offer.id, zoneId, clubCode: withClub ? clubCode.trim() : undefined, startsAt, name: customer.name, email: customer.email, phone: customer.phone,
      participants: customer.participants, level: customer.level as "débutant", notes: customer.notes || undefined,
      origin: window.location.origin, apercu,
    } }).catch(() => ({ ok: false as const, code: null, message: "Une erreur est survenue. Réessaie ou écris-moi sur WhatsApp." }));
    if (r.ok) { window.location.assign(r.url); return; }
    setBusy(false); setError(r.message);
    if (r.code === "CLUB_CODE_INVALID") setClubCode("");
    if (r.code === "SLOT_TAKEN" || r.code === "SLOT_BLOCKED" || r.code === "SLOT_NOT_OFFERED" || r.code === "ZONE_PERIOD_TAKEN") { setStartsAt(null); setRefreshKey((k) => k + 1); }
  };

  return (
    <BookingShell kicker="Réservation directe" title="Réserver une session" testMode={catalog.testMode}
      intro={<p>Chaque séance est un pack complet : photos + vidéo, sans option à ajouter. Sport : acompte de 30 % en ligne, solde le jour J. Famille et groupes : réglé en entier à la réservation.</p>}>
      {cancelled && <p className="mb-6 rounded-lg bg-muted p-4 text-sm">Paiement annulé : ton créneau a été libéré. Tu peux en choisir un autre.</p>}

      <Step n={1} title="Ta séance">
        <div className="grid gap-5">
          {(focusCat ? [focusCat, ...CATEGORIES.filter((x) => x !== focusCat)] : CATEGORIES).map((c) => {
            const sessions = [...new Set(offers.filter((o) => o.category === c).map((o) => o.session))];
            if (sessions.length === 0) return null;
            return (
              <fieldset key={c}>
                <legend className="mb-2 font-semibold text-foreground">{CATEGORY_LABEL[c]}</legend>
                <div className="flex flex-wrap gap-2">
                  {sessions.map((name) => {
                    const from = Math.min(...offers.filter((o) => o.session === name).map((o) => o.priceCents ?? 0));
                    return (
                      <button key={name} type="button" aria-pressed={session === name}
                        onClick={() => { setSession(name); setStartsAt(null); const ms = offers.filter((o) => o.session === name).map((o) => o.mode); if (!mode || !ms.includes(mode)) setMode(ms.length === 1 ? ms[0] ?? null : null); }}
                        className={`min-h-11 rounded-xl border-2 px-4 py-2 text-left text-sm font-semibold transition-colors ${session === name ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}>
                        {name}<span className="block text-xs font-normal text-muted-foreground">dès {euros(from)}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>
      </Step>

      <Step n={2} title="Prise de vue et secteur">
        {session ? (
          <div className="grid gap-6">
            <ChoiceCards name="mode" legend="Où je te photographie" value={mode} onChange={(m) => { setMode(m); setStartsAt(null); }}
              choices={(["plage", "eau"] as Mode[]).map((m) => {
                const o = sessionOffers.find((x) => x.mode === m);
                return { value: m, title: `${MODE_LABEL[m]}${o?.priceCents != null ? ` · ${euros(o.priceCents)}` : ""}`, hint: m === "plage" ? "Au téléobjectif depuis le sable." : "Au caisson, à côté de toi. Selon les conditions de mer.", disabled: !o };
              })} />
            <p className="rounded-xl bg-muted px-4 py-3 text-sm"><b>{PACK_LABEL}</b> · galerie privée sous 48 à 72 h.</p>
            <ZoneSelect zones={catalog.zones} value={zoneId} onChange={(z) => { setZoneId(z); setStartsAt(null); setGrouped(false); }} />
            {club?.enabled && (
              <div>
                <Label htmlFor="club-code">Adhérent {club.name} ? Code adhérent (−{club.discountPercent} % sur la séance)</Label>
                <Input id="club-code" className="mt-1 h-12 uppercase placeholder:normal-case" value={clubCode} onChange={(e) => setClubCode(e.target.value)} autoComplete="off" placeholder="Laisse vide si tu n’es pas adhérent" />
                <p className="mt-1 text-sm text-muted-foreground">Carte du club à montrer le jour de la séance.</p>
              </div>
            )}
          </div>
        ) : <p className="text-muted-foreground">Choisis d’abord ta séance.</p>}
        {mode === "eau" && <p className="mt-3 text-sm text-muted-foreground">Dans l’eau, la réalisation dépend des conditions de mer. Je te confirme le spot la veille ; si la mer ne le permet pas, on décale sans frais.</p>}
        {q && offer && (
          <dl className="mt-6 rounded-xl border-2 border-foreground/80 bg-card p-5">
            <SummaryRow label="Séance" value={offer.label} />
            <SummaryRow label="Durée" value={durationLabel(q.durationMinutes)} />
            <SummaryRow label="Pack complet photos + vidéo" value={euros(q.sessionCents)} />
            {q.clubDiscountCents > 0 && <SummaryRow label={`Remise ${club?.name ?? "club"}`} value={`−${euros(q.clubDiscountCents)}`} />}
            <SummaryRow label="Déplacement" value={q.travelCents > 0 ? euros(q.travelCents) : travelFree && (zone?.supplementCents ?? 0) > 0 ? "offert (déjà dans ton secteur ce jour-là)" : "inclus"} />
            <SummaryRow label="Prix total" value={euros(q.priceCents)} />
            {q.full ? <SummaryRow label="À payer maintenant (en entier)" value={euros(q.depositCents)} strong /> : (
              <>
                <SummaryRow label="Acompte à payer maintenant" value={euros(q.depositCents)} strong />
                <SummaryRow label="Solde le jour de la séance" value={euros(q.balanceCents)} />
              </>
            )}
          </dl>
        )}
      </Step>

      <Step n={3} title="Créneau">
        {offer && mode && zoneId ? (
          <SlotPicker mode={mode} durationMinutes={offer.durationMinutes ?? 60} apercu={apercu} value={startsAt} onChange={(v, g) => { setStartsAt(v); setGrouped(!!g); }} refreshKey={refreshKey} zoneId={zoneId}
            groupedLabel={catalog.groupTravelFree && (zone?.supplementCents ?? 0) > 0 ? "Déplacement offert" : undefined} />
        ) : <p className="text-muted-foreground">Choisis d’abord ta séance, la prise de vue et le secteur.</p>}
      </Step>

      <Step n={4} title="Tes coordonnées">
        <CustomerFields value={customer} onChange={(c) => setCustomer({ ...c, participants: Math.min(c.participants, maxParticipants) })} maxParticipants={maxParticipants} />
      </Step>

      <section className="border-t border-border pt-8" aria-label="Paiement">
        {startsAt && q && <p className="mb-4 font-semibold">{formatSlotFr(new Date(startsAt))} · {offer?.label} · {zone?.label}</p>}
        {error && <p role="alert" className="mb-4 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}
        <Button size="lg" disabled={!offer || !zoneId || !startsAt || !customerIsValid(customer) || busy} onClick={submit}
          className="h-auto min-h-12 w-full rounded-full bg-gradient-sunset px-8 py-3 text-base font-semibold text-foreground hover:opacity-90 sm:w-auto">
          {busy ? <Loader2 className="animate-spin" /> : <Lock />} {q ? (q.full ? `Payer ${euros(q.depositCents)}` : `Payer l’acompte de ${euros(q.depositCents)}`) : "Payer"}
        </Button>
        <p className="mt-3 text-sm text-muted-foreground">Paiement sécurisé par Stripe. Le créneau t’est réservé pendant le paiement ; la réservation est confirmée par e-mail dès que le paiement est validé.</p>
      </section>
    </BookingShell>
  );
}
