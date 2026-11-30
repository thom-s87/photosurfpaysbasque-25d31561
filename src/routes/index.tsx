import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/")({
  head: () => pageHead("/"),
  component: Index,
});
