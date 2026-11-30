import { createFileRoute } from "@tanstack/react-router";
import PhotographeSurfAnglet from "@/pages/PhotographeSurfAnglet";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/photographe-surf-anglet")({
  head: () => pageHead("/photographe-surf-anglet"),
  component: PhotographeSurfAnglet,
});
