export type MasonryPhoto = {
  src: string;
  alt: string;
  /** "L" = paysage 3:2, "P" = portrait 2:3 */
  o: "L" | "P";
};

/** Galerie en colonnes : mélange paysage et portrait sans recadrer les photos. */
export function PhotoMasonry({
  title,
  intro,
  photos,
}: {
  title: string;
  intro?: string;
  photos: MasonryPhoto[];
}) {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto max-w-6xl">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center text-primary">{title}</h2>
        {intro && (
          <p className="text-lg text-foreground/70 leading-relaxed max-w-3xl mx-auto text-center mb-10">{intro}</p>
        )}
        <div className="columns-2 md:columns-3 gap-3 md:gap-4 [&>figure]:mb-3 md:[&>figure]:mb-4">
          {photos.map((p) => (
            <figure key={p.src} className="break-inside-avoid rounded-xl overflow-hidden shadow-lg bg-card">
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                decoding="async"
                width={p.o === "L" ? 1800 : 1200}
                height={p.o === "L" ? 1200 : 1800}
                className="w-full h-auto block"
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
