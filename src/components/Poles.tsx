import { BookingLink } from "@/components/booking/BookingLink";
import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { POLES } from "@/lib/poles";

/** Home, step 3: the three main poles, each with direct links to its offers. */
export const Poles = () => (
  <section id="univers" className="scroll-mt-24 bg-background px-5 pb-16 pt-10 md:px-4 md:pb-28 md:pt-14">
    <span id="nos-univers" className="block" aria-hidden="true" />
    <div className="container mx-auto max-w-6xl">
      <p className="mb-3 text-center text-xs font-medium uppercase tracking-[0.3em] text-hot-pink">Choisis ton univers</p>
      <h2 className="mb-10 text-center font-display text-4xl tracking-wide text-foreground min-[375px]:text-5xl md:text-6xl">SPORTIF, FAMILLE OU GROUPES</h2>
      <div className="grid gap-5 md:grid-cols-3">
        {POLES.map((p) => (
          <article key={p.key} className="group flex flex-col overflow-hidden rounded-2xl bg-night text-primary-foreground shadow-lg">
            <Link to={p.to} className="relative block aspect-[4/3] overflow-hidden retro-grain" aria-label={`${p.title} : ${p.tagline}`}>
              <img src={p.image} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-5">
                <h3 className="font-display text-4xl tracking-wider">{p.title}</h3>
                <p className="text-sm font-semibold text-golden">{p.tagline}</p>
              </div>
            </Link>
            <div className="flex flex-1 flex-col p-5">
              <p className="mb-4 text-sm text-primary-foreground/75">{p.desc}</p>
              <ul className="mb-5 flex flex-wrap gap-2" aria-label={`Séances ${p.title.toLowerCase()}`}>
                {p.items.map((it) => (
                  <li key={it.label}>
                    {it.to ? (
                      <Link to={it.to} className="inline-flex min-h-10 items-center rounded-full border border-primary-foreground/25 px-4 text-sm font-medium hover:border-golden hover:text-golden">{it.label}</Link>
                    ) : (
                      <BookingLink wa={it.href ?? ""} categorie={p.key} className="inline-flex min-h-10 items-center rounded-full border border-primary-foreground/25 px-4 text-sm font-medium hover:border-golden hover:text-golden">{it.label}</BookingLink>
                    )}
                  </li>
                ))}
              </ul>
              <Link to={p.to} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-sunset px-5 text-sm font-semibold uppercase tracking-widest text-foreground hover:opacity-90">
                Voir {p.key === "sportif" ? "le sportif" : p.key === "famille" ? "la famille" : "les groupes"} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);
