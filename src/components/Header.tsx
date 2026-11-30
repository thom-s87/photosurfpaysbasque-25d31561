import { Instagram, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { useOnlineBooking } from "@/lib/booking/launch";
import logoImg from "@/assets/logo-photosurf.png";
import { PHONE_TEL, PHONE_DISPLAY } from "@/lib/contact";

const WHATSAPP_URL = "https://wa.me/33695349187?text=Bonjour%20Thom%20%F0%9F%8C%8A%20Je%20souhaite%20r%C3%A9server%20une%20session%20photo%20surf%20au%20Pays%20Basque.%20Voici%20mes%20disponibilit%C3%A9s%20%3A%20...";
const INSTAGRAM_URL = "https://www.instagram.com/photosurfpaysbasque?igsh=MTBybTU2ejM2bDB5dQ%3D%3D&utm_source=qr";

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

export const Header = () => {
  const online = useOnlineBooking();
  return (
    <header className="fixed top-[30px] w-full bg-night/85 backdrop-blur-md z-50 border-b border-primary-foreground/10">
      <div className="container mx-auto px-4 py-1.5 md:py-2">
        <div className="flex justify-between items-center">
          <a href="/" className="flex items-center">
            <img src={logoImg} alt="PhotoSurf Pays Basque" className="h-10 min-[375px]:h-11 md:h-16 w-auto" />
          </a>
          
          <nav className="hidden md:flex items-center gap-5 lg:gap-7">
            <a href="/#univers" className="text-primary-foreground/70 hover:text-primary-foreground transition-colors text-[11px] lg:text-xs leading-none tracking-[0.18em] uppercase font-medium">Univers</a>
            <a href="/#galerie" className="text-primary-foreground/70 hover:text-primary-foreground transition-colors text-[11px] lg:text-xs leading-none tracking-[0.18em] uppercase font-medium">Galerie</a>
            <a href="/#session-libre" className="text-primary-foreground/70 hover:text-primary-foreground transition-colors text-[11px] lg:text-xs leading-none tracking-[0.18em] uppercase font-medium">Session libre</a>
            <a href="/#tarifs" className="text-primary-foreground/70 hover:text-primary-foreground transition-colors text-[11px] lg:text-xs leading-none tracking-[0.18em] uppercase font-medium">Tarifs</a>
            <a href="/#anglet" className="text-primary-foreground/70 hover:text-primary-foreground transition-colors text-[11px] lg:text-xs leading-none tracking-[0.18em] uppercase font-medium">Anglet</a>
            
            
            <div className="flex items-center gap-3 ml-3">
            <a href={PHONE_TEL} aria-label={`Appeler Thom au ${PHONE_DISPLAY}`} className="flex items-center gap-1.5 whitespace-nowrap text-primary-foreground/80 hover:text-primary-foreground transition-colors text-[13px] leading-none font-medium">
              <Phone className="w-4 h-4" />
              {PHONE_DISPLAY}
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram PhotoSurfPaysBasque" className="text-primary-foreground/50 hover:text-primary-foreground transition-colors">
              <Instagram className="w-5 h-5" />
            </a>
              {online.visible ? (
                <Button size="sm" className="bg-gradient-sunset text-foreground font-semibold rounded-full px-5 h-9 text-[13px] hover:opacity-90 transition-opacity booking-hover" asChild>
                  <Link to="/reserver">Réserver une session</Link>
                </Button>
              ) : (
              <Button size="sm" className="bg-gradient-sunset text-foreground font-semibold rounded-full px-5 h-9 text-[13px] hover:opacity-90 transition-opacity animate-pulse-wave-yellow booking-hover" asChild>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="w-4 h-4 mr-2" />
                  Réserver
                </a>
              </Button>
              )}
            </div>
          </nav>

          <div className="flex md:hidden items-center gap-2">
            <a href={PHONE_TEL} aria-label={`Appeler Thom au ${PHONE_DISPLAY}`} className="flex items-center justify-center w-9 h-9 rounded-full bg-primary-foreground/10 text-primary-foreground">
              <Phone className="w-4 h-4" />
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram PhotoSurfPaysBasque" className="text-primary-foreground/50 hover:text-primary-foreground transition-colors">
              <Instagram className="w-5 h-5" />
            </a>
            <Button size="sm" className="bg-gradient-sunset text-foreground rounded-full hover:opacity-90 animate-pulse-wave-yellow booking-hover" asChild>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="Réserver sur WhatsApp">
                <WhatsAppIcon className="w-4 h-4" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};
