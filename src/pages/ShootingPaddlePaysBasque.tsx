import { ServicePage } from "@/components/ServicePage";
import { ONLINE_BOOKING_LIVE } from "@/lib/booking/launch";
import { allLinks } from "@/components/DiscoverAlso";
import heroImg from "@/assets/paddle/paddle-3.jpg";
import p1 from "@/assets/paddle/paddle-1.jpg";
import p2 from "@/assets/paddle/paddle-2.jpg";
import p4 from "@/assets/paddle/paddle-4.jpg";
import p5 from "@/assets/paddle/paddle-5.jpg";
import p6 from "@/assets/paddle/paddle-6.jpg";
import yoga from "@/assets/evjf/evjf-6.jpg";

const WHATSAPP = "https://wa.me/33695349187?text=Bonjour%20Thom%20%F0%9F%8C%8A%20Je%20souhaite%20organiser%20une%20s%C3%A9ance%20photo%20paddle%20au%20Pays%20Basque.%20Pouvez-vous%20me%20renseigner%20sur%20les%20disponibilit%C3%A9s%20%3F";

const ShootingPaddlePaysBasque = () => (
  <ServicePage
    seo={{
      title: "Shooting paddle Pays Basque | Photos à l'eau",
      description: "Shooting paddle à Anglet, Biarritz et sur la côte basque. Photos depuis l'eau ou depuis la plage, pour solo, couple, groupe ou club.",
      keywords: "shooting paddle pays basque, photographe paddle anglet, stand up paddle biarritz",
      path: "/shooting-paddle-pays-basque",
    }}
    eyebrow="Paddle · Pays Basque"
    h1="Shooting paddle au Pays Basque"
    intro="Une séance photo sur l'eau, en stand up paddle : balade ou session sportive en mer, face au phare de Biarritz et à la Chambre d'Amour, ou cours de yoga paddle sur le lac d'Hossegor. Je te photographie et te filme depuis l'eau, au caisson, ou depuis la rive."
    heroAlt="Deux paddleurs en mer devant le phare de Biarritz, photographiés au ras de l’eau"
    heroImage={heroImg}
    whatsapp={WHATSAPP}
    galleryImages={[
      { src: p5, alt: "Paddleur en lycra de club, pagaie rouge, en mer au Pays Basque" },
      { src: p1, alt: "Paddleur à genoux sur sa planche, sourire, falaises d’Anglet en fond" },
      { src: p4, alt: "Coup de pagaie devant la plage et la maison basque de la Chambre d’Amour" },
      { src: p2, alt: "Chute en paddle face au phare de Biarritz" },
      { src: p6, alt: "Deux paddleurs côte à côte vers le large" },
      { src: yoga, alt: "Cours de yoga paddle sur le lac d’Hossegor, photographié depuis l’eau" },
    ]}
    process={[
      { title: "On échange par WhatsApp", desc: "Tu me dis tes envies, on choisit le spot et le créneau (idéalement matin ou golden hour)." },
      { title: "Séance sur l'eau", desc: "1h environ, en paddle, je shoote depuis l'eau ou la plage selon les conditions." },
      { title: "Galerie privée", desc: "Tu reçois ta galerie sous quelques jours et tu choisis tes photos préférées." },
    ]}
    pricing={
      <>
        {ONLINE_BOOKING_LIVE ? <>Pack complet photos + vidéo, prix selon le mode de prise de vue, affiché avant paiement sur la page <a href="/reserver" className="underline">Réserver une session</a>.</> : <>Pack complet photos + vidéo, prix selon le mode de prise de vue, détaillé dans les <a href="/#tarifs" className="underline">tarifs</a>.</>}
      </>
    }
    discoverLinks={[allLinks.surf, allLinks.bodysurf, allLinks.hubSurf]}
    hubHref="/surf-glisse-pays-basque"
    hubLabel="Retour à l'univers Surf & glisse"
    breadcrumb={[
      { name: "Accueil", path: "/" },
      { name: "Surf & glisse", path: "/surf-glisse-pays-basque" },
      { name: "Paddle", path: "/shooting-paddle-pays-basque" },
    ]}
    faqItems={[
      { question: "Où se déroule la séance paddle ?", answer: "Sur les plans d'eau calmes du Pays Basque : plages d'Anglet protégées, lac d'Hossegor ou spots glassy au lever du soleil selon les conditions." },
      { question: "Faut-il avoir son propre paddle ?", answer: "Non. Sur le lac d’Hossegor, Hossegor Lake Paddle (plage du Rey) loue des paddles, et je peux aussi te conseiller des loueurs sur Anglet et Biarritz." },
      { question: "Peut-on faire les photos pendant un cours de yoga paddle ?", answer: "Oui. Hossegor Lake Paddle, sur le lac d’Hossegor, propose du yoga paddle et des défis en équipe pour les groupes, EVJF et EVG. Tu réserves l’activité chez eux (hossegor-lake-paddle.com), et moi je te photographie et te filme depuis l’eau." },
      { question: "Combien de temps dure la session ?", answer: "Environ 1h sur l'eau, le temps de profiter de la lumière douce du matin ou du coucher de soleil." },
      { question: "Comment réserver ?", answer: "Un message WhatsApp suffit : on cale ensemble la date, le spot et le créneau selon la météo." },
    ]}
  />
);

export default ShootingPaddlePaysBasque;
