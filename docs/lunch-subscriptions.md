# Lunch plan subscriptions

Lunch service starts **January 4, 2027**, in Pacific time. The home page links each plan to `/lunch-subscription?plan=3`, `5`, `20`, or `1`. This is a prepaid plan purchase, with **no automatic renewal**. Existing plan prices and per-meal sides remain unchanged.

## Customer flow

The subscription page requires separate first and last names, a valid email, a valid phone number, lunch dates, and a pickup time. Dates before launch, past dates, and weekends are rejected in both the UI and API. Before launch, the calendar shows January 4–17; after launch, the existing rolling current/next-week rule applies. Monthly plans select 20 consecutive weekdays from the chosen start date.

Lunch subscriptions bypass the shopping cart. The API accepts one lunch plan, quantity one, under `kind: "lunch_subscription"`; prices and sides are resolved from the server catalog. The regular catering checkout cannot bypass the subscription contact requirements. Contact details never go in URLs. Payment attempt details stay in session storage for safe retries and are cleared on confirmed payment.

Stripe Checkout remains in `payment` mode. The success page polls verified server status; it does not activate subscriptions or send emails. A paid `checkout.session.completed` or `checkout.session.async_payment_succeeded` webhook marks the order paid and sends customer and business confirmations. Unpaid, failed, expired, and invalid events do not trigger confirmations.

## Email configuration

The existing daily-report binding stays restricted to the business address. A separate `SUBSCRIPTION_EMAIL` binding allows customer addresses and restricts the sender to `reports@srivaricatering.com`.

- `SUBSCRIPTION_EMAIL_FROM`: `reports@srivaricatering.com`
- `SUBSCRIPTION_EMAIL_TO`: `srivaripleasanton@gmail.com`
- `SUBSCRIPTION_EMAIL`: Cloudflare Email Service binding, configured in `wrangler.jsonc`

The sending domain must be onboarded in Cloudflare Email Service, and Workers Paid is required to send to arbitrary customer addresses. Confirm these in the dashboard before enabling production subscriptions. No extra Stripe key or third-party email key is required for this binding. See [Cloudflare send bindings](https://developers.cloudflare.com/email-service/configuration/send-bindings/) and [domain setup](https://developers.cloudflare.com/email-service/get-started/send-emails/).

Each email includes the confirmation number, subscriber name, plan, selected sides, dates, pickup time/location, and paid total including tax. Business notifications also include customer email and phone. Customer-provided text is HTML-escaped.

`0004_lunch_subscription_emails.sql` records delivery separately for customer and business. Atomic claims prevent concurrent sends; successful recipients are skipped on webhook retries. Failures return HTTP 500 for Stripe to retry, while the order remains paid. Claims older than five minutes can be retried. As with any sender without provider-level idempotency, a process failure after provider acceptance but before the database records success can cause a duplicate; ordinary duplicate events and partial failures are covered by tests.

## Local testing and release state

Only the **local** D1 migration has been applied. No production deployment or remote migration was performed.

Use `http://localhost:8787/lunch-subscription?plan=3&flag=sandbox` with the existing sandbox Stripe keys and webhook listener. Keep `SUBSCRIPTION_EMAIL` local (no `remote: true`): Wrangler simulates email delivery locally. Do not enable remote email delivery for automated tests. Webhook email tests use an in-memory sender and Stripe test signatures; browser checks intercept payment requests and create no real Stripe sessions or charges.

Before a future production release, verify the Email Service prerequisites, apply migration 0004 remotely as part of the authorized release, deploy the Worker/assets, and run a sandbox checkout plus customer/business inbox checks. The local configuration and test results alone do not verify actual inbox delivery.
