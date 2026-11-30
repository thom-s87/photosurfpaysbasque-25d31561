import { createFileRoute } from "@tanstack/react-router";
import PhotographeSurfAnglet from "@/pages/PhotographeSurfAnglet";
import { ONLINE_BOOKING_LIVE } from "@/lib/booking/launch";

const description = ONLINE_BOOKING_LIVE
  ? "Photographe surf à Anglet : shooting depuis la plage ou dans l'eau au VVF, Cavaliers, Sables d'Or et La Barre. Réservation et acompte en ligne, galerie livrée sous 48 à 72 h."
  : "Photographe surf à Anglet : shooting dans l'eau au VVF, Cavaliers, Sables d'Or et La Barre. Sessions dès 45 €, photos livrées en 48 h.";

export const Route = createFileRoute("/photographe-surf-anglet")({
  head: () => ({
    meta: [
      { title: "Photographe surf Anglet | Shooting photo dans l'eau" },
      { name: "description", content: description },
      { name: "keywords", content: "photographe surf anglet, photo surf anglet, photographe surf pays basque" },
      { property: "og:title", content: "Photographe surf Anglet | Shooting photo dans l'eau" },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://photosurfpaysbasque.fr/photographe-surf-anglet" },
      { name: "twitter:title", content: "Photographe surf Anglet | Shooting photo dans l'eau" },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "https://photosurfpaysbasque.fr/photographe-surf-anglet" }],
  }),
  component: PhotographeSurfAnglet,
});
