import { useEffect } from "react";
import { setSeo, buildLocalBusiness, buildBreadcrumbs } from "@/lib/seo";
import { UniverseHub } from "@/components/UniverseHub";
import { ClubPartenaire } from "@/components/ClubPartenaire";
import heroImg from "@/assets/gallery/surfeuse-biarritz.jpg";
import surfImg from "@/assets/surf-anglet-hero.jpg";
import bodyImg from "@/assets/gallery/body-surfer-yellow.jpg";
import paddleImg from "@/assets/gallery/paddle-hero.jpg";
import natationImg from "@/assets/gallery/nageur-action-eau.jpg";
import longeImg from "@/assets/gallery/longe-cote-ocean.jpg";
import apneeImg from "@/assets/gallery/apnee-hero.jpg";

const WHATSAPP = "https://wa.me/33695349187?text=" + encodeURIComponent('Bonjour Thom 🌊 Je souhaite réserver une session photo surf / sport d’eau au Pays Basque.');
const wa = (t: string) => "https://wa.me/33695349187?text=" + encodeURIComponent(t);

const SportifPaysBasque = () => {
  useEffect(() => {
    setSeo({
      title: 'Photographe surf et sports d’eau au Pays Basque',
      description: 'Photos et vidéos de surf, body surf, paddle, natation, longe-côte et apnée à Anglet, Biarritz et dans le sud des Landes, depuis la plage ou dans l’eau.',
      path: "/sportif-pays-basque",
      image: heroImg,
      jsonLd: [
        buildLocalBusiness({ name: 'PhotoSurfPaysBasque — Sportif', description: 'Photos et vidéos de surf, body surf, paddle, natation, longe-côte et apnée à Anglet, Biarritz et dans le sud des Landes, depuis la plage ou dans l’eau.', path: "/sportif-pays-basque", image: heroImg }),
        buildBreadcrumbs([{ name: "Accueil", path: "/" }, { name: 'Sportif', path: "/sportif-pays-basque" }]),
      ],
    });
  }, []);
  return (
    <UniverseHub
      eyebrow='Sportif · Surf et sports d’eau'
      h1='Photos surf et sports d’eau au Pays Basque'
      intro='Surf, body surf, paddle, natation, longe-côte ou apnée : je te photographie et te filme depuis la plage ou dans l’eau, d’Anglet à Biarritz et dans le sud des Landes.'
      heroImage={heroImg}
      heroAlt='Surfeuse sur une vague au Pays Basque'
      whatsapp={WHATSAPP}
      extra={<ClubPartenaire />}
      cards={[
        { title: 'SURF', desc: 'Ta session sur les spots d’Anglet et de la côte.', image: surfImg, alt: 'Surfeur à Anglet', to: '/photographe-surf-anglet', cta: 'Voir le surf' },
        { title: 'BODY SURF', desc: 'Tes vagues sans planche, au ras de l’eau.', image: bodyImg, alt: 'Body surfeur dans une vague', to: '/photographe-body-surf-pays-basque', cta: 'Voir le body surf' },
        { title: 'PADDLE', desc: 'Balade ou session sur l’eau, au lever du jour.', image: paddleImg, alt: 'Paddle sur l’océan', to: '/shooting-paddle-pays-basque', cta: 'Voir le paddle' },
        { title: 'NATATION', desc: 'Entraînements, compétitions, vues sous l’eau.', image: natationImg, alt: 'Nageur en action', to: '/photographe-natation-pays-basque', cta: 'Voir la natation' },
        { title: 'LONGE-CÔTE', desc: 'Ton groupe ou ton club en pleine marche aquatique.', image: longeImg, alt: 'Longe-côte dans l’océan', to: '/photographe-longe-cote-pays-basque', cta: 'Voir le longe-côte' },
        { title: 'APNÉE', desc: 'Portraits et immersions dans le bleu basque.', image: apneeImg, alt: 'Apnéiste sous l’eau', to: '/photographe-apnee-pays-basque', cta: 'Voir l’apnée' },
      ]}
    />
  );
};

export default SportifPaysBasque;
