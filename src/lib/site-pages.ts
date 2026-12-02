// Single source of truth for every public page: title, description, place in
// the site (breadcrumb) and structured data. Route files call pageHead() so
// Google, visitors and AI assistants all read the same server-rendered
// information. Titles of pages that already rank are kept as they are.
import { ONLINE_BOOKING_LIVE } from "@/lib/booking/launch";
import { giftCardPolicy, giftCardPrice } from "@/lib/gift-card-policy";
import ogDefault from "@/assets/surf-anglet-hero.jpg";

export const SITE_URL = "https://photosurfpaysbasque.fr";
export const SITE_NAME = "PhotoSurfPaysBasque";
export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Where Thom shoots: Basque coast and southern Landes. */
export const AREA_SERVED = [
  "Anglet", "Biarritz", "Bayonne", "Bidart", "Guéthary", "Saint-Jean-de-Luz", "Hendaye",
  "Tarnos", "Ondres", "Labenne", "Capbreton", "Hossegor", "Seignosse",
];

export type Pole = "sportif" | "famille" | "groupes";

export interface SitePage {
  path: string;
  /** Short name used in breadcrumbs and in the services list. */
  name: string;
  title: string;
  description: string;
  parent?: string;
  pole?: Pole;
  /** Service described by the page (schema.org Service). */
  service?: string;
  /** false: kept online but asked not to be indexed. */
  index?: boolean;
  keywords?: string;
}

const live = ONLINE_BOOKING_LIVE;

const PAGES: SitePage[] = [
  {
    path: "/", name: "Accueil",
    title: "Photographe surf Anglet & Biarritz | Pays Basque",
    description: live
      ? "Photographe surf Pays Basque : photos et vidéos depuis la plage ou dans l'eau à Anglet, Biarritz et dans le sud des Landes. Surf, grossesse, famille, groupes et événements. Réservation et carte cadeau en ligne."
      : "Photographe surf Pays Basque : photos et vidéos depuis la plage ou dans l'eau à Anglet, Biarritz et dans le sud des Landes. Surf, grossesse, famille, groupes et événements. Pack photos + vidéo, carte cadeau.",
    keywords: "photographe surf anglet, photographe surf biarritz, photographe surf pays basque, photo surf anglet, shooting surf pays basque",
  },
  // Poles -------------------------------------------------------------------
  {
    path: "/sportif-pays-basque", name: "Sportif", parent: "/", pole: "sportif", service: "Shooting photo et vidéo surf et sports d'eau",
    title: "Photographe surf et sports d’eau au Pays Basque",
    description: "Photos et vidéos de surf, body surf, paddle, natation, longe-côte et apnée à Anglet, Biarritz et dans le sud des Landes, depuis la plage ou dans l’eau.",
  },
  {
    path: "/famille-pays-basque", name: "Famille", parent: "/", pole: "famille", service: "Shooting photo couple, grossesse et famille à la plage ou dans l'eau",
    title: "Shooting couple, grossesse et famille au Pays Basque",
    description: "Séances photo couple, grossesse, famille et bébé nageur à Anglet, Biarritz et dans le sud des Landes, sur la plage ou dans l’eau.",
  },
  {
    path: "/groupes-pays-basque", name: "Groupes", parent: "/", pole: "groupes", service: "Shooting photo et vidéo de groupe et d'événement",
    title: "Shooting groupe, EVJF, EVG et anniversaire au Pays Basque",
    description: "Shootings photo et vidéo de groupe et d’événement au Pays Basque : team et club, EVJF, EVG, anniversaire, sur la plage ou dans l’eau à Anglet et Biarritz.",
  },
  // Sportif ------------------------------------------------------------------
  {
    path: "/photographe-surf-anglet", name: "Photographe surf Anglet", parent: "/sportif-pays-basque", pole: "sportif", service: "Shooting photo et vidéo surf",
    title: "Photographe surf Anglet | Shooting photo dans l'eau",
    description: live
      ? "Photographe surf à Anglet : shooting depuis la plage ou dans l'eau au VVF, Cavaliers, Sables d'Or et La Barre. Réservation en ligne, galerie photos et vidéo livrée sous 48 à 72 h."
      : "Photographe surf à Anglet : shooting depuis la plage ou dans l'eau au VVF, Cavaliers, Sables d'Or et La Barre. Pack photos + vidéo, galerie livrée sous 48 à 72 h.",
    keywords: "photographe surf anglet, photo surf anglet, photographe surf pays basque",
  },
  {
    path: "/photographe-surf-cavaliers-anglet", name: "Surf aux Cavaliers", parent: "/photographe-surf-anglet", pole: "sportif", service: "Shooting photo surf aux Cavaliers",
    title: "Photographe surf Cavaliers Anglet | Photos à l'eau",
    description: "Photographe surf aux Cavaliers à Anglet : shooting depuis la plage ou dans l'eau sur ce beach break puissant, photos et vidéo en haute résolution.",
  },
  {
    path: "/spot-photo-petite-chambre-amour-anglet", name: "Petite Chambre d'Amour", parent: "/photographe-surf-anglet", pole: "sportif", service: "Shooting photo surf à la Petite Chambre d'Amour",
    title: "Photo surf Petite Chambre d'Amour | Anglet",
    description: "Spot photo de la Petite Chambre d'Amour (VVF) à Anglet : conditions, meilleurs horaires et shooting surf depuis la digue ou dans l'eau avec un photographe surf du Pays Basque.",
  },
  {
    path: "/spot-report-anglet", name: "Spot report Anglet", parent: "/photographe-surf-anglet", pole: "sportif",
    title: "Spot report Anglet | Conditions surf & photo du jour",
    description: "Conditions surf à Anglet : houle, vent, marée sur le VVF et la Chambre d'Amour, et conseils pour caler ta session photo avec un photographe surf.",
  },
  {
    path: "/photographe-body-surf-pays-basque", name: "Body surf", parent: "/sportif-pays-basque", pole: "sportif", service: "Shooting photo body surf",
    title: "Photographe bodysurf Pays Basque | Photos à l'eau",
    description: live
      ? "Spécialiste de la photo bodysurf au Pays Basque : tes vagues sans planche immortalisées à Anglet et Biarritz, depuis la plage ou dans l'eau. Réservation en ligne."
      : "Spécialiste de la photo bodysurf au Pays Basque : tes vagues sans planche immortalisées à Anglet et Biarritz, depuis la plage ou dans l'eau. Pack photos + vidéo.",
  },
  {
    path: "/photographe-natation-pays-basque", name: "Natation", parent: "/sportif-pays-basque", pole: "sportif", service: "Shooting photo natation et triathlon",
    title: "Photographe natation Pays Basque | Open water & triathlon",
    description: "Shooting natation pour nageurs, triathlètes et clubs au Pays Basque : piscine, eau libre et océan à Anglet et Biarritz.",
  },
  {
    path: "/photographe-apnee-pays-basque", name: "Apnée", parent: "/sportif-pays-basque", pole: "sportif", service: "Shooting photo apnée",
    title: "Photographe apnée Pays Basque | Photos sous-marines",
    description: "Photographe apnée au Pays Basque : images sous-marines et de surface pour apnéistes à Anglet, Biarritz et sur la côte basque.",
  },
  {
    path: "/photographe-longe-cote-pays-basque", name: "Longe-côte", parent: "/sportif-pays-basque", pole: "sportif", service: "Reportage photo longe-côte",
    title: "Photographe longe-côte Pays Basque | Groupes & clubs",
    description: "Photographe longe-côte au Pays Basque : reportage photo pour clubs et groupes de marche aquatique à Anglet, Biarritz et alentours.",
  },
  {
    path: "/shooting-paddle-pays-basque", name: "Paddle", parent: "/sportif-pays-basque", pole: "sportif", service: "Shooting photo paddle et SUP",
    title: "Shooting paddle & SUP Pays Basque | Anglet, Biarritz",
    description: "Séance photo paddle et SUP au Pays Basque : lumière du matin, océan et côte basque. Shooting à Anglet, Biarritz et Hossegor.",
  },
  {
    path: "/surf-glisse-pays-basque", name: "Surf, body surf et paddle", parent: "/sportif-pays-basque", pole: "sportif", service: "Shooting photo surf, body surf et paddle",
    title: "Photos surf, bodysurf & paddle au Pays Basque",
    description: "Sessions photo et vidéo surf, bodysurf, bodyboard et paddle à Anglet, Biarritz et sur toute la côte basque, par un photographe surf Pays Basque.",
  },
  {
    path: "/sports-aquatiques-pays-basque", name: "Sports aquatiques", parent: "/sportif-pays-basque", pole: "sportif", service: "Shooting photo sports aquatiques",
    title: "Photographe sports aquatiques Pays Basque | Anglet",
    description: "Photos et vidéos pour clubs, athlètes et passionnés : natation, apnée, longe-côte et paddle à Anglet, Biarritz et sur la côte basque.",
  },
  // Famille ------------------------------------------------------------------
  {
    path: "/photographe-grossesse-pays-basque", name: "Grossesse", parent: "/famille-pays-basque", pole: "famille", service: "Shooting photo grossesse à la plage ou dans l'eau",
    title: "Photographe grossesse Pays Basque | Plage & océan",
    description: "Séance photo grossesse au Pays Basque, à la plage ou dans l'eau, à Anglet et Biarritz. Images naturelles, douces et authentiques.",
  },
  {
    path: "/shooting-grossesse-pays-basque", name: "Grossesse à Anglet", parent: "/photographe-grossesse-pays-basque", pole: "famille", service: "Shooting grossesse au coucher du soleil",
    title: "Shooting grossesse Anglet | Photos sunset & océan",
    description: "Shooting grossesse à Anglet entre plage, lumière dorée et océan. Une séance douce, naturelle et adaptée aux futures mamans.",
  },
  {
    path: "/shooting-famille-bebe-eau-pays-basque", name: "Famille et bébé à l'eau", parent: "/famille-pays-basque", pole: "famille", service: "Shooting photo famille et bébé à l'eau",
    title: "Shooting famille & bébé à l'eau | Pays Basque",
    description: "Photos de famille et bébé à l'eau au Pays Basque : souvenirs sur les plages d'Anglet et Biarritz, depuis le bord ou dans l'eau.",
  },
  {
    path: "/shooting-bebe-nageur-pays-basque", name: "Bébé nageur", parent: "/famille-pays-basque", pole: "famille", service: "Shooting photo bébé nageur",
    title: "Photographe bébé nageur Pays Basque | Anglet & Biarritz",
    description: "Séance photo bébé nageur au Pays Basque : premiers instants dans l'eau, images douces et naturelles à Anglet et Biarritz.",
  },
  {
    path: "/famille-bebe-groupes-pays-basque", name: "Famille, bébé et groupes", parent: "/famille-pays-basque", pole: "famille", service: "Shooting photo famille, bébé et groupe",
    title: "Shooting famille, bébé & groupes au Pays Basque",
    description: "Séances famille à la plage, bébé nageur et shootings de groupe au Pays Basque. Des souvenirs naturels et vivants à Anglet et Biarritz.",
  },
  // Groupes ------------------------------------------------------------------
  {
    path: "/shooting-evjf-pays-basque", name: "EVJF · EVG", parent: "/groupes-pays-basque", pole: "groupes", service: "Shooting photo EVJF et EVG",
    title: "Photographe EVJF Biarritz | Shooting plage & océan",
    description: "Shooting EVJF et EVG à Biarritz, Anglet et Hossegor : photos et vidéo à la plage ou dans l'eau, yoga paddle, ambiance fun, océan, sunset et souvenirs de groupe.",
  },
  // Carte cadeau et réservation ---------------------------------------------
  {
    path: "/carte-cadeau-surf-pays-basque", name: "Carte cadeau", parent: "/", service: "Carte cadeau shooting photo surf",
    title: "Carte cadeau shooting surf Pays Basque | PhotoSurfPaysBasque",
    description: `Carte cadeau surf au Pays Basque dès ${giftCardPrice} : la séance au choix (surf, couple, grossesse, famille, groupe), pack photos + vidéo inclus. Valable ${giftCardPolicy.validityMonths} mois, un report accepté. Anglet et Biarritz.`,
  },
  {
    path: "/reserver", name: "Réserver", parent: "/", index: live,
    title: "Réserver une séance photo surf | PhotoSurfPaysBasque",
    description: "Réserve en ligne ta séance photo et vidéo au Pays Basque, depuis la plage ou dans l’eau : pack complet photos + vidéo, prix total affiché, créneau confirmé par e-mail.",
  },
  {
    path: "/offrir", name: "Offrir une séance", parent: "/carte-cadeau-surf-pays-basque", index: live,
    title: "Offrir une séance photo surf | Carte cadeau PhotoSurfPaysBasque",
    description: `Offre une séance photo et vidéo au Pays Basque : paiement en ligne, carte cadeau prête à imprimer, valable ${giftCardPolicy.validityMonths} mois.`,
  },
  {
    path: "/utiliser-ma-carte-cadeau", name: "Utiliser ma carte cadeau", parent: "/carte-cadeau-surf-pays-basque", index: live,
    title: "Utiliser ma carte cadeau | PhotoSurfPaysBasque",
    description: "Saisis le code de ta carte cadeau PhotoSurfPaysBasque et choisis ton créneau dans le calendrier.",
  },
];

export const SITE_PAGES: Readonly<Record<string, SitePage>> = Object.fromEntries(PAGES.map((p) => [p.path, p]));
export const ALL_PAGES: readonly SitePage[] = PAGES;

export const absoluteUrl = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);
export const absoluteAsset = (src: string) => (src.startsWith("http") ? src : `${SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`);

/** Home → pole → page. */
export function breadcrumbTrail(path: string): SitePage[] {
  const trail: SitePage[] = [];
  let p: SitePage | undefined = SITE_PAGES[path];
  for (let i = 0; p && i < 6; i++) { trail.unshift(p); p = p.parent ? SITE_PAGES[p.parent] : undefined; }
  return trail;
}

/** schema.org Service offered by the business, for the page's topic. */
export function serviceJsonLd(path: string) {
  const page = SITE_PAGES[path];
  if (!page) throw new Error(`Unknown page ${path}`);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(path)}#service`,
    name: page.service ?? page.name,
    serviceType: page.service ?? page.name,
    description: page.description,
    url: absoluteUrl(path),
    provider: { "@id": BUSINESS_ID },
    areaServed: AREA_SERVED.map((name) => ({ "@type": "City", name })),
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: live ? `${SITE_URL}/reserver` : "https://wa.me/33695349187",
      servicePhone: "+33695349187",
    },
  };
}

function pageJsonLd(page: SitePage) {
  const url = absoluteUrl(page.path);
  const trail = breadcrumbTrail(page.path);
  const graph: object[] = [{
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: "fr-FR",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": BUSINESS_ID },
    ...(trail.length > 1 ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
  }];
  if (trail.length > 1) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: trail.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, item: absoluteUrl(p.path) })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

type Head = {
  meta: Array<Record<string, string>>;
  links: Array<Record<string, string>>;
  scripts: Array<{ type: string; children: string }>;
};

/** Server-rendered head for a public page. Extra JSON-LD (FAQ…) can be added. */
export function pageHead(path: string, opts: { jsonLd?: object[]; image?: string } = {}): Head {
  const page = SITE_PAGES[path];
  if (!page) throw new Error(`Unknown page ${path}`);
  const url = absoluteUrl(path);
  const image = absoluteAsset(opts.image ?? ogDefault);
  const meta: Array<Record<string, string>> = [
    { title: page.title },
    { name: "description", content: page.description },
    { name: "robots", content: page.index === false ? "noindex, follow" : "index, follow, max-image-preview:large" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "fr_FR" },
    { property: "og:type", content: "website" },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: page.title },
    { name: "twitter:description", content: page.description },
    { name: "twitter:image", content: image },
  ];
  if (page.keywords) meta.push({ name: "keywords", content: page.keywords });
  return {
    meta,
    links: [{ rel: "canonical", href: url }],
    scripts: [pageJsonLd(page), ...(page.service ? [serviceJsonLd(path)] : []), ...(opts.jsonLd ?? [])].map((d) => ({ type: "application/ld+json", children: JSON.stringify(d) })),
  };
}

/** FAQ structured data from the questions shown on the page. */
export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })),
  };
}
