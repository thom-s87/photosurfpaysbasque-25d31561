import { createFileRoute } from "@tanstack/react-router";
import ReservationConfirmee from "@/pages/ReservationConfirmee";

export const Route = createFileRoute("/reservation-confirmee")({
  head: () => ({
    meta: [
      { title: "Réservation confirmée | PhotoSurf Pays Basque" },
      { name: "description", content: "Confirmation de ta réservation." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ReservationConfirmee,
});
