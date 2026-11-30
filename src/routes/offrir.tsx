import { createFileRoute } from "@tanstack/react-router";
import OffrirSeance from "@/pages/OffrirSeance";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/offrir")({
  head: () => pageHead("/offrir"),
  component: OffrirSeance,
});
