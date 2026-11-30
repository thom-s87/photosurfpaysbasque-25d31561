import { createFileRoute } from "@tanstack/react-router";
import SpotPhotoPetiteChambreAmourAnglet from "@/pages/SpotPhotoPetiteChambreAmourAnglet";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/spot-photo-petite-chambre-amour-anglet")({
  head: () => pageHead("/spot-photo-petite-chambre-amour-anglet"),
  component: SpotPhotoPetiteChambreAmourAnglet,
});
