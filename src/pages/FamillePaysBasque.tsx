import { useEffect } from "react";
import { setSeo, buildLocalBusiness, buildBreadcrumbs } from "@/lib/seo";
import { UniverseHub } from "@/components/UniverseHub";
import heroImg from "@/assets/gallery/couple-goal-grossesse.JPG";
import coupleImg from "@/assets/couple_goal.JPG";
import grossesseImg from "@/assets/grossesse-hero.jpg";
import familleImg from "@/assets/famille-bebe-eau-1.jpg";
import bebeImg from "@/assets/gallery/dad-and-baby.jpg";

const WHATSAPP = "https://wa.me/33695349187?text=" + encodeURIComponent('Bonjour Thom 🌊 Je souhaite organiser une séance couple, grossesse ou famille au Pays Basque.');
const wa = (t: string) => "https://wa.me/33695349187?text=" + encodeURIComponent(t);

const FamillePaysBasque = () => {
  useEffect(() => {
    setSeo({
      title: 'Shooting couple, grossesse et famille au Pays Basque',
      description: 'Séances photo couple, grossesse, famille et bébé nageur à Anglet, Biarritz et dans le sud des Landes, sur la plage ou dans l’eau.',
      path: "/famille-pays-basque",
      image: heroImg,
      jsonLd: [
        buildLocalBusiness({ name: 'PhotoSurfPaysBasque — Famille', description: 'Séances photo couple, grossesse, famille et bébé nageur à Anglet, Biarritz et dans le sud des Landes, sur la plage ou dans l’eau.', path: "/famille-pays-basque", image: heroImg }),
        buildBreadcrumbs([{ name: "Accueil", path: "/" }, { name: 'Famille', path: "/famille-pays-basque" }]),
      ],
    });
  }, []);
  return (
    <UniverseHub
      eyebrow='Famille · Couples, grossesse, famille'
      h1='Shooting couple, grossesse et famille au Pays Basque'
      intro='À deux, en attendant bébé ou avec toute la tribu : des photos naturelles sur le sable ou dans l’eau, à l’heure dorée.'
      heroImage={heroImg}
      heroAlt='Couple sur la plage au coucher du soleil'
      whatsapp={WHATSAPP}
      cards={[
        { title: 'COUPLE', desc: 'Une balade à deux au coucher du soleil, sans pose figée.', image: coupleImg, alt: 'Couple sur la plage', to: '/famille-pays-basque', href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting couple au Pays Basque."), cta: 'Demander une séance couple' },
        { title: 'GROSSESSE', desc: 'Ventre rond sur le sable ou dans l’eau.', image: grossesseImg, alt: 'Femme enceinte au bord de l’océan', to: '/photographe-grossesse-pays-basque', cta: 'Voir la grossesse' },
        { title: 'FAMILLE', desc: 'Jeux, éclats de rire et lumière de fin de journée.', image: familleImg, alt: 'Famille dans l’eau', to: '/shooting-famille-bebe-eau-pays-basque', cta: 'Voir la famille' },
        { title: 'BÉBÉ NAGEUR', desc: 'Les premiers bains de bébé, en piscine ou à l’océan.', image: bebeImg, alt: 'Papa et bébé dans l’eau', to: '/shooting-bebe-nageur-pays-basque', cta: 'Voir le bébé nageur' },
      ]}
    />
  );
};

export default FamillePaysBasque;
