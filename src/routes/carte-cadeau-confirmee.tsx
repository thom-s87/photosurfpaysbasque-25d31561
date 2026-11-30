import { createFileRoute } from "@tanstack/react-router";
import CarteCadeauConfirmee from "@/pages/CarteCadeauConfirmee";

export const Route = createFileRoute("/carte-cadeau-confirmee")({
  head: () => ({
    meta: [
      { title: "Ta carte cadeau | PhotoSurf Pays Basque" },
      { name: "description", content: "Ta carte cadeau PhotoSurf Pays Basque." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CarteCadeauConfirmee,
});
