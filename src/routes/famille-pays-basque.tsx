import { createFileRoute } from "@tanstack/react-router";
import FamillePaysBasque from "@/pages/FamillePaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/famille-pays-basque")({
  head: () => pageHead("/famille-pays-basque"),
  component: FamillePaysBasque,
});
