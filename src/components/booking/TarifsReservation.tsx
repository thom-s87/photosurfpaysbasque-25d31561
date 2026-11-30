import { CalendarCheck, CreditCard, Images, RefreshCw } from "lucide-react";
import { BookingButtons } from "@/components/booking/BookingButtons";
import { useCatalog } from "@/components/booking/useCatalog";
import { useBookingPreview } from "@/lib/booking/launch";
import { DELIVERABLES_LABEL, MODE_LABEL, durationLabel, euros, isConfigured } from "@/lib/booking/pricing";
import { DELIVERY_DELAY } from "@/lib/booking/terms";
import type { Mode } from "@/lib/booking/slots";

/** Tarifs section of the home page once online booking is live (replaces 45 €/h + packs). */
export function TarifsReservation() {
  const apercu = useBookingPreview();
  const catalog = useCatalog(apercu);
  const offers = (catalog?.offers ?? []).filter((o) => isConfigured(o) && o.bookable);
  const steps = [
    { icon: CalendarCheck, title: "Tu réserves en ligne", text: "Mode de prise de vue, livrables et créneau libre dans le calendrier, à l’heure d’Anglet." },
    { icon: CreditCard, title: "Acompte en ligne", text: "Tu vois le prix total, l’acompte et le solde avant de payer. Le solde se règle le jour de la séance." },
    { icon: RefreshCw, title: "Météo : on décale", text: "Je confirme le spot la veille. Si la mer ne le permet pas, on reporte sans frais." },
    { icon: Images, title: "Ta galerie", text: `Photos et/ou vidéos retouchées, livrées sous ${DELIVERY_DELAY} dans ta galerie privée.` },
  ];
  return (
    <section id="tarifs" className="relative overflow-hidden bg-gradient-night px-5 py-16 retro-grain min-[375px]:py-20 md:px-4 md:py-32">
      <div className="container relative z-10 mx-auto max-w-5xl">
        <p className="mb-4 text-center text-xs font-medium uppercase tracking-[0.3em] text-gradient-sunset">Tarifs transparents</p>
        <h2 className="mb-3 text-center font-display text-4xl tracking-wide text-primary-foreground min-[375px]:text-5xl md:text-6xl">COMMENT ÇA FONCTIONNE&nbsp;?</h2>
        <p className="mx-auto mb-12 max-w-2xl text-center text-base text-primary-foreground/70 min-[375px]:text-lg">Un prix total annoncé avant de payer, un acompte en ligne, et c’est réservé.</p>
        <div className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-5 text-primary-foreground">
              <Icon className="mb-3 size-6 text-golden" aria-hidden="true" />
              <p className="mb-1 font-semibold">{title}</p>
              <p className="text-sm text-primary-foreground/70">{text}</p>
            </div>
          ))}
        </div>
        {offers.length > 0 && (
          <div className="mb-12 grid gap-6 md:grid-cols-2">
            {(["plage", "eau"] as Mode[]).map((m) => {
              const list = offers.filter((o) => o.mode === m);
              if (list.length === 0) return null;
              return (
                <div key={m} className="rounded-2xl bg-primary-foreground p-6 text-foreground">
                  <p className="mb-1 font-display text-2xl">{MODE_LABEL[m]}</p>
                  {m === "eau" && <p className="mb-3 text-sm text-muted-foreground">Selon les conditions de mer.</p>}
                  <ul className="divide-y divide-border">
                    {list.map((o) => (
                      <li key={o.id} className="flex items-baseline justify-between gap-4 py-3">
                        <span><b>{DELIVERABLES_LABEL[o.deliverables]}</b> · {durationLabel(o.durationMinutes ?? 0)}<br /><span className="text-sm text-muted-foreground">Acompte {euros(o.depositCents ?? 0)}</span></span>
                        <span className="font-display text-2xl">{euros(o.priceCents ?? 0)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
        <div className="flex justify-center"><BookingButtons tone="dark" className="items-center" /></div>
      </div>
    </section>
  );
}
