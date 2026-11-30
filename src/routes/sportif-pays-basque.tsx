import { createFileRoute } from "@tanstack/react-router";
import SportifPaysBasque from "@/pages/SportifPaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/sportif-pays-basque")({
  head: () => pageHead("/sportif-pays-basque"),
  component: SportifPaysBasque,
});
