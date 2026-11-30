import { createFileRoute } from "@tanstack/react-router";
import GroupesPaysBasque from "@/pages/GroupesPaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/groupes-pays-basque")({
  head: () => pageHead("/groupes-pays-basque"),
  component: GroupesPaysBasque,
});
