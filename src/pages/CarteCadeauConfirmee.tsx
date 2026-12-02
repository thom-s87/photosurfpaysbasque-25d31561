import { useEffect, useState } from "react";
import { Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingShell } from "@/components/booking/BookingShell";
import { getGiftCardResult } from "@/lib/booking/booking.functions";

type Card = Awaited<ReturnType<typeof getGiftCardResult>>;

/** Stripe success page for a gift card, also the printable version of the card. */
export default function CarteCadeauConfirmee() {
  const [c, setC] = useState<Card | undefined>(undefined);
  useEffect(() => {
    const sessionId = new URLSearchParams(window.location.search).get("session_id") ?? "";
    let tries = 0; let stop = false;
    const poll = async () => {
      const res = await getGiftCardResult({ data: { sessionId } }).catch(() => null);
      if (stop) return;
      setC(res);
      if (res?.status === "pending_payment" && tries++ < 15) setTimeout(poll, 2000);
    };
    if (sessionId.startsWith("cs_")) poll(); else setC(null);
    return () => { stop = true; };
  }, []);

  if (c === undefined) return <BookingShell kicker="Carte cadeau" title="Validation du paiement…"><p className="flex items-center gap-2"><Loader2 className="animate-spin" /> Un instant…</p></BookingShell>;
  if (!c) return <BookingShell kicker="Carte cadeau" title="Carte introuvable" intro="Si tu viens de payer, vérifie ta boîte mail ou écris-moi sur WhatsApp."><span /></BookingShell>;
  if (c.status === "pending_payment") return <BookingShell kicker="Carte cadeau" title="Paiement en cours de validation" intro="Tu recevras la carte par e-mail dès que le paiement est confirmé."><span /></BookingShell>;

  return (
    <BookingShell kicker="Carte cadeau" title="Ta carte cadeau est prête" intro={<p className="print:hidden">Elle t’a aussi été envoyée par e-mail. Imprime-la ou transfère l’e-mail à {c.recipient}.</p>}>
      <article className="gift-card-print rounded-2xl border-4 border-foreground bg-white p-6 text-foreground shadow-xl md:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Carte cadeau · PhotoSurfPaysBasque</p>
        <p className="mt-4 font-display text-4xl md:text-5xl">Pour {c.recipient}</p>
        <p className="mt-2 text-lg">{c.prestation}</p>
        {c.clubMember && <p className="text-sm opacity-80">Tarif adhérent club · carte du club à présenter le jour de la séance</p>}
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <div><dt className="text-sm text-muted-foreground">Prise de vue</dt><dd className="font-semibold">{c.mode}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Livrables</dt><dd className="font-semibold">{c.deliverables}</dd></div>
          {c.duration && <div><dt className="text-sm text-muted-foreground">Durée</dt><dd className="font-semibold">{c.duration}</dd></div>}
          <div><dt className="text-sm text-muted-foreground">Valable jusqu’au</dt><dd className="font-semibold">{c.expiresLabel}</dd></div>
          <div className="sm:col-span-2"><dt className="text-sm text-muted-foreground">Code</dt><dd className="font-mono text-2xl font-bold tracking-widest md:text-3xl">{c.code}</dd></div>
        </dl>
        <p className="mt-6 text-sm text-muted-foreground">À utiliser sur photosurfpaysbasque.fr › Utiliser ma carte cadeau. Séance déjà payée. Report météo : le droit à la séance est conservé.</p>
      </article>
      <Button size="lg" className="mt-6 rounded-full print:hidden" onClick={() => window.print()}><Printer /> Imprimer la carte</Button>
    </BookingShell>
  );
}
