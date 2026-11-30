import { createFileRoute } from "@tanstack/react-router";
import PhotographeGrossessePaysBasque from "@/pages/PhotographeGrossessePaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/photographe-grossesse-pays-basque")({
  head: () => pageHead("/photographe-grossesse-pays-basque"),
  component: PhotographeGrossessePaysBasque,
});
