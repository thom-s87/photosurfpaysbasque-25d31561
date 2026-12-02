// Content of the gift card page: gift ideas by occasion and FAQ.
// The FAQ is rendered on the page AND as FAQPage JSON-LD (same text), so
// Google and AI assistants read exactly what visitors read.
import { PRICE_GRID } from "./booking/grid.ts";
import { giftCardPolicy } from "./gift-card-policy.ts";

const eur = (c: number) => `${Math.round(c / 100)} €`;
const from = (ids: string[]) => eur(Math.min(...PRICE_GRID.filter((r) => ids.includes(r.id)).map((r) => r.priceCents)));
const prices = PRICE_GRID.map((r) => r.priceCents);
export const GIFT_LOW_CENTS = Math.min(...prices);
export const GIFT_HIGH_CENTS = Math.max(...prices);

/** What can be offered, with the starting price and the page that shows it. */
export const GIFT_IDEAS = [
  { title: "Pour un surfeur ou une surfeuse", text: "Ses plus belles vagues en photo et en vidéo, depuis la plage ou dans l’eau à côté de lui.", from: from(["surf-1h-plage"]), path: "/photographe-surf-anglet" },
  { title: "Pour un couple", text: "Une balade à deux au coucher du soleil, les pieds dans l’eau. Idéal pour la Saint-Valentin ou un anniversaire de rencontre.", from: from(["couple-plage", "couple-eau"]), path: "/famille-pays-basque" },
  { title: "Pour une future maman", text: "Un shooting grossesse sur la plage ou dans l’eau, un souvenir unique de ces quelques mois.", from: from(["grossesse-plage", "grossesse-eau"]), path: "/shooting-grossesse-pays-basque" },
  { title: "Pour toute la famille", text: "Parents, enfants, grands-parents : jeux dans les vagues et lumière dorée. Bébé nageur aussi.", from: from(["famille-plage", "famille-eau", "bebe-nageur-eau"]), path: "/famille-pays-basque" },
  { title: "Pour un EVJF, un EVG ou une team", text: "Jusqu’à 10 personnes, sur le sable ou en yoga paddle à Hossegor.", from: from(["groupe-plage", "groupe-eau"]), path: "/shooting-evjf-pays-basque" },
  { title: "Pour un sportif", text: "Bodysurf, paddle, natation, longe-côte : son sport, en images.", from: from(["sports-eau-plage", "sports-eau-eau"]), path: "/sportif-pays-basque" },
] as const;

export const GIFT_OCCASIONS = ["Noël", "Anniversaire", "Saint-Valentin", "Fête des mères", "Fête des pères", "Naissance à venir", "EVJF · EVG", "Départ, retraite", "Juste pour faire plaisir"] as const;

export const GIFT_FAQ: { question: string; answer: string }[] = [
  {
    question: "Quelle idée cadeau originale offrir au Pays Basque ?",
    answer: `Une séance photo et vidéo avec un photographe surf, sur la plage ou dans l’océan, à Anglet, Biarritz ou ailleurs sur la côte basque. La carte cadeau PhotoSurfPaysBasque est valable sur toutes les séances : surf, couple, grossesse, famille, bébé nageur, EVJF, EVG et groupes, à partir de ${eur(GIFT_LOW_CENTS)}.`,
  },
  {
    question: "Quel cadeau offrir à un surfeur ou une surfeuse ?",
    answer: `Une carte cadeau surf PhotoSurfPaysBasque : une session photo et vidéo de ses vagues, depuis la plage au téléobjectif ou dans l’eau à côté de lui, à Anglet, Biarritz ou Hossegor. Dès ${eur(GIFT_LOW_CENTS)} pour 1 h depuis la plage, toutes les photos et la vidéo retouchées incluses. Le cadeau que tout surfeur rêve de recevoir : se voir enfin surfer.`,
  },
  {
    question: "Combien coûte la carte cadeau ?",
    answer: `À partir de ${eur(GIFT_LOW_CENTS)} pour une session surf d’1 h depuis la plage. Tu choisis toi-même la séance et ses options (plage ou eau, durée, type de séance) : le prix s’affiche avant de payer. C’est toujours le pack complet photos + vidéo, sans supplément caché ; seul le déplacement hors Anglet, Biarritz et Bayonne se règle le jour de la séance.`,
  },
  {
    question: "Comment reçoit-on la carte cadeau ?",
    answer: "Par e-mail, juste après le paiement en ligne : une carte prête à imprimer ou à transférer, avec un code unique et sa date de validité. Parfait pour un cadeau de Noël de dernière minute.",
  },
  {
    question: "Combien de temps la carte cadeau est-elle valable ?",
    answer: `${giftCardPolicy.validityMonths} mois à compter de l’achat. La personne qui la reçoit choisit elle-même son créneau en ligne avec son code.`,
  },
  {
    question: "Et s’il ne fait pas beau le jour de la séance ?",
    answer: "Si l’océan ou la météo ne permettent pas la séance, elle est reportée sans frais : le droit à la séance est toujours conservé. Un report à la demande de la personne est aussi accepté.",
  },
  {
    question: "Faut-il savoir surfer pour recevoir cette carte cadeau ?",
    answer: "Non. La carte est valable aussi pour une séance couple, grossesse, famille, bébé nageur ou entre amis, sur le sable ou au bord de l’eau. Pour le surf, tous les niveaux sont les bienvenus.",
  },
  {
    question: "La carte cadeau marche-t-elle au tarif adhérent de l’Anglet Surf Club ?",
    answer: "Oui. Si la personne qui reçoit est adhérente, saisis son code adhérent au moment de l’achat : la séance est à −50 %. Elle présentera sa carte du club le jour de la séance.",
  },
];

/** Product + price range of the gift card, for search engines. */
export function giftCardJsonLd(url: string, image: string, businessId: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#carte-cadeau`,
    name: "Carte cadeau PhotoSurfPaysBasque",
    description: "Carte cadeau pour une séance photo et vidéo au Pays Basque, sur la plage ou dans l’eau : surf, couple, grossesse, famille, bébé nageur, EVJF, EVG, groupes. Pack complet photos + vidéo.",
    image,
    brand: { "@id": businessId },
    category: "Carte cadeau, expérience",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: (GIFT_LOW_CENTS / 100).toFixed(2),
      highPrice: (GIFT_HIGH_CENTS / 100).toFixed(2),
      offerCount: PRICE_GRID.length,
      availability: "https://schema.org/InStock",
      url,
      seller: { "@id": businessId },
    },
  };
}
