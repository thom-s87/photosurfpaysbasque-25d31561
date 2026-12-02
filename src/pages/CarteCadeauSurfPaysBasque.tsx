import { Link } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, Camera, Gift, MessageCircle, RefreshCw } from "lucide-react";
import { Header } from "@/components/Header";
import { TopBanner } from "@/components/TopBanner";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import giftCardImg from "@/assets/carte-cadeau-photosurf-pays-basque.jpg";
import { giftCardPolicy, giftCardPrice, GIFT_CARD_WHATSAPP_URL } from "@/lib/gift-card-policy";
import { useOnlineBooking } from "@/lib/booking/launch";
import { BookingButtons } from "@/components/booking/BookingButtons";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { GIFT_FAQ, GIFT_IDEAS, GIFT_OCCASIONS } from "@/lib/gift-card-content";

export default function CarteCadeauSurfPaysBasque() {
  const { visible } = useOnlineBooking();
  return (
    <div className="min-h-screen bg-background">
      <TopBanner />
      <Header />
      <main className="px-5 pb-16 pt-28 md:pb-24 md:pt-36">
        <div className="mx-auto max-w-4xl">
          <Button asChild variant="link" className="mb-6 h-auto px-0 text-muted-foreground"><Link to="/"><ArrowLeft aria-hidden="true" /> Accueil</Link></Button>
          <p className="mb-3 flex items-center justify-center gap-2 text-sm font-semibold text-primary"><Gift className="size-4" aria-hidden="true" /> Nouveauté · PhotoSurfPaysBasque</p>
          <h1 className="mb-4 text-center font-display text-4xl leading-tight text-foreground md:text-6xl">Carte cadeau shooting photo surf au Pays Basque</h1>
          <p className="mx-auto mb-4 max-w-2xl text-center text-base leading-relaxed text-muted-foreground md:text-lg">Offre la séance de ton choix : surf, couple, grossesse, famille, groupe… Pack complet photos + vidéo.</p>
          <p className="mb-8 text-center text-xl font-semibold text-primary">À partir de {giftCardPrice} (surf 1 h depuis la plage) · tu choisis la séance et ses options</p>
          <figure>
            <img src={giftCardImg} alt="Carte cadeau PhotoSurfPaysBasque avec un surfeur dans une vague : une séance photo + vidéo à offrir, valable sur toutes les prestations" width={1536} height={1024} fetchPriority="high" className="aspect-[3/2] h-auto w-full rounded-lg object-contain shadow-xl" />
            <figcaption className="mt-4 text-center text-sm font-semibold text-primary">Hep ! Toi, petit malin 😏 cette carte n’est qu’un spécimen : elle n’est pas valable sans achat en ligne et son code unique.</figcaption>
          </figure>

          <section aria-labelledby="gift-includes" className="mt-12 border-t border-border pt-10">
            <h2 id="gift-includes" className="mb-5 font-display text-3xl text-foreground">Une idée cadeau originale au Pays Basque</h2>
            <p className="max-w-3xl leading-relaxed text-muted-foreground">Plutôt qu’un objet, offre un moment : une séance photo et vidéo avec Thom, photographe surf à Anglet, sur la plage ou dans l’océan, d’Hendaye à Seignosse. La personne qui reçoit la carte choisit son créneau, et repart avec toutes ses photos et la vidéo retouchées.</p>
            <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground"><strong className="text-foreground">Carte cadeau surf pour un surfeur ou une surfeuse :</strong> ses plus belles vagues en photo et en vidéo, depuis le sable ou dans l’eau à côté de lui. Le cadeau que tout surfeur rêve de recevoir : se voir enfin surfer.</p>
            <p className="mt-4 flex items-start gap-3 font-medium text-foreground"><Camera className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" /> Pack complet photos + vidéo, valable sur toutes les séances.</p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Occasions">
              {GIFT_OCCASIONS.map((o) => <li key={o} className="rounded-full border-2 border-foreground/80 bg-card px-3 py-1 text-sm font-semibold">{o}</li>)}
            </ul>
          </section>

          <section aria-labelledby="gift-ideas" className="mt-10 border-t border-border pt-10">
            <h2 id="gift-ideas" className="mb-6 font-display text-3xl text-foreground">Que peut-on offrir&nbsp;?</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {GIFT_IDEAS.map((g) => (
                <a key={g.title} href={g.path} className="price-card group block rounded-2xl bg-card p-5 transition-transform hover:-translate-y-0.5">
                  <p className="mb-1 flex items-baseline justify-between gap-3 font-semibold text-foreground">{g.title}<span className="shrink-0 rounded-lg bg-golden px-2 py-0.5 text-sm font-bold text-[#111010]">dès {g.from}</span></p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{g.text}</p>
                </a>
              ))}
            </div>
            <p className="mt-6 rounded-xl bg-primary/10 p-4 text-sm font-medium text-foreground">🎄 Cadeau de Noël de dernière minute ? La carte arrive par e-mail juste après le paiement, prête à imprimer ou à glisser sous le sapin.</p>
          </section>

          <section aria-labelledby="gift-conditions" className="mt-10 border-t border-border pt-10">
            <h2 id="gift-conditions" className="mb-6 font-display text-3xl text-foreground">Conditions de la carte cadeau</h2>
            <dl className="grid gap-6 sm:grid-cols-3">
              <div><dt className="mb-2 flex items-center gap-2 font-semibold text-foreground"><CalendarDays className="size-5 text-primary" aria-hidden="true" /> Validité</dt><dd className="text-sm leading-relaxed text-muted-foreground">{giftCardPolicy.validityMonths} mois à compter de la date d’achat.</dd></div>
              <div><dt className="mb-2 flex items-center gap-2 font-semibold text-foreground"><RefreshCw className="size-5 text-primary" aria-hidden="true" /> Report</dt><dd className="text-sm leading-relaxed text-muted-foreground">Un report à ta demande est accepté. Si la météo empêche la séance, elle est reportée et tu gardes ton droit à la séance.</dd></div>
              <div><dt className="mb-2 font-semibold text-foreground">Remboursement</dt><dd className="text-sm leading-relaxed text-muted-foreground">Carte cadeau non remboursable, sous réserve des droits légaux applicables, notamment du droit de rétractation lorsqu’il s’applique.</dd></div>
            </dl>
          </section>

          <section aria-labelledby="gift-offer" className="mt-10 border-t border-border pt-10">
            <h2 id="gift-offer" className="mb-4 font-display text-3xl text-foreground">Offrir une carte cadeau</h2>
            <p className="mb-3 text-lg font-semibold text-primary">À partir de {giftCardPrice} pour une session surf d’1 h depuis la plage · photos + vidéo incluses · plage ou eau, durée et type de séance au choix</p>
            {visible ? (
              <>
                <p className="mb-6 max-w-2xl leading-relaxed text-muted-foreground">Choisis la prestation et paie en ligne : tu reçois aussitôt par e-mail une carte prête à imprimer ou à transférer, avec son code et sa date d’expiration.</p>
                <BookingButtons tone="light" />
              </>
            ) : (
              <>
                <p className="mb-6 max-w-2xl leading-relaxed text-muted-foreground">Contacte Thom pour préparer ta carte cadeau.</p>
                <Button asChild size="lg" className="h-auto min-h-11 whitespace-normal rounded-full bg-gradient-sunset px-7 py-3 text-foreground hover:opacity-90"><a href={GIFT_CARD_WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" /> Demander ma carte cadeau</a></Button>
              </>
            )}
          </section>

          <section aria-labelledby="gift-faq" className="mt-10 border-t border-border pt-10">
            <h2 id="gift-faq" className="mb-6 font-display text-3xl text-foreground">Questions fréquentes</h2>
            <Accordion type="single" collapsible className="space-y-3">
              {GIFT_FAQ.map((q, i) => (
                <AccordionItem key={q.question} value={`q${i}`} className="rounded-xl border-0 bg-card/80 px-5">
                  <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline">{q.question}</AccordionTrigger>
                  <AccordionContent className="leading-relaxed text-muted-foreground">{q.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}