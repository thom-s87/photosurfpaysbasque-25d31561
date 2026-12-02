import { UniverseHub } from "@/components/UniverseHub";
import heroImg from "@/assets/gallery/couple-goal-grossesse.JPG";
import coupleImg from "@/assets/grossesse/couple-balade-robe-blanche.jpg";
import grossesseImg from "@/assets/grossesse-hero.jpg";
import familleImg from "@/assets/pere_et_fils_surf.JPG";
import bebeImg from "@/assets/bebe-nageur/bebe-nageur-1.jpg";

const WHATSAPP = "https://wa.me/33695349187?text=" + encodeURIComponent('Bonjour Thom 🌊 Je souhaite organiser une séance couple, grossesse ou famille au Pays Basque.');
const wa = (t: string) => "https://wa.me/33695349187?text=" + encodeURIComponent(t);

const FamillePaysBasque = () => {
  return (
    <UniverseHub
      eyebrow='Famille · Couples, grossesse, famille'
      h1='Shooting couple, grossesse et famille au Pays Basque'
      intro='À deux, en attendant bébé ou avec toute la tribu : des photos naturelles sur le sable ou dans l’eau, à l’heure dorée.'
      heroImage={heroImg}
      heroAlt='Couple sur la plage au coucher du soleil'
      whatsapp={WHATSAPP}
      categorie="famille"
      cards={[
        { title: 'COUPLE', desc: 'Une balade à deux au coucher du soleil, sans pose figée.', image: coupleImg, alt: 'Couple en balade au coucher du soleil sur la côte basque', to: '/famille-pays-basque', href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting couple au Pays Basque."), cta: 'Demander une séance couple' },
        { title: 'GROSSESSE', desc: 'Ventre rond sur le sable ou dans l’eau.', image: grossesseImg, alt: 'Femme enceinte au bord de l’océan', to: '/photographe-grossesse-pays-basque', cta: 'Voir la grossesse' },
        { title: 'FAMILLE', desc: 'Jeux, éclats de rire et lumière de fin de journée.', image: familleImg, alt: 'Père et fils qui surfent ensemble', to: '/shooting-famille-bebe-eau-pays-basque', cta: 'Voir la famille' },
        { title: 'BÉBÉ NAGEUR', desc: 'Les premiers bains de bébé, en piscine ou à l’océan.', image: bebeImg, alt: 'Bébé nageur qui rit dans le bassin', to: '/shooting-bebe-nageur-pays-basque', cta: 'Voir le bébé nageur' },
      ]}
    />
  );
};

export default FamillePaysBasque;
