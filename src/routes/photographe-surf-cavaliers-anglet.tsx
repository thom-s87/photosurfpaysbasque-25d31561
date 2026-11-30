import { createFileRoute } from "@tanstack/react-router";
import PhotographeSurfCavaliersAnglet from "@/pages/PhotographeSurfCavaliersAnglet";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/photographe-surf-cavaliers-anglet")({
  head: () => pageHead("/photographe-surf-cavaliers-anglet"),
  component: PhotographeSurfCavaliersAnglet,
});
