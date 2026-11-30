import { useEffect, useState } from "react";
import { getBookingCatalog } from "@/lib/booking/booking.functions";
import type { Offer } from "@/lib/booking/pricing";

export interface Catalog { available: boolean; open: boolean; testMode: boolean; maxParticipants: number; giftCardValidityMonths: number; offers: Offer[] }

export function useCatalog(apercu: boolean) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  useEffect(() => {
    let cancelled = false;
    getBookingCatalog({ data: { apercu } })
      .then((c) => { if (!cancelled) setCatalog(c as Catalog); })
      .catch(() => { if (!cancelled) setCatalog({ available: false, open: false, testMode: false, maxParticipants: 3, giftCardValidityMonths: 12, offers: [] }); });
    return () => { cancelled = true; };
  }, [apercu]);
  return catalog;
}
