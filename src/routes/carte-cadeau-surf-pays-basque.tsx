import { createFileRoute } from "@tanstack/react-router";
import CarteCadeauSurfPaysBasque from "@/pages/CarteCadeauSurfPaysBasque";
import { absoluteAsset, absoluteUrl, BUSINESS_ID, faqJsonLd, pageHead } from "@/lib/site-pages";
import { GIFT_FAQ, giftCardJsonLd } from "@/lib/gift-card-content";
import giftCardImg from "@/assets/carte-cadeau-photosurf-pays-basque.jpg";

const PATH = "/carte-cadeau-surf-pays-basque";

export const Route = createFileRoute("/carte-cadeau-surf-pays-basque")({
  head: () => pageHead("/carte-cadeau-surf-pays-basque", {
    image: giftCardImg,
    jsonLd: [faqJsonLd(GIFT_FAQ), giftCardJsonLd(absoluteUrl(PATH), absoluteAsset(giftCardImg), BUSINESS_ID)],
  }),
  component: CarteCadeauSurfPaysBasque,
});
