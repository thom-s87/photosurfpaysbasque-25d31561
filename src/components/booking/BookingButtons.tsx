import { Link } from "@tanstack/react-router";
import { CalendarCheck, Gift, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useOnlineBooking } from "@/lib/booking/launch";

/** "Réserver une session" + "Offrir une séance" (+ "Utiliser ma carte cadeau"). */
export function BookingButtons({ tone = "dark", className, showRedeem = true }: { tone?: "dark" | "light"; className?: string; showRedeem?: boolean }) {
  const { visible } = useOnlineBooking();
  if (!visible) return null;
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-3 min-[420px]:flex-row">
        <Button asChild size="lg" className="h-auto min-h-12 rounded-full bg-gradient-sunset px-7 py-3 text-base font-semibold text-foreground hover:opacity-90">
          <Link to="/reserver"><CalendarCheck aria-hidden="true" /> Réserver une session</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className={cn("h-auto min-h-12 rounded-full px-7 py-3 text-base font-semibold", tone === "dark" ? "border-primary-foreground/60 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" : "border-foreground/30")}>
          <Link to="/offrir"><Gift aria-hidden="true" /> Offrir une séance</Link>
        </Button>
      </div>
      {showRedeem && (
        <Link to="/utiliser-ma-carte-cadeau" className={cn("inline-flex items-center gap-2 text-sm underline underline-offset-4", tone === "dark" ? "text-primary-foreground/80 hover:text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
          <Ticket className="size-4" aria-hidden="true" /> Utiliser ma carte cadeau
        </Link>
      )}
    </div>
  );
}
