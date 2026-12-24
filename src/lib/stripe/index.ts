import "server-only";
import Stripe from "stripe";

export function stripeStatus() {
  return {
    checkout: Boolean(process.env.STRIPE_SECRET_KEY),
    webhooks: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
  };
}

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}
