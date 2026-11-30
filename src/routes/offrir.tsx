import { createFileRoute } from "@tanstack/react-router";
import OffrirSeance from "@/pages/OffrirSeance";

export const Route = createFileRoute("/offrir")({
  head: () => ({
    meta: [
      { title: "Offrir une séance photo surf | Carte cadeau PhotoSurf Pays Basque" },
      { name: "description", content: "Offre une séance photo ou vidéo surf au Pays Basque : paiement en ligne, carte cadeau prête à imprimer, valable 12 mois." },
      { property: "og:title", content: "Offrir une séance photo surf | Carte cadeau PhotoSurf Pays Basque" },
      { property: "og:description", content: "Offre une séance photo ou vidéo surf au Pays Basque : paiement en ligne, carte cadeau prête à imprimer, valable 12 mois." },
      { property: "og:url", content: "https://photosurfpaysbasque.fr/offrir" },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: "https://photosurfpaysbasque.fr/offrir" }],
  }),
  component: OffrirSeance,
});
