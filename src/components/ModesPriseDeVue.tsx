import { Camera, Waves } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { MODES } from "@/lib/poles";
import { useOnlineBooking } from "@/lib/booking/launch";
import { WHATSAPP_URL } from "@/lib/contact";
import plageImg from "@/assets/gallery/surfer-ilbaritz.jpg";
import eauImg from "@/assets/surf-anglet-session.jpg";

const IMAGES = { plage: { src: plageImg, alt: "Surfeur photographié au téléobjectif depuis la plage, à Ilbarritz" }, eau: { src: eauImg, alt: "Deux surfeurs sur la même planche, photographiés depuis l’eau" } };

/** Home, step 2: the two ways of shooting. */
export const ModesPriseDeVue = () => {
  const { visible } = useOnlineBooking();
  return (
    <section id="prises-de-vue" className="scroll-mt-24 bg-background px-5 pb-6 pt-14 md:px-4 md:pb-10 md:pt-20">
      <div className="container mx-auto max-w-6xl">
        <p className="mb-3 text-center text-xs font-medium uppercase tracking-[0.3em] text-hot-pink">Deux façons de te shooter</p>
        <h2 className="mb-10 text-center font-display text-4xl tracking-wide text-foreground min-[375px]:text-5xl md:text-6xl">DEPUIS LA PLAGE OU DANS L’EAU</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {MODES.map((m) => {
            const Icon = m.key === "plage" ? Camera : Waves;
            const img = IMAGES[m.key];
            return (
              <article key={m.key} className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
                <div className="relative aspect-[16/9] overflow-hidden retro-grain">
                  <img src={img.src} alt={img.alt} loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute left-4 top-4 rounded-full bg-night/80 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary-foreground">{m.option}</span>
                </div>
                <div className="p-6">
                  <h3 className="mb-2 flex items-center gap-2 font-display text-3xl tracking-wide text-foreground"><Icon className="size-6 text-primary" aria-hidden="true" />{m.title}</h3>
                  <p className="mb-4 text-muted-foreground">{m.desc}</p>
                  <ul className="mb-5 flex flex-wrap gap-2">
                    {m.points.map((p) => <li key={p} className="rounded-full bg-primary/10 px-3 py-1 text-sm text-foreground">{p}</li>)}
                  </ul>
                  {visible ? (
                    <Link to="/reserver" className="inline-flex min-h-11 items-center rounded-full bg-gradient-sunset px-6 font-semibold text-foreground hover:opacity-90">Réserver {m.key === "plage" ? "depuis la plage" : "dans l’eau"}</Link>
                  ) : (
                    <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-gradient-sunset px-6 font-semibold text-foreground hover:opacity-90">Réserver {m.key === "plage" ? "depuis la plage" : "dans l’eau"}</a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-5 text-center text-sm text-muted-foreground">Les deux sont possibles pour toutes les séances, toujours en pack complet photos + vidéo.</p>
      </div>
    </section>
  );
};
