import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { TopBanner } from "@/components/TopBanner";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { WHATSAPP_URL } from "@/lib/contact";

/** Page frame shared by the booking and gift card pages. */
export function BookingShell({ kicker, title, intro, children, testMode }: { kicker: string; title: string; intro?: ReactNode; children: ReactNode; testMode?: boolean }) {
  return (
    <div className="min-h-screen bg-background">
      <TopBanner />
      <Header />
      <main className="px-5 pb-20 pt-28 md:pt-36">
        <div className="mx-auto max-w-3xl">
          <Button asChild variant="link" className="mb-4 h-auto px-0 text-muted-foreground"><Link to="/"><ArrowLeft aria-hidden="true" /> Accueil</Link></Button>
          {testMode && <p className="mb-4 rounded-lg border-2 border-dashed border-amber-500 bg-amber-50 p-3 text-sm text-amber-900">Mode test : aucun paiement réel. Carte de test Stripe : 4242 4242 4242 4242.</p>}
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-primary">{kicker}</p>
          <h1 className="mb-4 font-display text-4xl leading-tight text-foreground md:text-6xl">{title}</h1>
          {intro && <div className="mb-8 text-muted-foreground md:text-lg">{intro}</div>}
          {children}
          <p className="mt-12 flex flex-wrap items-center gap-2 border-t border-border pt-6 text-sm text-muted-foreground">
            Une question ou une demande sur mesure ?
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-foreground underline underline-offset-4"><MessageCircle className="size-4" aria-hidden="true" /> Écris-moi sur WhatsApp</a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border py-8" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="mb-5 flex items-center gap-3 font-display text-2xl text-foreground md:text-3xl">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-base text-primary-foreground">{n}</span>{title}
      </h2>
      {children}
    </section>
  );
}

export function SummaryRow({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) {
  return <div className="flex items-baseline justify-between gap-4 py-1.5"><dt className="text-muted-foreground">{label}</dt><dd className={strong ? "text-lg font-bold text-foreground" : "font-semibold text-foreground"}>{value}</dd></div>;
}
