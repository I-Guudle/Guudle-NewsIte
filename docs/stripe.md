# Stripe

The classic homepage pricing section reads `GET /api/public/plans`. It shows monthly and yearly amounts, trial lengths, and yearly savings only from published plan rows. It does not keep a second price list in the page. If the catalog is unavailable, the section says so and does not substitute prices. Usage allowance and overage appear only after an administrator saves them under Solution pricing.

Choosing a plan links to registration or a consultation. It does not create a Stripe Checkout session. Signed-in customers start checkout from the subscription page. The server selects the Stripe price id stored for the monthly or yearly interval. The browser does not send an amount.

Checkout and the billing portal use the Stripe server SDK. The browser never supplies the price, the amount, or the Stripe customer id. Invoice checkout uses the outstanding balance stored in PostgreSQL. Subscription checkout uses the Stripe price id stored on the plan.

A return to the success URL does not mark an invoice paid and does not convert a trial. The invoice or trial changes only after `POST /api/webhooks/stripe` verifies the `Stripe-Signature` header against `STRIPE_WEBHOOK_SECRET` using the raw body. Each Stripe event id is stored on `PaymentWebhookEvent`. A repeated id is not applied again. Failed processing is stored as `FAILED` with a short detail and can be retried by Stripe.

Trial conversion opens Stripe Checkout for the price id on the selected plan. The verified `checkout.session.completed` event updates the existing trial subscription in one transaction, writes a `TrialEvent` of `CONVERTED`, and records the subscription invoice and payment. A second subscription is not created for that workspace. If the Stripe price does not match the stored plan amount, the trial stays unchanged.

Handled events:

- `checkout.session.completed`
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `charge.refunded`
- `refund.updated`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

Card numbers and CVVs are not stored. Webhook rows store the event id, type, status, and a short detail.

## Test mode

1. In the Stripe Dashboard, switch to test mode.
2. Create a product and a recurring price. Copy the price id (`price_...`) onto the plan's `stripePriceId`.
3. Set `STRIPE_SECRET_KEY` to the test secret key (`sk_test_...`).
4. Set `STRIPE_WEBHOOK_SECRET` to the signing secret from `stripe listen --forward-to localhost:3000/api/webhooks/stripe` or from the test webhook endpoint.
5. Set `APP_URL` to the site origin, for example `http://localhost:3000`.
6. Restart the app. Settings should show Stripe checkout and the webhook as active.

## Live mode

Use a live secret key (`sk_live_...`) and a live webhook endpoint signing secret. Point the endpoint at `https://<your-domain>/api/webhooks/stripe`. Replace test price ids with live price ids. Do not mix test and live identifiers in the same database.
