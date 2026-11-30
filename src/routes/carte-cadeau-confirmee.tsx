import { createFileRoute } from "@tanstack/react-router";
import CarteCadeauConfirmee from "@/pages/CarteCadeauConfirmee";

export const Route = createFileRoute("/carte-cadeau-confirmee")({
  head: () => ({
    meta: [
      { title: "Ta carte cadeau | PhotoSurfPaysBasque" },
      { name: "description", content: "Ta carte cadeau PhotoSurfPaysBasque." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CarteCadeauConfirmee,
});
