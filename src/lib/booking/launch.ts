import { useEffect, useState } from "react";

/**
 * Go-live switch for the online booking, coordinated with the removal of the
 * old 45 €/h + packs model. Flip to true in the same release where Thom turns
 * on "Réservation en ligne ouverte" in /admin (and live Stripe keys are set).
 * Until then, the new parcours is visible only with ?apercu=1 (Stripe test mode).
 */
export const ONLINE_BOOKING_LIVE = false;

/**
 * New pricing (full pack photos + video, grid of the redesign) shown everywhere,
 * independently of online payment. While ONLINE_BOOKING_LIVE is false, customers
 * book through WhatsApp. Decided by Thom on 30/11/2026: the old 45 €/h + packs
 * model is withdrawn now.
 */
export const NEW_PRICING_LIVE = true;

const KEY = "psb-apercu";

/** ?apercu=1 turns the preview on for the browser session, ?apercu=0 turns it off. */
export function useBookingPreview(): boolean {
  const [apercu, setApercu] = useState(false);
  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search).get("apercu");
      if (p === "1") sessionStorage.setItem(KEY, "1");
      if (p === "0") sessionStorage.removeItem(KEY);
      setApercu(sessionStorage.getItem(KEY) === "1");
    } catch {
      setApercu(false);
    }
  }, []);
  return apercu;
}

/** Whether the new booking parcours and texts are shown. */
export function useOnlineBooking(): { visible: boolean; apercu: boolean } {
  const apercu = useBookingPreview();
  return { visible: ONLINE_BOOKING_LIVE || apercu, apercu };
}
