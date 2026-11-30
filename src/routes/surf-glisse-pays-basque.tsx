import { createFileRoute } from "@tanstack/react-router";
import SurfGlissePaysBasque from "@/pages/SurfGlissePaysBasque";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/surf-glisse-pays-basque")({
  head: () => pageHead("/surf-glisse-pays-basque"),
  component: SurfGlissePaysBasque,
});
