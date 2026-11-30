import { createFileRoute } from "@tanstack/react-router";
import ShootingGrossessePaysBasque from "@/pages/ShootingGrossessePaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/shooting-grossesse-pays-basque")({
  head: () => pageHead("/shooting-grossesse-pays-basque"),
  component: ShootingGrossessePaysBasque,
});
