import { createFileRoute } from "@tanstack/react-router";
import Reserver from "@/pages/Reserver";

export const Route = createFileRoute("/reserver")({
  head: () => ({
    meta: [
      { title: "Réserver une session photo surf à Anglet | PhotoSurf Pays Basque" },
      { name: "description", content: "Réserve en ligne ta session photo ou vidéo surf à Anglet, depuis la plage ou dans l’eau : choisis ton créneau, paie l’acompte, reçois la confirmation par e-mail." },
      { property: "og:title", content: "Réserver une session photo surf à Anglet | PhotoSurf Pays Basque" },
      { property: "og:description", content: "Réserve en ligne ta session photo ou vidéo surf à Anglet, depuis la plage ou dans l’eau : choisis ton créneau, paie l’acompte, reçois la confirmation par e-mail." },
      { property: "og:url", content: "https://photosurfpaysbasque.fr/reserver" },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: "https://photosurfpaysbasque.fr/reserver" }],
  }),
  component: Reserver,
});
