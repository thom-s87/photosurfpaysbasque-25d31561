import { createFileRoute } from "@tanstack/react-router";
import FamillePaysBasque from "@/pages/FamillePaysBasque";

const title = 'Shooting couple, grossesse et famille au Pays Basque';
const description = 'Séances photo couple, grossesse, famille et bébé nageur à Anglet, Biarritz et dans le sud des Landes, sur la plage ou dans l’eau.';
const url = "https://photosurfpaysbasque.fr/famille-pays-basque";

export const Route = createFileRoute("/famille-pays-basque")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  }),
  component: FamillePaysBasque,
});
