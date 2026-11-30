import { createFileRoute } from "@tanstack/react-router";
import PhotographeNatationPaysBasque from "@/pages/PhotographeNatationPaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/photographe-natation-pays-basque")({
  head: () => pageHead("/photographe-natation-pays-basque"),
  component: PhotographeNatationPaysBasque,
});
