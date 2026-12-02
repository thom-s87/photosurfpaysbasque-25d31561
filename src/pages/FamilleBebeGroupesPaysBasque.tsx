import { UniverseHub } from "@/components/UniverseHub";
import heroImg from "@/assets/gallery/couple-goal-grossesse.JPG";
import familleImg from "@/assets/gallery/couple-goal-grossesse.JPG";
import bebeImg from "@/assets/bebe-nageur/bebe-nageur-1.jpg";
import evjfImg from "@/assets/evjf/evjf-4.jpg";

const WHATSAPP = "https://wa.me/33695349187?text=Bonjour%20Thom%20%F0%9F%8C%8A%20Je%20souhaite%20organiser%20une%20s%C3%A9ance%20famille%2C%20b%C3%A9b%C3%A9%20ou%20groupe%20au%20Pays%20Basque.";

const FamilleBebeGroupesPaysBasque = () => {


  return (
    <UniverseHub
      eyebrow="Famille, bébé & groupes · Pays Basque"
      h1="Shooting famille, bébé et groupes au Pays Basque"
      intro="Des souvenirs naturels à la plage, dans l'océan ou en piscine. Chaque séance est pensée pour capturer des moments vivants, spontanés et sincères."
      heroImage={heroImg}
      heroAlt="Famille et enfants à la plage au Pays Basque"
      whatsapp={WHATSAPP}
      categorie="famille"
      cards={[
        {
          title: "FAMILLE À LA PLAGE",
          desc: "Des photos naturelles entre jeux, éclats de rire et lumière de fin de journée.",
          image: familleImg,
          alt: "Shooting famille à la plage au Pays Basque",
          to: "/shooting-famille-bebe-eau-pays-basque",
          cta: "Découvrir les séances famille",
        },
        {
          title: "BÉBÉ NAGEUR",
          desc: "Un souvenir unique de votre bébé dans l'eau, en piscine ou dans l'océan.",
          image: bebeImg,
          alt: "Shooting bébé nageur au Pays Basque",
          to: "/shooting-bebe-nageur-pays-basque",
          cta: "Découvrir les séances bébé",
        },
        {
          title: "EVJF & GROUPES",
          desc: "Une activité originale au bord de l'océan pour garder des souvenirs vivants et spontanés.",
          image: evjfImg,
          alt: "Shooting EVJF et groupes au Pays Basque",
          to: "/shooting-evjf-pays-basque",
          cta: "Découvrir les séances de groupe",
        },
      ]}
    />
  );
};

export default FamilleBebeGroupesPaysBasque;
