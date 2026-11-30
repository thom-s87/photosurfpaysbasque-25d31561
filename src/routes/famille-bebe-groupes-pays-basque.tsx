import { createFileRoute } from "@tanstack/react-router";
import FamilleBebeGroupesPaysBasque from "@/pages/FamilleBebeGroupesPaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/famille-bebe-groupes-pays-basque")({
  head: () => pageHead("/famille-bebe-groupes-pays-basque"),
  component: FamilleBebeGroupesPaysBasque,
});
