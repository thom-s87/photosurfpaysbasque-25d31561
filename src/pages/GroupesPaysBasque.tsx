import { UniverseHub } from "@/components/UniverseHub";
import heroImg from "@/assets/evjf/evjf-8.jpg";
import teamImg from "@/assets/gallery/surf-club.jpg";
import evjfImg from "@/assets/evjf/evjf-4.jpg";
import evgImg from "@/assets/surf-anglet-lifestyle.jpg";
import annivImg from "@/assets/gallery/surf-club.jpg";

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
      cards={[
        { title: 'TEAM', desc: 'Ton équipe, ton club ou tes collègues réunis à l’océan.', image: teamImg, alt: 'Groupe de surfeurs d’un club', to: '/groupes-pays-basque', href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting pour notre team / équipe au Pays Basque."), cta: 'Demander une séance team' },
        { title: 'EVJF', desc: 'La future mariée et sa bande, sur le sable ou dans l’eau, jusqu’au yoga paddle à Hossegor.', image: evjfImg, alt: 'Amies en EVJF au bord de l’eau', to: '/shooting-evjf-pays-basque', cta: 'Voir l’EVJF' },
        { title: 'EVG', desc: 'Surf, body ou baignade entre potes, défis photo compris.', image: evgImg, alt: 'Surfeurs entre amis', to: '/groupes-pays-basque', href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting EVG au Pays Basque."), cta: 'Demander une séance EVG' },
        { title: 'ANNIVERSAIRE', desc: 'Un anniversaire au coucher du soleil, photo de groupe incluse.', image: annivImg, alt: 'Coucher de soleil sur l’océan', to: '/groupes-pays-basque', href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting pour un anniversaire au Pays Basque."), cta: 'Demander une séance anniversaire' },
      ]}
    />
  );
};

export default GroupesPaysBasque;
