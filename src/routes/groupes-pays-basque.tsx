import { createFileRoute } from "@tanstack/react-router";
import GroupesPaysBasque from "@/pages/GroupesPaysBasque";

const title = 'Shooting groupe, EVJF, EVG et anniversaire au Pays Basque';
const description = 'Shootings photo et vidéo de groupe au Pays Basque : team et club, EVJF, EVG, anniversaire, sur la plage ou dans l’eau à Anglet et Biarritz.';
const url = "https://photosurfpaysbasque.fr/groupes-pays-basque";

export const Route = createFileRoute("/groupes-pays-basque")({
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
  component: GroupesPaysBasque,
});
