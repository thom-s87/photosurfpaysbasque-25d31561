import { ServicePage } from "@/components/ServicePage";
import { ONLINE_BOOKING_LIVE } from "@/lib/booking/launch";
import { allLinks } from "@/components/DiscoverAlso";
import heroImg from "@/assets/bebe-nageur/bebe-nageur-3.jpg";
import b1 from "@/assets/bebe-nageur/bebe-nageur-1.jpg";
import b2 from "@/assets/bebe-nageur/bebe-nageur-2.jpg";
import b4 from "@/assets/bebe-nageur/bebe-nageur-4.jpg";
import b5 from "@/assets/bebe-nageur/bebe-nageur-5.jpg";
import b6 from "@/assets/bebe-nageur/bebe-nageur-6.jpg";
import papa from "@/assets/gallery/dad-and-baby.jpg";

const WHATSAPP = "https://wa.me/33695349187?text=Bonjour%20Thom%20%F0%9F%8C%8A%20Je%20souhaite%20organiser%20une%20s%C3%A9ance%20photo%20b%C3%A9b%C3%A9%20nageur.%20Pouvez-vous%20me%20renseigner%20sur%20les%20disponibilit%C3%A9s%20%3F";

const ShootingBebeNageurPaysBasque = () => (
  <ServicePage
    seo={{
      title: "Shooting bébé nageur Pays Basque | Photos dans l'eau",
      description: "Séance photo bébé nageur au Pays Basque, en piscine ou dans l'eau, pour des souvenirs doux, naturels et sécurisés.",
      keywords: "shooting bébé nageur pays basque, photo bébé piscine anglet, photographe bébé eau biarritz",
      path: "/shooting-bebe-nageur-pays-basque",
    }}
    eyebrow="Bébé nageur · Pays Basque"
    h1="Shooting bébé nageur au Pays Basque"
    intro="Un souvenir unique de votre bébé dans l'eau, en piscine ou dans l'océan, dans un cadre rassurant et bienveillant. Des images douces, naturelles et pleines d'émotion."
    heroImage={heroImg}
    heroAlt="Bébé nageur qui regarde l’objectif, dans les bras de sa maman, en piscine"
    whatsapp={WHATSAPP}
    galleryImages={[
      { src: b1, alt: "Bébé qui rit aux éclats dans le bassin" },
      { src: b2, alt: "Maman et bébé, fous rires dans l’eau" },
      { src: b4, alt: "Bébé qui applaudit dans la piscine" },
      { src: papa, alt: "Papa et bébé dans l’eau, photo noir et blanc" },
      { src: b6, alt: "Petite nageuse avec ses lunettes, tout sourire" },
      { src: b5, alt: "Enfant qui saute dans le bassin, bras écartés" },
    ]}
    process={[
      { title: "On en parle", desc: "Tu m'expliques l'âge de bébé, le lieu (piscine privée, océan, bassin bébé nageur) et tes envies." },
      { title: "Séance courte et douce", desc: "30 à 45 min, au rythme de bébé, avec un parent dans l'eau pour le rassurer." },
      { title: "Galerie privée", desc: "Tu reçois la galerie quelques jours plus tard, prête à imprimer ou à partager." },
    ]}
    pricing={
      <>
        {ONLINE_BOOKING_LIVE ? <>Pack complet photos + vidéo, prix selon le mode de prise de vue, affiché avant paiement sur la page <a href="/reserver" className="underline">Réserver une session</a>. Tirages premium disponibles.</> : <>Pack complet photos + vidéo, tarif bébé nageur détaillé dans les <a href="/#tarifs" className="underline">tarifs</a>. Tirages premium disponibles.</>}
      </>
    }
    discoverLinks={[allLinks.famille, allLinks.grossesse, allLinks.hubFamille]}
    hubHref="/famille-bebe-groupes-pays-basque"
    hubLabel="Retour à l'univers Famille, bébé & groupes"
    breadcrumb={[
      { name: "Accueil", path: "/" },
      { name: "Famille, bébé & groupes", path: "/famille-bebe-groupes-pays-basque" },
      { name: "Bébé nageur", path: "/shooting-bebe-nageur-pays-basque" },
    ]}
    faqItems={[
      { question: "À partir de quel âge peut-on faire une séance bébé nageur ?", answer: "Dès que bébé est à l'aise dans l'eau, souvent à partir de 4-6 mois. On adapte toujours la séance à son rythme." },
      { question: "Où se déroule la séance ?", answer: "En piscine privée, en bassin bébé nageur ou dans l'océan selon la saison et le confort de bébé. On choisit ensemble." },
      { question: "Combien de temps dure une séance ?", answer: "30 à 45 minutes, c'est l'idéal pour respecter la fatigue de bébé tout en capturant de vraies émotions." },
      { question: "Un parent doit-il être dans l'eau ?", answer: "Oui, toujours. La présence d'un parent rassure bébé et permet des photos pleines de complicité." },
    ]}
  />
);

export default ShootingBebeNageurPaysBasque;
