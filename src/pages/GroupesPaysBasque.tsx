import { useEffect } from "react";
import { setSeo, buildLocalBusiness, buildBreadcrumbs } from "@/lib/seo";
import { UniverseHub } from "@/components/UniverseHub";
import heroImg from "@/assets/gallery/duo-friends.jpg";
import teamImg from "@/assets/gallery/surf-club.jpg";
import evjfImg from "@/assets/gallery/duo-friends.jpg";
import evgImg from "@/assets/surf-anglet-lifestyle.jpg";
import annivImg from "@/assets/gallery/surf-coucher-soleil.jpg";

const WHATSAPP = "https://wa.me/33695349187?text=" + encodeURIComponent('Bonjour Thom 🌊 Je souhaite organiser un shooting de groupe au Pays Basque.');
const wa = (t: string) => "https://wa.me/33695349187?text=" + encodeURIComponent(t);

const GroupesPaysBasque = () => {
  useEffect(() => {
    setSeo({
      title: 'Shooting groupe, EVJF, EVG et anniversaire au Pays Basque',
      description: 'Shootings photo et vidéo de groupe au Pays Basque : team et club, EVJF, EVG, anniversaire, sur la plage ou dans l’eau à Anglet et Biarritz.',
      path: "/groupes-pays-basque",
      image: heroImg,
      jsonLd: [
        buildLocalBusiness({ name: 'PhotoSurfPaysBasque — Groupes', description: 'Shootings photo et vidéo de groupe au Pays Basque : team et club, EVJF, EVG, anniversaire, sur la plage ou dans l’eau à Anglet et Biarritz.', path: "/groupes-pays-basque", image: heroImg }),
        buildBreadcrumbs([{ name: "Accueil", path: "/" }, { name: 'Groupes', path: "/groupes-pays-basque" }]),
      ],
    });
  }, []);
  return (
    <UniverseHub
      eyebrow='Groupes · Team, EVJF, EVG, anniversaire'
      h1='Shooting de groupe au Pays Basque'
      intro='Ta team, ton EVJF, ton EVG ou ton anniversaire : la bande à l’eau ou sur la plage, des fous rires et une vraie photo de groupe.'
      heroImage={heroImg}
      heroAlt='Amies qui rient au bord de l’océan'
      whatsapp={WHATSAPP}
      cards={[
        { title: 'TEAM', desc: 'Ton équipe, ton club ou tes collègues réunis à l’océan.', image: teamImg, alt: 'Groupe de surfeurs d’un club', to: '/groupes-pays-basque', href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting pour notre team / équipe au Pays Basque."), cta: 'Demander une séance team' },
        { title: 'EVJF', desc: 'La future mariée et sa bande, à l’eau et sur le sable.', image: evjfImg, alt: 'Amies en EVJF au bord de l’eau', to: '/shooting-evjf-pays-basque', cta: 'Voir l’EVJF' },
        { title: 'EVG', desc: 'Surf, body ou baignade entre potes, défis photo compris.', image: evgImg, alt: 'Surfeurs entre amis', to: '/groupes-pays-basque', href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting EVG au Pays Basque."), cta: 'Demander une séance EVG' },
        { title: 'ANNIVERSAIRE', desc: 'Un anniversaire au coucher du soleil, photo de groupe incluse.', image: annivImg, alt: 'Coucher de soleil sur l’océan', to: '/groupes-pays-basque', href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting pour un anniversaire au Pays Basque."), cta: 'Demander une séance anniversaire' },
      ]}
    />
  );
};

export default GroupesPaysBasque;
