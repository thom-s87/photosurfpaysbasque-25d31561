import { createFileRoute } from "@tanstack/react-router";
import SportifPaysBasque from "@/pages/SportifPaysBasque";

const title = 'Photographe surf et sports d’eau au Pays Basque';
const description = 'Photos et vidéos de surf, body surf, paddle, natation, longe-côte et apnée à Anglet, Biarritz et dans le sud des Landes, depuis la plage ou dans l’eau.';
const url = "https://photosurfpaysbasque.fr/sportif-pays-basque";

export const Route = createFileRoute("/sportif-pays-basque")({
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
  component: SportifPaysBasque,
});
