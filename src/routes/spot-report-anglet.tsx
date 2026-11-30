import { createFileRoute } from "@tanstack/react-router";
import SpotReportAnglet from "@/pages/SpotReportAnglet";
import { pageHead } from "@/lib/site-pages";

export const Route = createFileRoute("/spot-report-anglet")({
  head: () => pageHead("/spot-report-anglet"),
  component: SpotReportAnglet,
});
