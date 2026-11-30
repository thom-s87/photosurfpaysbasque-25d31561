import { Button } from "@/components/ui/button";
import logoImg from "@/assets/logo-photosurfpaysbasque.png";
import { BookingButtons } from "@/components/booking/BookingButtons";
import { useOnlineBooking } from "@/lib/booking/launch";
import { DELIVERY_DELAY } from "@/lib/booking/terms";
import { useEffect, useState } from "react";
import type * as React from "react";
import { ChevronDown, MapPin } from "lucide-react";

const WHATSAPP_URL = "https://wa.me/33695349187?text=Bonjour%20Thom%20%F0%9F%8C%8A%20Je%20souhaite%20r%C3%A9server%20une%20session%20photo%20surf%20au%20Pays%20Basque.%20Voici%20mes%20disponibilit%C3%A9s%20%3A%20...";

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

export { WhatsAppIcon };

export const Hero = () => {
  const [scrollY, setScrollY] = useState(0);
  const online = useOnlineBooking();

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const parallaxOffset = scrollY * 0.3;

  return (
    <section id="accueil" className="relative min-h-screen flex items-end overflow-hidden retro-grain">
      {/* Background image with parallax */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-110"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=1920&q=80')`,
          transform: `translateY(${parallaxOffset}px) scale(1.1)`,
        }}
      />
      {/* Premium purple overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-night via-deep-purple/55 to-night/55" />
      {/* Sunset glow overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-hot-pink/5 to-sunset-orange/8" />
      {/* VHS scanlines */}
      <div className="absolute inset-0 bg-night/25" />
      <div className="absolute inset-0 vhs-lines" />
      
      <div className="container mx-auto relative z-10 px-4 pb-40 pt-32 min-[375px]:pt-36 md:pb-52 md:pt-40">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center" style={{ opacity: Math.max(0.9, 1 - Math.max(0, scrollY - 600) / 2000), transform: `translateY(${scrollY * 0.02}px)` }}>
          
                    
          <h1 className="mb-5 flex flex-col items-center min-[375px]:mb-7">
            <span className="sr-only">Photo surf Pays Basque — photographe surf et océan à Anglet, Biarritz et dans le sud des Landes</span>
            <span aria-hidden="true" className="logo-splash relative block w-full max-w-[560px] md:max-w-[760px]">
              {Array.from({ length: 22 }, (_, i) => (
                <span key={i} className="splash-drop" style={{ "--a": `${i * (360 / 22) + (i % 2 ? 8 : -5)}deg`, "--d": `clamp(110px, ${20 + (i % 4) * 7}vw, ${200 + (i % 4) * 70}px)`, "--s": `${6 + (i % 5) * 4}px`, "--t": `${(i % 6) * 45}ms` } as React.CSSProperties} />
              ))}
              {/* Liquid distortion: the logo takes shape like water settling. */}
              <svg viewBox="0 0 1200 275" className="logo-liquid relative z-10 block h-auto w-full overflow-visible">
                <defs>
                  <filter id="logo-liquid" x="-15%" y="-60%" width="130%" height="220%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.001 0.001" numOctaves="2" seed="4" result="noise">
                      <animate attributeName="baseFrequency" dur="2.2s" begin="0.5s" values="0.018 0.07;0.01 0.04;0.001 0.001" keyTimes="0;0.5;1" fill="freeze" />
                    </feTurbulence>
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G">
                      <animate attributeName="scale" dur="2.2s" begin="0.5s" values="220;70;0" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.2 0.6 0.3 1;0.2 0.6 0.3 1" fill="freeze" />
                    </feDisplacementMap>
                  </filter>
                </defs>
                <image href={logoImg} width="1200" height="275" filter="url(#logo-liquid)" />
              </svg>
            </span>
            <span aria-hidden="true" className="splash-ribbon mt-4 inline-block rounded-sm border-2 border-night bg-golden px-4 py-1.5 font-mono text-xs font-medium uppercase tracking-widest text-night min-[375px]:text-sm">De la plage à la vague · côte basque &amp; sud Landes</span>
          </h1>


          <p className="text-lg min-[375px]:text-xl md:text-2xl text-primary-foreground font-medium mb-2 min-[375px]:mb-3 max-w-xl">
            Shooting photo à Anglet, Biarritz & sud des Landes 📸
          </p>
          
          <p className="text-base min-[375px]:text-lg md:text-xl text-primary-foreground/80 font-light mb-5 min-[375px]:mb-6 max-w-xl">
            Capture tes meilleures vagues avec un photographe local spécialisé surf
          </p>

          <div className="flex items-center justify-center gap-2 text-primary-foreground/50 text-sm mb-6 min-[375px]:mb-8 max-w-xl text-left md:text-center">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span>Je shoote sur toute la côte d'Anglet, de la Petite Chambre d'Amour (VVF) jusqu'à La Barre, en passant par les Sables d'Or, Marinella, les Corsaires, la Madrague, les Dunes et les Cavaliers.</span>
          </div>

          <div className="max-w-xl">
            {online.visible ? (
              <BookingButtons tone="dark" showRedeem={false} className="items-center" />
            ) : (
            <Button
              size="lg"
              className="bg-gradient-sunset text-foreground px-6 min-[375px]:px-10 py-5 min-[375px]:py-7 text-sm min-[375px]:text-lg font-semibold rounded-full shadow-2xl hover:opacity-90 transition-opacity w-full min-[375px]:w-auto whitespace-normal text-center leading-tight animate-pulse-wave-yellow booking-hover shimmer-cta"
              asChild
            >
              <a href="#nos-univers">
                📸 Réserver ma session
              </a>
            </Button>
            )}
            <p className="text-primary-foreground/80 mt-3 text-sm">
              {online.visible ? `Photos et vidéos · Livraison en ${DELIVERY_DELAY} · Acompte en ligne` : `Pack photos + vidéo · Livraison en ${DELIVERY_DELAY}`}
            </p>
          </div>
        </div>
      </div>

      {/* Scroll down indicator */}
      <a
        href="#prises-de-vue"
        className="absolute bottom-[70px] md:bottom-[110px] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3 group"
        aria-label="Faire défiler vers le bas"
        style={{ opacity: Math.max(0.25, 1 - scrollY / 900) }}
      >
        <span className="text-xs md:text-sm tracking-[0.25em] uppercase font-semibold text-primary-foreground/90 group-hover:text-primary-foreground transition-colors drop-shadow-lg">
          Découvrir
        </span>
        <div className="relative w-11 h-11 md:w-14 md:h-14 rounded-full border-[3px] border-golden/80 flex items-center justify-center backdrop-blur-sm bg-night/50 group-hover:border-golden group-hover:bg-night/60 transition-all duration-300 animate-pulse-ring shadow-[0_0_20px_rgba(255,200,58,0.25)]">
          <ChevronDown className="w-5 h-5 md:w-7 md:h-7 text-golden animate-bounce-strong" />
        </div>
      </a>

      {/* Wave transition SVG */}
      <div className="wave-transition z-10">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="w-full h-[60px] md:h-[100px]">
          <path d="M0,80 C360,120 720,20 1080,80 C1260,110 1380,90 1440,80 L1440,120 L0,120 Z" fill="hsl(30 50% 97%)" />
        </svg>
      </div>
    </section>
  );
};
