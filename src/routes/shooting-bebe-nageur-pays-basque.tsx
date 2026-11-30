import { createFileRoute } from "@tanstack/react-router";
import ShootingBebeNageurPaysBasque from "@/pages/ShootingBebeNageurPaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/shooting-bebe-nageur-pays-basque")({
  head: () => pageHead("/shooting-bebe-nageur-pays-basque"),
  component: ShootingBebeNageurPaysBasque,
});
