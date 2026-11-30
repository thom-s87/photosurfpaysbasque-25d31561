import { createFileRoute } from "@tanstack/react-router";
import SportsAquatiquesPaysBasque from "@/pages/SportsAquatiquesPaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/sports-aquatiques-pays-basque")({
  head: () => pageHead("/sports-aquatiques-pays-basque"),
  component: SportsAquatiquesPaysBasque,
});
