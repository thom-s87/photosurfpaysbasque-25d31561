import { createFileRoute } from "@tanstack/react-router";
import PhotographeBodySurfPaysBasque from "@/pages/PhotographeBodySurfPaysBasque";
import { ONLINE_BOOKING_LIVE } from "@/lib/booking/launch";

const description = ONLINE_BOOKING_LIVE
  ? "Spécialiste de la photo bodysurf au Pays Basque : tes vagues sans planche immortalisées à Anglet et Biarritz. Réservation en ligne."
  : "Spécialiste de la photo bodysurf au Pays Basque : tes vagues sans planche immortalisées à Anglet et Biarritz. Sessions dès 45 €.";

export const Route = createFileRoute("/photographe-body-surf-pays-basque")({
  head: () => ({
    meta: [
      { title: "Photographe bodysurf Pays Basque | Photos à l'eau" },
      { name: "description", content: description },
      { name: "keywords", content: "photographe surf pays basque, photo bodysurf anglet, bodysurf biarritz" },
      { property: "og:title", content: "Photographe bodysurf Pays Basque | Photos à l'eau" },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://photosurfpaysbasque.fr/photographe-body-surf-pays-basque" },
      { name: "twitter:title", content: "Photographe bodysurf Pays Basque | Photos à l'eau" },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "https://photosurfpaysbasque.fr/photographe-body-surf-pays-basque" }],
  }),
  component: PhotographeBodySurfPaysBasque,
});
