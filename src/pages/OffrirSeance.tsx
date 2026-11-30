import { useMemo, useState } from "react";
import { Gift, Loader2, Lock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookingShell, Step, SummaryRow } from "@/components/booking/BookingShell";
import { ChoiceCards } from "@/components/booking/ChoiceCards";
import { useCatalog } from "@/components/booking/useCatalog";
import { useBookingPreview } from "@/lib/booking/launch";
import { startGiftCard } from "@/lib/booking/booking.functions";
import { CATEGORY_LABEL, DELIVERABLES_LABEL, MODE_LABEL, deliverableChoices, durationLabel, euros, type Category, type Deliverables } from "@/lib/booking/pricing";
import type { Mode } from "@/lib/booking/slots";
import { giftCardPolicy, GIFT_CARD_WHATSAPP_URL } from "@/lib/gift-card-policy";

export default function OffrirSeance() {
  const apercu = useBookingPreview();
  const catalog = useCatalog(apercu);
  const [session, setSession] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [deliverables, setDeliverables] = useState<Deliverables | null>(null);
  const [recipient, setRecipient] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const offers = useMemo(() => (catalog?.offers ?? []).filter((o) => o.giftable && o.priceCents != null), [catalog]);
  const sessionOffers = offers.filter((o) => o.session === session);
  const offer = sessionOffers.find((o) => o.mode === mode) ?? null;
  const months = catalog?.giftCardValidityMonths ?? giftCardPolicy.validityMonths;

  if (!catalog) return <BookingShell kicker="Carte cadeau" title="Offrir une séance"><p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Chargement…</p></BookingShell>;
  if (!catalog.open || offers.length === 0) {
    return (
      <BookingShell kicker="Carte cadeau" title="Offrir une séance" intro="L’achat en ligne ouvre très bientôt. En attendant, je prépare ta carte cadeau sur WhatsApp.">
        <Button asChild size="lg" className="rounded-full bg-gradient-sunset text-foreground"><a href={GIFT_CARD_WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><MessageCircle /> Demander ma carte cadeau</a></Button>
      </BookingShell>
    );
  }
  const valid = !!offer && !!deliverables && recipient.trim().length > 0 && /\S+@\S+\.\S+/.test(email);
  const submit = async () => {
    if (!offer || !valid) return;
    setBusy(true); setError(null);
    const r = await startGiftCard({ data: { offerId: offer.id, deliverables: deliverables ?? "photos_video", recipientFirstName: recipient.trim(), buyerEmail: email.trim(), origin: window.location.origin, apercu } })
      .catch(() => ({ ok: false as const, code: null, message: "Une erreur est survenue. Réessaie ou écris-moi sur WhatsApp." }));
    if (r.ok) { window.location.assign(r.url); return; }
    setBusy(false); setError(r.message);
  };

  return (
    <BookingShell kicker="Carte cadeau" title="Offrir une séance" testMode={catalog.testMode}
      intro={<p>Choisis la prestation, sans date : la personne qui reçoit la carte choisira elle-même son créneau. Tu reçois par e-mail une carte prête à imprimer ou à transférer.</p>}>
      <Step n={1} title="La prestation">
        <div className="grid gap-6">
          {(["sportif", "famille", "groupes"] as Category[]).map((c) => {
            const sessions = [...new Set(offers.filter((o) => o.category === c).map((o) => o.session))];
            if (sessions.length === 0) return null;
            return (
              <fieldset key={c}>
                <legend className="mb-2 font-semibold text-foreground">{CATEGORY_LABEL[c]}</legend>
                <div className="flex flex-wrap gap-2">
                  {sessions.map((name) => (
                    <button key={name} type="button" aria-pressed={session === name}
                      onClick={() => { setSession(name); const ms = offers.filter((o) => o.session === name).map((o) => o.mode); if (!mode || !ms.includes(mode)) setMode(ms.length === 1 ? ms[0] ?? null : null); }}
                      className={`min-h-11 rounded-xl border-2 px-4 py-2 text-sm font-semibold transition-colors ${session === name ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}>{name}</button>
                  ))}
                </div>
              </fieldset>
            );
          })}
          {session && (
            <>
              <ChoiceCards name="mode" legend="Mode de prise de vue" value={mode} onChange={setMode}
                choices={(["plage", "eau"] as Mode[]).map((m) => { const o = sessionOffers.find((x) => x.mode === m); return { value: m, title: `${MODE_LABEL[m]}${o?.priceCents != null ? ` · ${euros(o.priceCents)}` : ""}`, hint: m === "eau" ? "Selon les conditions de mer le jour J." : "Au téléobjectif depuis le sable.", disabled: !o }; })} />
              <ChoiceCards name="deliverables" legend="Livrables (même prix)" columns={3} value={deliverables} onChange={setDeliverables}
                choices={(["photos", "video", "photos_video"] as Deliverables[]).map((d) => ({ value: d, title: DELIVERABLES_LABEL[d], disabled: !offer || !deliverableChoices(offer).includes(d) }))} />
            </>
          )}
        </div>
        {offer && offer.priceCents != null && (
          <dl className="mt-6 rounded-xl border-2 border-foreground/80 bg-card p-5">
            <SummaryRow label="Prestation" value={offer.label} />
            {offer.durationMinutes && <SummaryRow label="Durée" value={durationLabel(offer.durationMinutes)} />}
            <SummaryRow label="Validité" value={`${months} mois à compter de l’achat`} />
            <SummaryRow label="À payer (total)" value={euros(offer.priceCents)} strong />
          </dl>
        )}
      </Step>
      <Step n={2} title="Pour qui ?">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="g-recipient">Prénom de la personne qui reçoit</Label><Input id="g-recipient" className="mt-1 h-11 text-base" value={recipient} onChange={(e) => setRecipient(e.target.value)} maxLength={40} /></div>
          <div><Label htmlFor="g-email">Ton e-mail (pour recevoir la carte)</Label><Input id="g-email" type="email" autoComplete="email" className="mt-1 h-11 text-base" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        </div>
      </Step>
      <section className="border-t border-border pt-8">
        {error && <p role="alert" className="mb-4 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}
        <Button size="lg" disabled={!valid || busy} onClick={submit} className="h-auto min-h-12 w-full rounded-full bg-gradient-sunset px-8 py-3 text-base font-semibold text-foreground hover:opacity-90 sm:w-auto">
          {busy ? <Loader2 className="animate-spin" /> : <Lock />} {offer?.priceCents != null ? `Payer ${euros(offer.priceCents)}` : "Payer"}
        </Button>
        <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground"><Gift className="mt-0.5 size-4 shrink-0" /> Non remboursable, sous réserve des droits légaux. Un report météo conserve toujours le droit à la séance.</p>
      </section>
    </BookingShell>
  );
}
