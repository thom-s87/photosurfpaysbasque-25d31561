import { CalendarCheck, CreditCard, Images, RefreshCw } from "lucide-react";
import { BookingButtons } from "@/components/booking/BookingButtons";
import { useCatalog } from "@/components/booking/useCatalog";
import { useOnlineBooking } from "@/lib/booking/launch";
import { PRICE_GRID } from "@/lib/booking/grid";
import { WHATSAPP_URL } from "@/lib/contact";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABEL, euros, isConfigured, type Category } from "@/lib/booking/pricing";
import { DELIVERY_DELAY } from "@/lib/booking/terms";
import { POLES } from "@/lib/poles";

const ACCENT: Record<Category, { bg: string; title: string }> = {
  sportif: { bg: "#0e6e8c", title: "#f5e43e" },
  famille: { bg: "#e0106f", title: "#fbf7ee" },
  groupes: { bg: "#f5e43e", title: "#e0106f" },
};

/** Ribbon price tag: yellow for the beach, ocean blue for the water. */
function PriceTag({ kind, cents }: { kind: "plage" | "eau"; cents: number }) {
  const beach = kind === "plage";
  return (
    <span className={`price-tag inline-flex items-stretch overflow-hidden rounded-lg ${beach ? "bg-[#f5e43e]" : "bg-[#0e6e8c] text-white"}`}>
      <span className={`flex items-center px-1.5 text-[10px] font-bold uppercase tracking-widest ${beach ? "bg-[#111010]/10" : "bg-white/15"}`}>{beach ? "Plage" : "Eau"}</span>
      <span className="font-display da-plain px-2 py-1 text-xl leading-none">{euros(cents)}</span>
    </span>
  );
}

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
          <div className="mb-14 grid gap-8 md:grid-cols-3 md:gap-6">
            {(["sportif", "famille", "groupes"] as Category[]).map((c, i) => {
              const sessions = [...new Set(offers.filter((o) => o.category === c).map((o) => o.session))];
              if (sessions.length === 0) return null;
              const pole = POLES.find((p) => p.key === c);
              const accent = ACCENT[c];
              return (
                <article key={c} className={`price-card flex flex-col overflow-hidden rounded-2xl bg-[#fbf7ee] text-[#111010] ${i === 1 ? "md:-translate-y-3" : ""}`}>
                  <header className="relative h-28 overflow-hidden border-b-[3px] border-[#111010]">
                    {pole && <img src={pole.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
                    <div className="absolute inset-0" style={{ background: `linear-gradient(100deg, ${accent.bg} 0%, ${accent.bg}cc 45%, transparent 100%)` }} />
                    <h3 className="font-display absolute bottom-3 left-5 text-4xl tracking-wide" style={{ color: accent.title }}>{CATEGORY_LABEL[c].toUpperCase()}</h3>
                  </header>
                  <ul className="flex flex-1 flex-col gap-4 p-5">
                    {sessions.map((name) => {
                      const plage = offers.find((o) => o.session === name && o.mode === "plage");
                      const eau = offers.find((o) => o.session === name && o.mode === "eau");
                      const [label, duration] = name.split(" · ");
                      return (
                        <li key={name}>
                          <p className="mb-2 flex flex-wrap items-baseline gap-x-2 font-semibold leading-snug">
                            {label}{duration && <span className="rounded-full bg-[#111010] px-2 py-0.5 text-xs font-bold text-[#fbf7ee]">{duration}</span>}
                          </p>
                          <div className="flex flex-wrap gap-2 lg:flex-nowrap">
                            {plage && <PriceTag kind="plage" cents={plage.priceCents ?? 0} />}
                            {eau && <PriceTag kind="eau" cents={eau.priceCents ?? 0} />}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              );
            })}
          </div>
        )}
        <ul className="mb-10 flex flex-wrap justify-center gap-3 text-sm font-semibold">
          <li className="rounded-full border-2 border-golden px-4 py-1.5 text-golden">📸 Pack complet photos + vidéo, sans option</li>
          <li className="rounded-full border-2 border-primary-foreground/40 px-4 py-1.5 text-primary-foreground">🚐 Déplacement inclus à Anglet, Biarritz, Bayonne · +5 à +30 € ailleurs</li>
          <li className="rounded-full border-2 border-hot-pink bg-hot-pink px-4 py-1.5 text-white">🏄 Anglet Surf Club : −50 %</li>
        </ul>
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
