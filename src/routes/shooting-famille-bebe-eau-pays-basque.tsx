import { createFileRoute } from "@tanstack/react-router";
import ShootingFamilleBebeEauPaysBasque from "@/pages/ShootingFamilleBebeEauPaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/shooting-famille-bebe-eau-pays-basque")({
  head: () => pageHead("/shooting-famille-bebe-eau-pays-basque"),
  component: ShootingFamilleBebeEauPaysBasque,
});
