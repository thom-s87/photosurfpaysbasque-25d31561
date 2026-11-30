import { CalendarCheck, CreditCard, Images, RefreshCw } from "lucide-react";
import { BookingButtons } from "@/components/booking/BookingButtons";
import { useCatalog } from "@/components/booking/useCatalog";
import { useOnlineBooking } from "@/lib/booking/launch";
import { PRICE_GRID } from "@/lib/booking/grid";
import { WHATSAPP_URL } from "@/lib/contact";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABEL, euros, isConfigured, type Category } from "@/lib/booking/pricing";
import { DELIVERY_DELAY } from "@/lib/booking/terms";

/** Tarifs section of the home page once online booking is live (replaces 45 €/h + packs). */
export function TarifsReservation() {
  const { visible: online, apercu } = useOnlineBooking();
  const catalog = useCatalog(apercu);
  const dbOffers = (catalog?.offers ?? []).filter((o) => isConfigured(o) && o.bookable);
  // Before go-live the database may be empty: show the same grid from the code.
  const offers = dbOffers.length > 0 ? dbOffers : PRICE_GRID;
  const steps = [
    online
      ? { icon: CalendarCheck, title: "Tu réserves en ligne", text: "Ta séance, plage ou eau, ton secteur et un créneau libre dans le calendrier, à l’heure d’Anglet." }
      : { icon: CalendarCheck, title: "Tu me réserves", text: "Sur WhatsApp : ta séance, plage ou eau, ton secteur et tes dispos. Je te confirme le créneau." },
    { icon: CreditCard, title: online ? "Paiement en ligne" : "Paiement", text: "Sport : acompte de 30 %, solde le jour J. Famille, groupes et cartes cadeaux : réglés en entier." },
    { icon: RefreshCw, title: "Météo : on décale", text: "Je confirme le spot la veille. Si la mer ne le permet pas, on reporte sans frais." },
    { icon: Images, title: "Ta galerie", text: `Pack complet : photos et vidéo retouchées, livrées sous ${DELIVERY_DELAY} dans ta galerie privée.` },
  ];
  return (
    <section id="tarifs" className="relative overflow-hidden bg-gradient-night px-5 py-16 retro-grain min-[375px]:py-20 md:px-4 md:py-32">
      <div className="container relative z-10 mx-auto max-w-5xl">
        <p className="mb-4 text-center text-xs font-medium uppercase tracking-[0.3em] text-gradient-sunset">Tarifs transparents</p>
        <h2 className="mb-3 text-center font-display text-4xl tracking-wide text-primary-foreground min-[375px]:text-5xl md:text-6xl">COMMENT ÇA FONCTIONNE&nbsp;?</h2>
        <p className="mx-auto mb-12 max-w-2xl text-center text-base text-primary-foreground/70 min-[375px]:text-lg">Un pack complet photos + vidéo, un prix total annoncé avant de payer, et c’est réservé.</p>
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
          <div className="mb-12 grid gap-6 md:grid-cols-3">
            {(["sportif", "famille", "groupes"] as Category[]).map((c) => {
              const sessions = [...new Set(offers.filter((o) => o.category === c).map((o) => o.session))];
              if (sessions.length === 0) return null;
              return (
                <div key={c} className="rounded-2xl bg-primary-foreground p-6 text-foreground">
                  <p className="mb-3 font-display text-3xl">{CATEGORY_LABEL[c].toUpperCase()}</p>
                  <ul className="divide-y divide-border">
                    {sessions.map((name) => {
                      const plage = offers.find((o) => o.session === name && o.mode === "plage");
                      const eau = offers.find((o) => o.session === name && o.mode === "eau");
                      return (
                        <li key={name} className="py-3">
                          <p className="font-semibold">{name}</p>
                          <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
                            {plage && <span>Plage <b className="text-base">{euros(plage.priceCents ?? 0)}</b></span>}
                            {eau && <span>Eau <b className="text-base">{euros(eau.priceCents ?? 0)}</b></span>}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
        <p className="-mt-6 mb-10 text-center text-sm text-primary-foreground/70">Toujours le pack complet photos + vidéo, sans option · déplacement inclus à Anglet, Biarritz et Bayonne, de +5 € à +30 € ailleurs · adhérents Anglet Surf Club : −50 %.</p>
        <div className="flex justify-center">
          {online ? <BookingButtons tone="dark" className="items-center" /> : (
            <Button asChild size="lg" className="h-auto min-h-12 rounded-full bg-gradient-sunset px-8 py-3 text-base font-semibold text-foreground hover:opacity-90">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Réserver ma séance sur WhatsApp</a>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
