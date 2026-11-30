import { createFileRoute } from "@tanstack/react-router";
import UtiliserCarteCadeau from "@/pages/UtiliserCarteCadeau";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/utiliser-ma-carte-cadeau")({
  head: () => pageHead("/utiliser-ma-carte-cadeau"),
  component: UtiliserCarteCadeau,
});
