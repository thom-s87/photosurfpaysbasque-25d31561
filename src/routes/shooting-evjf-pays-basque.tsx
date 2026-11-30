import { createFileRoute } from "@tanstack/react-router";
import ShootingEVJFPaysBasque from "@/pages/ShootingEVJFPaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/shooting-evjf-pays-basque")({
  head: () => pageHead("/shooting-evjf-pays-basque"),
  component: ShootingEVJFPaysBasque,
});
