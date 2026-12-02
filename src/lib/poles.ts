// The three main poles of the site, shared by the home page, the header menu
// and the pole pages. Sub-offers without a dedicated page open WhatsApp.
import sportImg from "@/assets/gallery/surfeuse-biarritz.jpg";
import familleImg from "@/assets/gallery/couple-goal-grossesse.JPG";
import groupesImg from "@/assets/evjf/evjf-8.jpg";

const wa = (text: string) => `https://wa.me/33695349187?text=${encodeURIComponent(text)}`;

export interface PoleItem { label: string; to?: string; href?: string }
export interface Pole {
  key: "sportif" | "famille" | "groupes";
  title: string;
  tagline: string;
  desc: string;
  image: string;
  alt: string;
  to: string;
  items: PoleItem[];
}

export const POLES: Pole[] = [
  {
    key: "sportif",
    title: "SPORTIF",
    tagline: "Surf et sports d’eau",
    desc: "Ta session surf, body, paddle, ou ton entraînement de natation, longe-côte ou apnée.",
    image: sportImg,
    alt: "Surfeuse sur une vague à Biarritz",
    to: "/sportif-pays-basque",
    items: [
      { label: "Surf", to: "/photographe-surf-anglet" },
      { label: "Body surf", to: "/photographe-body-surf-pays-basque" },
      { label: "Paddle", to: "/shooting-paddle-pays-basque" },
      { label: "Natation", to: "/photographe-natation-pays-basque" },
      { label: "Longe-côte", to: "/photographe-longe-cote-pays-basque" },
      { label: "Apnée", to: "/photographe-apnee-pays-basque" },
    ],
  },
  {
    key: "famille",
    title: "FAMILLE",
    tagline: "Couples, grossesse, famille",
    desc: "Des souvenirs à deux, à trois ou plus, sur le sable ou dans l’eau, à l’heure dorée.",
    image: familleImg,
    alt: "Couple sur la plage au coucher du soleil, Pays Basque",
    to: "/famille-pays-basque",
    items: [
      { label: "Couple", href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting couple au Pays Basque.") },
      { label: "Grossesse", to: "/photographe-grossesse-pays-basque" },
      { label: "Famille", to: "/shooting-famille-bebe-eau-pays-basque" },
      { label: "Bébé nageur", to: "/shooting-bebe-nageur-pays-basque" },
    ],
  },
  {
    key: "groupes",
    title: "GROUPES",
    tagline: "Team, EVJF, EVG, anniversaire",
    desc: "La bande à l’eau ou sur la plage : fous rires, photo de groupe et souvenirs à partager.",
    image: groupesImg,
    alt: "Bande de copines qui courent dans l’eau du lac d’Hossegor",
    to: "/groupes-pays-basque",
    items: [
      { label: "Team", href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting pour notre team / équipe au Pays Basque.") },
      { label: "EVJF", to: "/shooting-evjf-pays-basque" },
      { label: "EVG", href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting EVG au Pays Basque.") },
      { label: "Anniversaire", href: wa("Bonjour Thom 🌊 Je souhaite organiser un shooting pour un anniversaire au Pays Basque.") },
    ],
  },
];

/** "Depuis la plage" (Beach Shoot) and "Dans l’eau" (Aqua Shoot). */
export const MODES = [
  {
    key: "plage",
    title: "Depuis la plage",
    option: "Beach Shoot",
    desc: "Je te photographie et te filme au téléobjectif depuis le sable. Toute ta vague, même par grosse houle, et toi qui restes naturel.",
    points: ["Toutes les conditions de mer", "Plans larges et rapprochés", "Idéal pour suivre une session"],
  },
  {
    key: "eau",
    title: "Dans l’eau",
    option: "Aqua Shoot",
    desc: "Je suis à l’eau à côté de toi, avec mon caisson étanche. Des images au ras de la vague, impossibles depuis la plage.",
    points: ["Au cœur de l’action", "Vues sous-marines et à fleur d’eau", "Selon les conditions de mer"],
  },
] as const;
