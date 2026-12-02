import { UniverseHub } from "@/components/UniverseHub";
import heroImg from "@/assets/gallery/surf-de-nuit-feminin.jpg";
import surfImg from "@/assets/gallery/surfeur-pro-competition.jpg";
import bodyImg from "@/assets/gallery/body-surfer-yellow.jpg";
import paddleImg from "@/assets/paddle/paddle-5.jpg";

const WHATSAPP = "https://wa.me/33695349187?text=Bonjour%20Thom%20%F0%9F%8C%8A%20Je%20souhaite%20r%C3%A9server%20une%20session%20photo%20surf%2C%20body%20surf%20ou%20paddle%20au%20Pays%20Basque.";

const SurfGlissePaysBasque = () => {


  return (
    <UniverseHub
      eyebrow="Surf & glisse · Pays Basque"
      h1="Photographe surf, body surf et paddle au Pays Basque"
      intro="Que tu sois sur une planche, dans les vagues ou sur l'eau au lever du soleil, je capture tes sessions dans leur environnement naturel. Découvre les différentes prestations disponibles à Anglet et sur les spots du Pays Basque."
      heroImage={heroImg}
      heroAlt="Surf de nuit féminin au Pays Basque"
      whatsapp={WHATSAPP}
      categorie="sportif"
      cards={[
        {
          title: "SURF",
          desc: "Photos et vidéos de tes sessions surf sur les spots d'Anglet et du Pays Basque.",
          image: surfImg,
          alt: "Photographe surf Anglet Pays Basque",
          to: "/photographe-surf-anglet",
          cta: "Découvrir le surf",
        },
        {
          title: "BODY SURF",
          desc: "Capture tes trajectoires, tes vagues et tes performances directement dans l'eau.",
          image: bodyImg,
          alt: "Photographe body surf au Pays Basque",
          to: "/photographe-body-surf-pays-basque",
          cta: "Découvrir le body surf",
        },
        {
          title: "PADDLE",
          desc: "Des images naturelles sur l'eau pour une session sportive ou contemplative.",
          image: paddleImg,
          alt: "Paddleur à la pagaie rouge en mer au Pays Basque",
          to: "/shooting-paddle-pays-basque",
          cta: "Découvrir le paddle",
        },
      ]}
    />
  );
};

export default SurfGlissePaysBasque;
