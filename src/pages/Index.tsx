import { Header } from "@/components/Header";
import { TopBanner } from "@/components/TopBanner";
import { TrustStrip } from "@/components/TrustStrip";
import { Hero } from "@/components/Hero";
import { Story } from "@/components/Story";
import { ModesPriseDeVue } from "@/components/ModesPriseDeVue";
import { Poles } from "@/components/Poles";
import { UrgencyBanner } from "@/components/UrgencyBanner";
import { SessionLibre } from "@/components/SessionLibre";
import { Tarifs } from "@/components/Tarifs";
import { GiftCardSection } from "@/components/GiftCardSection";
import { Gallery } from "@/components/Gallery";
import { Tirages } from "@/components/Tirages";
import { GoogleReviews } from "@/components/GoogleReviews";
import { FAQ } from "@/components/FAQ";
import { SessionForm } from "@/components/SessionForm";
import { ContactCTA } from "@/components/ContactCTA";
import { SeoAccordion } from "@/components/SeoAccordion";
import { Footer } from "@/components/Footer";
import { MobileFixedCTA } from "@/components/MobileFixedCTA";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SectionCTA } from "@/components/SectionCTA";
import { SurfEnClub } from "@/components/SurfEnClub";
import { SessionLibrePopup } from "@/components/SessionLibrePopup";
import { useOnlineBooking } from "@/lib/booking/launch";

const Index = () => {
  const online = useOnlineBooking();
  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <TopBanner />
      <Header />
      <main>
        {/* 1. PhotoSurfPaysBasque  2. Les deux prises de vue  3. Les trois pôles */}
        <Hero />
        <ModesPriseDeVue />
        <Poles />
        <TrustStrip />
        <Story />
        <SectionCTA />
        <SurfEnClub />
        <UrgencyBanner />
        <SessionLibre />
        <Tarifs />
        <GiftCardSection />
        <Gallery />
        <SectionCTA />
        <Tirages />
        <SectionCTA />
        <GoogleReviews />
        <FAQ />
        {/* Request form for WhatsApp bookings; replaced by online booking at launch. */}
        {!online.visible && <SessionForm />}
        <ContactCTA />
        <SeoAccordion />
      </main>
      <Footer />
      <MobileFixedCTA />
      <FloatingWhatsApp />
      <SessionLibrePopup />

      {/* LocalBusiness / Photographer JSON-LD : défini une seule fois dans __root.tsx */}
    </div>
  );
};

export default Index;
