# S7 Maps & Moving

Google Business Profile + Apple Maps setup for local shops, plus labor-only
moving help — an S7 Global business. Sole contact: Marquez, (470) 866-0447.

## Run it
```bash
cp .env.example .env.local   # set SESSION_SECRET
npm install
npm run db:generate          # versioned migrations into drizzle/
npm run db:migrate
npm run db:seed              # demo user + sample leads
npm run dev                  # http://localhost:3000
```
Demo login: `demo@s7maps.club` / `demo1234`

Public pages: `/` (pricing + quote calculator), `/intake` (lead form),
`/book` (moving booking request). Admin: `/dashboard`, `/dashboard/settings`.

## Verify
```bash
npm run lint && npm run typecheck && npm run test && npm run build
```
See `AGENTS.md` for build rules and `REBUILD_SPEC.md` for scope.

## Stripe deposit payments (junk / moving)

Flow: owner approves a booking in `/dashboard`, enters the final all-in
quote, and clicks **Send quote**. The customer gets an email with a
personal quote link (`/quote/S7-####?token=...`, expires in 14 days)
showing the quote, the $50 deposit (credited to the total), and the
balance. Accepting opens Stripe Checkout for exactly the deposit, with
the booking reference in the session metadata. The webhook — never the
success redirect — confirms the deposit, marks the booking Confirmed,
and emails the customer and owner. Amount mismatches are flagged in
the dashboard and are **not** auto-confirmed. Cash / Cash App / Venmo /
Shopify deposits are still marked paid manually in the dashboard.

Until Stripe keys are set, the site runs in **manual mode**: the quote
page falls back to the shared payment link and the owner marks the
deposit paid. Nothing breaks.

### Marquez: turn Stripe on (test mode first)

1. In the Stripe Dashboard, toggle **Test mode** on.
2. Developers → API keys → copy the **Secret key** (`sk_test_...`).
   (A restricted key with Checkout Sessions write access also works.)
3. Developers → Webhooks → **Add endpoint**:
   - URL: `https://s7-maps-moving.vercel.app/api/webhooks/stripe`
   - Events: `checkout.session.completed`,
     `checkout.session.async_payment_succeeded`,
     `checkout.session.async_payment_failed`
4. Open the new endpoint and copy its **Signing secret** (`whsec_...`).
5. In Vercel → project → Settings → Environment Variables, set
   `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` (Production), then
   redeploy.
6. Test end to end: send yourself a quote from the dashboard, open the
   quote link, pay with Stripe's test card `4242 4242 4242 4242` (any
   future date/CVC), and confirm the dashboard shows the booking
   Confirmed with "Paid via: stripe" and both emails arrive.
7. Only then repeat steps 2–5 with **live** keys (toggle Test mode off;
   the live webhook endpoint and signing secret are separate), redeploy,
   and do one real $50 deposit check on a real booking.

Never paste secret keys into chat, email, or the repo — Vercel env only.
