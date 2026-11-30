import { createFileRoute } from "@tanstack/react-router";
import Admin from "@/pages/Admin";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Espace Thom | PhotoSurf Pays Basque" },
      { name: "description", content: "Gestion des réservations." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Admin,
});
