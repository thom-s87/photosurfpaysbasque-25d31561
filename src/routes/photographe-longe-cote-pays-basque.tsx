import { createFileRoute } from "@tanstack/react-router";
import PhotographeLongeCotePaysBasque from "@/pages/PhotographeLongeCotePaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/photographe-longe-cote-pays-basque")({
  head: () => pageHead("/photographe-longe-cote-pays-basque"),
  component: PhotographeLongeCotePaysBasque,
});
