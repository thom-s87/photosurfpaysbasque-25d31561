import { useEffect, useState } from "react";
import { CalendarPlus, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { googleCalendarUrl } from "@/lib/booking/calendar";
import { BookingShell, SummaryRow } from "@/components/booking/BookingShell";
import { getBookingResult } from "@/lib/booking/booking.functions";
import { euros } from "@/lib/booking/pricing";
import { formatSlotFr } from "@/lib/booking/time";

type Result = Awaited<ReturnType<typeof getBookingResult>>;

/** Stripe success page: waits for the webhook to confirm the payment. */
export default function ReservationConfirmee() {
  const [r, setR] = useState<Result | undefined>(undefined);
  useEffect(() => {
    const sessionId = new URLSearchParams(window.location.search).get("session_id") ?? "";
    let tries = 0; let stop = false;
    const poll = async () => {
      const res = await getBookingResult({ data: { sessionId } }).catch(() => null);
      if (stop) return;
      setR(res);
      if (res?.status === "held" && tries++ < 15) setTimeout(poll, 2000);
    };
    if (sessionId.startsWith("cs_")) poll(); else setR(null);
    return () => { stop = true; };
  }, []);

  if (r === undefined) return <BookingShell kicker="Réservation" title="Validation du paiement…"><p className="flex items-center gap-2"><Loader2 className="animate-spin" /> Un instant…</p></BookingShell>;
  if (!r) return <BookingShell kicker="Réservation" title="Réservation introuvable" intro="Si tu viens de payer, vérifie ta boîte mail ou écris-moi sur WhatsApp." ><span /></BookingShell>;
  const confirmed = r.status === "confirmed";
  const full = r.balance_cents === 0;
  const calendar = googleCalendarUrl({
    title: `Séance photo PhotoSurfPaysBasque · ${r.offer_label}`,
    startsAt: r.starts_at, endsAt: r.ends_at,
    details: "Spot confirmé la veille selon la houle, le vent et la marée. Questions : WhatsApp 06 95 34 91 87.",
    location: r.zone_label ? `${r.zone_label} (spot confirmé la veille)` : "Spot confirmé la veille",
  });
  return (
    <BookingShell kicker="Réservation" title={confirmed ? "Ta séance est réservée !" : r.status === "held" ? "Paiement en cours de validation" : "Réservation à vérifier"}
      intro={confirmed ? <p className="flex items-center gap-2"><CheckCircle2 className="text-green-600" /> {full ? "Paiement reçu." : "Acompte reçu."} {r.email_sent ? "Un e-mail de confirmation est en route." : "Garde cette page : tout est noté ici."}</p>
        : r.status === "held" ? <p className="flex items-center gap-2"><Clock /> Ton paiement est en cours de validation. Tu recevras un e-mail dès qu’il est confirmé.</p>
        : <p>Je vérifie ta réservation et je reviens vers toi rapidement.</p>}>
      <dl className="rounded-xl border-2 border-foreground/80 bg-card p-5">
        <SummaryRow label="Séance" value={r.offer_label} />
        <SummaryRow label="Date" value={`${formatSlotFr(new Date(r.starts_at))} (heure d’Anglet)`} />
        {r.zone_label && <SummaryRow label="Secteur" value={r.zone_label} />}
        <SummaryRow label="Participants" value={r.participants} />
        <SummaryRow label="Prix total" value={euros(r.price_cents)} />
        {full ? <SummaryRow label="Payé" value={euros(r.paid_cents || r.price_cents)} strong /> : (
          <>
            <SummaryRow label="Acompte payé" value={euros(r.deposit_cents)} />
            <SummaryRow label="Solde le jour de la séance" value={euros(r.balance_cents)} strong />
          </>
        )}
      </dl>
      {confirmed && <a href={calendar} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-foreground bg-golden px-6 py-3 font-semibold text-foreground shadow-[3px_3px_0_hsl(var(--foreground))] hover:opacity-90"><CalendarPlus className="size-5" /> Ajouter à Google Agenda</a>}
      <p className="mt-6 text-muted-foreground">Je te confirme le spot la veille selon la houle, le vent et la marée. Si la météo ne le permet pas, on décale sans frais.</p>
    </BookingShell>
  );
}
