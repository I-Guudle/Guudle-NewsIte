import { NextResponse } from "next/server";
import { getStripe, stripeStatus } from "@/lib/stripe";
import { applyStripeEvent } from "@/server/services/billing";

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret || !stripeStatus().webhooks) {
    return NextResponse.json(
      { error: "Stripe webhooks are not configured. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET." },
      { status: 503 },
    );
  }
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing Stripe signature" }, { status: 400 });
  const payload = await request.text();
  try {
    const event = stripe.webhooks.constructEvent(payload, signature, secret);
    const result = await applyStripeEvent({
      id: event.id,
      type: event.type,
      data: { object: event.data.object as never },
    });
    return NextResponse.json({ received: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid webhook";
    const status = message.includes("not found") ? 500 : 400;
    return NextResponse.json({ error: status === 400 ? "Invalid webhook signature or payload" : "Webhook processing failed" }, { status });
  }
}
