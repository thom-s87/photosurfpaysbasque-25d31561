import { createFileRoute } from "@tanstack/react-router";
import PhotographeApneePaysBasque from "@/pages/PhotographeApneePaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/photographe-apnee-pays-basque")({
  head: () => pageHead("/photographe-apnee-pays-basque"),
  component: PhotographeApneePaysBasque,
});
