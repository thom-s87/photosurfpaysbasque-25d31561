import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const WA_CLUB = "https://wa.me/33695349187?text=" + encodeURIComponent("Bonjour Thom 🌊 Je suis adhérent de l’Anglet Surf Club et je voudrais réserver une séance photo.");

/** Partner club block (Anglet Surf Club): member discount on every session. */
export function ClubPartenaire() {
  return (
    <section aria-labelledby="club-title" className="px-5 py-14 md:px-4 md:py-20">
      <div className="container mx-auto max-w-4xl rounded-3xl border-2 border-foreground bg-golden/90 p-6 shadow-[6px_6px_0_hsl(var(--foreground))] md:p-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em]">Club partenaire</p>
        <h2 id="club-title" className="mb-4 font-display text-4xl md:text-5xl">ANGLET SURF CLUB</h2>
        <p className="mb-3 text-lg"><b>−50 % pour les adhérents</b> sur toutes les séances, depuis la plage ou dans l’eau. Même pack complet : photos + vidéo.</p>
        <ul className="mb-6 grid gap-1 text-base">
          <li>• En ligne : saisis ton code adhérent au moment de réserver (demande-le au club).</li>
          <li>• Le jour J : montre ta carte du club.</li>
          <li>• Cours, stages et compétitions du club : reportage sur devis.</li>
        </ul>
        <Button asChild size="lg" className="rounded-full bg-foreground text-background hover:opacity-90">
          <a href={WA_CLUB} target="_blank" rel="noopener noreferrer"><MessageCircle /> Écrire à Thom</a>
        </Button>
      </div>
    </section>
  );
}
