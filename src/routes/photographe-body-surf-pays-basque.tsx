import { createFileRoute } from "@tanstack/react-router";
import PhotographeBodySurfPaysBasque from "@/pages/PhotographeBodySurfPaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/photographe-body-surf-pays-basque")({
  head: () => pageHead("/photographe-body-surf-pays-basque"),
  component: PhotographeBodySurfPaysBasque,
});
