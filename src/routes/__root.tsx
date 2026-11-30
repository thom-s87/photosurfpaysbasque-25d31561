import type { QueryClient } from "@tanstack/react-query";
import { ONLINE_BOOKING_LIVE } from "@/lib/booking/launch";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import NotFound from "@/pages/NotFound";
import appCss from "../styles.css?url";
import logoUrl from "@/assets/logo-photosurfpaysbasque.png";
import heroUrl from "@/assets/surf-anglet-hero.jpg";
import { AREA_SERVED, BUSINESS_ID, SITE_NAME, SITE_URL, WEBSITE_ID } from "@/lib/site-pages";

// Business identity shared by every page (pages link to it by @id).
const LOCAL_BUSINESS_JSONLD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      alternateName: ["Photo Surf Pays Basque", "PhotoSurf Pays Basque"],
      inLanguage: "fr-FR",
      publisher: { "@id": BUSINESS_ID },
    },
    {
      "@type": ["LocalBusiness", "Photographer"],
      "@id": BUSINESS_ID,
      name: SITE_NAME,
      alternateName: ["Photographe surf Anglet", "Thom, photographe surf Pays Basque"],
      description:
        "Photographe et vidéaste de l'océan à Anglet : shootings surf, grossesse, famille, groupes et événements, depuis la plage au téléobjectif ou dans l'eau au caisson, sur la côte basque et dans le sud des Landes.",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}${logoUrl}`,
      image: `${SITE_URL}${heroUrl}`,
      telephone: "+33695349187",
      founder: { "@type": "Person", name: "Thom", jobTitle: "Photographe et vidéaste surf" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Anglet",
        addressRegion: "Nouvelle-Aquitaine",
        postalCode: "64600",
        addressCountry: "FR",
      },
      geo: { "@type": "GeoCoordinates", latitude: 43.505, longitude: -1.541 },
      areaServed: AREA_SERVED.map((name) => ({ "@type": "City", name })),
      ...(ONLINE_BOOKING_LIVE ? { priceRange: "€€" } : { priceRange: "45€ - 150€" }),
      currenciesAccepted: "EUR",
      openingHours: "Mo-Su 07:00-20:00",
      sameAs: ["https://www.instagram.com/photosurfpaysbasque"],
      contactPoint: [{
        "@type": "ContactPoint",
        contactType: "Réservation",
        telephone: "+33695349187",
        url: "https://wa.me/33695349187",
        availableLanguage: ["fr", "en"],
      }],
      potentialAction: {
        "@type": "ReserveAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: ONLINE_BOOKING_LIVE ? `${SITE_URL}/reserver` : "https://wa.me/33695349187",
          inLanguage: "fr",
          actionPlatform: ["http://schema.org/DesktopWebPlatform", "http://schema.org/MobileWebPlatform"],
        },
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Shootings photo et vidéo",
        itemListElement: [
          { "@type": "Offer", itemOffered: { "@id": `${SITE_URL}/sportif-pays-basque#service` } },
          { "@type": "Offer", itemOffered: { "@id": `${SITE_URL}/famille-pays-basque#service` } },
          { "@type": "Offer", itemOffered: { "@id": `${SITE_URL}/groupes-pays-basque#service` } },
          { "@type": "Offer", itemOffered: { "@id": `${SITE_URL}/carte-cadeau-surf-pays-basque#service` } },
        ],
      },
      knowsAbout: [
        "Photographie de surf", "Vidéo de surf", "Photographie dans l'eau", "Shooting grossesse",
        "Shooting famille à la plage", "Bébé nageur", "EVJF et EVG", "Photographie d'événements sportifs",
        "Body surf", "Paddle", "Natation en eau libre", "Apnée", "Longe-côte",
      ],
    },
  ],
});

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: "Photographe Surf Pays Basque | Anglet · Biarritz" },
      {
        name: "description",
        content:
          ONLINE_BOOKING_LIVE
            ? "📸 Photographe surf à Anglet & Biarritz. Photos et vidéos depuis la plage ou dans l'eau. Réserve ton créneau en ligne, ou pose tes questions sur WhatsApp."
            : "📸 Photographe surf à Anglet & Biarritz. Capture ta session dans l'eau dès 45€. Réservation rapide par WhatsApp ou tél. Réponse en 15 min !",
      },
      {
        name: "keywords",
        content:
          "photographe surf anglet, photographe pays basque, photographe plage anglet, surf photography basque country, photo surf biarritz",
      },
      { name: "author", content: "Thom · PhotoSurfPaysBasque" },
      { name: "robots", content: "index, follow" },
      {
        name: "google-site-verification",
        content: "nrIIfTcjJoPYWK3KaHw9uyejBMIXZElJFZOSYiphK3s",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_FR" },
      {
        property: "og:title",
        content: "Photographe Surf Pays Basque | Anglet · Biarritz",
      },
      {
        property: "og:description",
        content:
          ONLINE_BOOKING_LIVE
            ? "Photographe surf à Anglet & Biarritz. Photos et vidéos depuis la plage ou dans l'eau. Famille, grossesse, natation. Réservation en ligne."
            : "Photographe surf à Anglet & Biarritz. Sessions photo à l'eau dès 45€. Famille, grossesse, natation. Réservation WhatsApp.",
      },
      { property: "og:url", content: "https://photosurfpaysbasque.fr/" },
      {
        property: "og:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/aPmmDO7Wh8YPQRbxqfycBxoLn7d2/social-images/social-1768856753811-Capture d'écran site web.png",
      },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "PhotoSurfPaysBasque — Photographe surf Anglet, Pays Basque",
      },
      {
        name: "twitter:description",
        content:
          "Photographe de l'océan au Pays Basque. Sessions photo surf, famille, grossesse et sports aquatiques.",
      },
      {
        name: "twitter:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/aPmmDO7Wh8YPQRbxqfycBxoLn7d2/social-images/social-1768856753811-Capture d'écran site web.png",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/favicon.png" },
      { rel: "shortcut icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://images.unsplash.com", crossOrigin: "anonymous" },
      {
        rel: "preload",
        as: "image",
        href: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=1920&q=80",
        fetchPriority: "high",
      },
    ],
    scripts: [
      { type: "application/ld+json", children: LOCAL_BUSINESS_JSONLD },
      {
        src: "https://www.googletagmanager.com/gtag/js?id=G-1H2HKRC4J1",
        async: true,
      },
      {
        children:
          "window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-1H2HKRC4J1');",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Outlet />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-6 px-5 text-center">
      <h1 className="font-display text-4xl tracking-wider">
        Cette page n'a pas pu se charger
      </h1>
      <p className="text-muted-foreground max-w-md">
        Une erreur est survenue. Réessaie ou reviens à l'accueil.
      </p>
      <div className="flex gap-4">
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="bg-primary text-primary-foreground px-6 py-3 rounded-md font-semibold"
        >
          Réessayer
        </button>
        <a
          href="/"
          className="border border-border px-6 py-3 rounded-md font-semibold"
        >
          Retour à l'accueil
        </a>
      </div>
    </div>
  );
}
