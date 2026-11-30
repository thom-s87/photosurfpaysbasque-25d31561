import { createFileRoute } from "@tanstack/react-router";
import CarteCadeauSurfPaysBasque from "@/pages/CarteCadeauSurfPaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/carte-cadeau-surf-pays-basque")({
  head: () => pageHead("/carte-cadeau-surf-pays-basque"),
  component: CarteCadeauSurfPaysBasque,
});
