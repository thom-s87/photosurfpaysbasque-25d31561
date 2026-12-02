import { UniverseHub } from "@/components/UniverseHub";
import heroImg from "@/assets/evjf/evjf-8.jpg";
import teamImg from "@/assets/gallery/surf-club.jpg";
import evjfImg from "@/assets/evjf/evjf-4.jpg";
import annivImg from "@/assets/evjf/evjf-7.jpg";

const WHATSAPP = "https://wa.me/33695349187?text=" + encodeURIComponent('Bonjour Thom 🌊 Je souhaite organiser un shooting de groupe au Pays Basque.');
const wa = (t: string) => "https://wa.me/33695349187?text=" + encodeURIComponent(t);

const GroupesPaysBasque = () => {
  return (
    <UniverseHub
      eyebrow='Groupes · Team, EVJF, EVG, anniversaire'
      h1='Shooting de groupe au Pays Basque'
      intro='Ta team, ton EVJF, ton EVG ou ton anniversaire : la bande à l’eau ou sur la plage, des fous rires et une vraie photo de groupe.'
      heroImage={heroImg}
      heroAlt='Bande de copines qui courent dans l’eau du lac d’Hossegor'
      whatsapp={WHATSAPP}
      categorie="groupes"
      cards={[
        { title: 'TEAM', desc: 'Ton équipe, ton club ou tes collègues réunis à l’océan.', image: teamImg, alt: 'Groupe de surfeurs d’un club', to: '/groupes-pays-basque', href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting pour notre team / équipe au Pays Basque."), cta: 'Demander une séance team' },
        { title: 'EVJF · EVG', desc: 'La future mariée ou le futur marié et sa bande, sur le sable ou dans l’eau, jusqu’au yoga paddle à Hossegor.', image: evjfImg, alt: 'EVJF entre copines sur la plage de Biarritz', to: '/shooting-evjf-pays-basque', cta: 'Voir l’EVJF · EVG' },
        { title: 'ANNIVERSAIRE', desc: 'Un anniversaire au coucher du soleil, photo de groupe incluse.', image: annivImg, alt: 'Bande d’amis qui s’éclabousse au bord du lac d’Hossegor', to: '/groupes-pays-basque', href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting pour un anniversaire au Pays Basque."), cta: 'Demander une séance anniversaire' },
      ]}
    />
  );
};

export default GroupesPaysBasque;
