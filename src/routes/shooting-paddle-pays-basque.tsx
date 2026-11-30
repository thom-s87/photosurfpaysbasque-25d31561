import { createFileRoute } from "@tanstack/react-router";
import ShootingPaddlePaysBasque from "@/pages/ShootingPaddlePaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/shooting-paddle-pays-basque")({
  head: () => pageHead("/shooting-paddle-pays-basque"),
  component: ShootingPaddlePaysBasque,
});
