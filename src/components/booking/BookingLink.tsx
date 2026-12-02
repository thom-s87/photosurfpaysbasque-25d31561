import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { CalendarCheck } from "lucide-react";
import { useOnlineBooking } from "@/lib/booking/launch";
import type { Category } from "@/lib/booking/pricing";

/**
 * Booking call-to-action. Before launch it opens WhatsApp with the page's
 * message; as soon as online booking is live (or ?apercu=1) it goes to
 * /reserver, pre-filtered on the right category. One switch for the whole site.
 */
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { wa: string; categorie?: Category; children?: ReactNode };

export function reserverHref(categorie?: Category) {
  return categorie ? `/reserver?categorie=${categorie}` : "/reserver";
}

export const BookingLink = forwardRef<HTMLAnchorElement, Props>(function BookingLink({ wa, categorie, children, ...rest }, ref) {
  const { visible } = useOnlineBooking();
  if (visible) return <a ref={ref} href={reserverHref(categorie)} {...rest}>{children}</a>;
  return <a ref={ref} href={wa} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
});

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

/** Icon + text that follow the same switch. */
export function BookingLabel({ iconClassName = "w-5 h-5 mr-2", whatsappText = "Réserver via WhatsApp", onlineText = "Réserver en ligne" }: { iconClassName?: string; whatsappText?: string; onlineText?: string }) {
  const { visible } = useOnlineBooking();
  return visible
    ? <><CalendarCheck className={iconClassName} aria-hidden="true" />{onlineText}</>
    : <><WhatsAppIcon className={iconClassName} />{whatsappText}</>;
}

/** Shown instead of the WhatsApp "prepare your session" forms once booking is online. */
export function OnlineBookingBlock({ categorie, wa }: { categorie?: Category; wa: string }) {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto max-w-3xl text-center">
        <h2 className="font-display text-3xl md:text-4xl text-primary mb-4">Réserve ta séance en ligne</h2>
        <p className="text-lg text-foreground/70 mb-8">Choisis ta séance, ton secteur et un créneau libre : la confirmation arrive tout de suite par e-mail.</p>
        <a href={reserverHref(categorie)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-sunset px-8 py-3 text-base font-semibold text-foreground shadow-lg hover:opacity-90">
          <CalendarCheck className="w-5 h-5" aria-hidden="true" /> Voir les créneaux libres
        </a>
        <p className="mt-4 text-sm text-muted-foreground">Une question avant de réserver ? <a href={wa} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">Écris-moi sur WhatsApp</a></p>
      </div>
    </section>
  );
}
