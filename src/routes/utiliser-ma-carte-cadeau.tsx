import { createFileRoute } from "@tanstack/react-router";
import UtiliserCarteCadeau from "@/pages/UtiliserCarteCadeau";

export const Route = createFileRoute("/utiliser-ma-carte-cadeau")({
  head: () => ({
    meta: [
      { title: "Utiliser ma carte cadeau | PhotoSurf Pays Basque" },
      { name: "description", content: "Saisis le code de ta carte cadeau PhotoSurf Pays Basque et choisis ton créneau." },
      { property: "og:title", content: "Utiliser ma carte cadeau | PhotoSurf Pays Basque" },
      { property: "og:description", content: "Saisis le code de ta carte cadeau PhotoSurf Pays Basque et choisis ton créneau." },
      { property: "og:url", content: "https://photosurfpaysbasque.fr/utiliser-ma-carte-cadeau" },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: "https://photosurfpaysbasque.fr/utiliser-ma-carte-cadeau" }],
  }),
  component: UtiliserCarteCadeau,
});
