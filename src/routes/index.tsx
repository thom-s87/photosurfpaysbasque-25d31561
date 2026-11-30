import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";
import { ONLINE_BOOKING_LIVE } from "@/lib/booking/launch";

const description = ONLINE_BOOKING_LIVE
  ? "Photographe surf Pays Basque : photos et vidéos depuis la plage ou dans l'eau à Anglet et Biarritz. Surf, famille, grossesse et sports aquatiques. Réservation en ligne."
  : "Photographe surf Pays Basque : sessions photo dans l'eau à Anglet et Biarritz dès 45 €. Surf, famille, grossesse et sports aquatiques. Réservation WhatsApp.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Photographe surf Anglet & Biarritz | Pays Basque" },
      { name: "description", content: description },
      { name: "keywords", content: "photographe surf anglet, photographe surf biarritz, photographe surf pays basque, photo surf anglet" },
      { property: "og:title", content: "Photographe surf Anglet & Biarritz | Pays Basque" },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://photosurfpaysbasque.fr/" },
      { name: "twitter:title", content: "Photographe surf Anglet & Biarritz | Pays Basque" },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "https://photosurfpaysbasque.fr/" }],
  }),
  component: Index,
});
