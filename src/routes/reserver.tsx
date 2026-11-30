import { createFileRoute } from "@tanstack/react-router";
import Reserver from "@/pages/Reserver";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/reserver")({
  head: () => pageHead("/reserver"),
  component: Reserver,
});
