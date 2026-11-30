import { createFileRoute } from "@tanstack/react-router";

// Stripe → POST /api/stripe-webhook
// Events to enable in Stripe: checkout.session.completed,
// checkout.session.async_payment_succeeded, checkout.session.async_payment_failed,
// checkout.session.expired.
export const Route = createFileRoute("/api/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { verifyStripeSignature } = await import("@/lib/booking/stripe-signature");
        const { handleStripeEvent } = await import("@/lib/booking/booking.server");
        const payload = await request.text();
        const ok = await verifyStripeSignature(payload, request.headers.get("stripe-signature"), process.env["STRIPE_WEBHOOK_SECRET"] ?? "");
        if (!ok) return new Response("invalid signature", { status: 400 });
        const event = JSON.parse(payload);
        try {
          await handleStripeEvent(event);
        } catch (error) {
          // 500 makes Stripe retry later; handlers are idempotent.
          console.error("[stripe-webhook]", event?.type, error);
          return new Response("error", { status: 500 });
        }
        return new Response("ok", { status: 200 });
      },
    },
  },
});
