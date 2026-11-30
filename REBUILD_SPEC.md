# REBUILD_SPEC.md — S7 Maps & Moving rebuild

## Why a rebuild
S7 Global's Local Maps Setup service and labor-only moving division currently
live in a static tracker page and a GitHub Pages HQ site. This rebuild
re-implements the business as a standalone Next.js 15 application with real
persistence: public marketing + intake, and an auth-gated admin tracker.
Nothing here deploys until Marquez approves it.

## Product summary
"S7 Maps & Moving" — two services under S7 Global, sole contact Marquez,
business phone (470) 866-0447:

1. **Maps Setup** — Google Business Profile + Apple Maps setup for local
   shops, with monthly care plans.
2. **Moving** — labor-only moving help (customer provides the truck):
   load/unload and in-home labor by the hour.

## Domain facts (source of truth — do not invent beyond these)
- Maps pricing: Full Setup $250, split $125 deposit / $125 when live;
  Basic Listing $150 due when live; Maps Care $99/mo; Maps Care Pro $150/mo.
- Moving pricing: 1 mover $50/hr; 2 movers $85/hr; 3 movers $125/hr; $50 booking deposit.
- Client tracker stages: Lead → Claimed → In Setup → Live → Care.
- A Full Setup client owes a $125 balance from claim until the listing is
  Live; the deposit half is tracked separately (`depositPaid`).
- No profit or income guarantees in any copy.

## Milestone 1 scope (this build)
All features working end to end with SQLite persistence:

1. Public homepage: hero, services overview, Maps + Moving pricing tables,
   moving quote calculator (crew × hours → estimate with $50 deposit note),
   CTA to the intake form.
2. Lead intake form (public): name, business name, phone, email, service
   (Maps Full Setup / Maps Basic / Maps Care / Moving), message →
   `POST /api/leads` → `leads` table → success state.
3. Moving booking request (public form): date, crew size, estimated hours,
   addresses note → saved as a lead with service `Moving` and a computed
   estimate from `lib/pricing.ts`.
4. Auth: local email/password (bcryptjs) + jose session cookie behind
   `lib/auth.ts`; Google button renders "not configured" until OAuth env
   vars are set. Demo user: `demo@s7maps.club` / `demo1234`.
5. Admin dashboard (auth only): leads list with stage pipeline
   (Lead/Claimed/In Setup/Live/Care), client cards showing package,
   deposit paid?, balance due, moving jobs list, search/filter on leads,
   stage + deposit updates.
6. Pricing lib: `lib/pricing.ts` pure functions (`movingQuote`,
   `mapsBalanceDue`) + Vitest coverage, plus one component smoke test.
7. Settings page (auth only): business phone, moving rates, booking deposit
   amount — stored in the `settings` table and used by the quote/booking
   flows.
8. `.env.example` + README with full run instructions.

## Data model (Drizzle, SQLite)
- `users`(id, email, name, passwordHash, createdAt)
- `leads`(id, name, business, phone, email, service, message, stage,
  package, depositPaid, estimateCents, createdAt)
  - `service`: maps-full | maps-basic | maps-care | moving
  - `package`: full | basic | care | care-pro | moving
  - `stage`: lead | claimed | in-setup | live | care
- `settings`(key, value) — businessPhone, rate2, rate3, bookingDepositCents

Pages that read the DB are `force-dynamic`; the DB initializes lazily on
first runtime request and applies versioned migrations
(`drizzle-orm/better-sqlite3/migrator`).

## Honest substitutions / deviations
- Auth provider: Clerk/Supabase need account keys we do not put in the repo.
  Milestone 1 ships a working local provider behind `lib/auth.ts`; swapping
  to Clerk is a one-file change once keys exist. Google sign-in renders a
  "not configured" state until `GOOGLE_CLIENT_ID/SECRET` are set.
- shadcn/ui components are hand-authored in `components/ui` following
  shadcn conventions (cva + clsx + tailwind-merge) instead of CLI-generated,
  so the build is reproducible from a clean clone.
- `SESSION_SECRET` falls back to a clearly labeled dev-only placeholder when
  unset so local dev runs out of the box; production must set the env var
  (listed in `.env.example`).
- No payments are taken in milestone 1: deposits/balances are tracked as
  amounts and paid flags only. Stripe/Cash App links are a later milestone.
- Moving booking is a request (lead), not a confirmed reservation — copy
  says so; confirmation is a manual follow-up by Marquez.

## Milestone 2 (production hardening — done 2026-11-29)
- Database moved from an ephemeral per-instance file to libSQL: local
  `file:` URLs in dev, Turso (`libsql://` + `TURSO_AUTH_TOKEN`) in
  production, so leads persist across serverless instances. Same schema,
  same migrations, one driver (`drizzle-orm/libsql`); `getDb()` is async.
- Owner gate: with `OWNER_EMAIL` set (production), only that account can
  use the dashboard, the leads PATCH API, and the settings API. Customers
  never need an account — intake and booking stay public. Hardened
  2026-11-29: when `OWNER_EMAIL` is unset, the open dev fallback applies
  ONLY on local file databases (dev/previews); on a remote database the
  gate fails closed, so a missing env var can never make every
  signed-in customer the owner (`devFallbackOpen` in lib/owner.ts).
- Demo seed is gated: sample data is created only for local file
  databases or deployments with `SEED_DEMO=1` (previews). Production
  starts clean; the owner registers the first real account.

## Milestone 3 (payment collection — done 2026-11-29)
- Stripe payment links are wired in as owner-editable settings
  (`lib/settings.ts` PaymentLinks; defaults are the live links in
  Marquez's Stripe account). `lib/payments.ts` `collectionFor` decides
  which link collects the next dollar owed on a lead (deposit first,
  then balance; Basic only around go-live; Care Pro has no link and is
  never pointed at the $99 link).
- Customers see the matching pay button on the intake/booking success
  panels; every lead card on the dashboard gets a Collect button for
  the amount owed. The two links that did not exist (Full Setup
  balance $125, Basic Listing $150) were created in Stripe on
  2026-11-29; the deposit, Care, and moving-deposit links predate the
  app. Note: the Stripe connector's API write path returned 403 for
  payment-link creation, so links are created in the Stripe Dashboard.

## Milestone 4 (orders, approval & accounts — done 2026-11-29)
- No public phone number, no call option anywhere on the site. Support
  is 24/7 through the owner dashboard; every request lands there and
  customers track status from their own account.
- Owner approval gate: leads carry `approved` (migration 0001). An
  order cannot advance past "lead" until the owner/team approves it —
  enforced in the PATCH API (`canAdvance` in lib/domain.ts), with an
  Approve button and an "Awaiting approval" filter on the dashboard.
- Customer accounts: anyone can register; a signed-in customer sees
  ONLY the requests filed under their account email at /account, with
  a plain-words status + progress bar (`customerStatus`), amounts
  owed, pay buttons, and a printable order confirmation at
  /receipt/[id] (owner/team or the owning customer only). Card
  payments run through Stripe, which emails its own receipts.
- Team invitations: owner keeps an email allowlist (`team_members`,
  migration 0001) in Settings. Invited emails get dashboard access
  (orders/approvals) on sign-in; settings and the team list stay
  owner-only (`hasDashboardAccess` in lib/access.ts). The app sends
  no invite email — the owner tells them to register with that email.
- Deliberately NOT built from the Grok thread that prompted this
  milestone: its replacement prototype (localStorage orders, invented
  $95/hr + per-mile pricing, delivery/junk-removal services, fake
  reviews/insurance claims, Prisma/NextAuth swap). The real app,
  prices, and data model stand.

## Junk Removal service line (added 2026-11-29, Marquez's order)
- Third service (`service: "junk"`), built to match Moving: same crew
  rates (1/$50, 2/$85, 3/$125 per hour, owner-editable), $50 booking
  deposit collected through the existing moving deposit link, 2-hour
  minimum (`junkQuote` in lib/pricing.ts).
- Bookable from the homepage card, the intake service list, and the
  booking form toggle — /book?service=junk opens the form on Junk
  Removal (the shareable booking URL).
- Same pipeline rules: owner approval gate, customer /account +
  receipt views, dashboard Collect button.
- Disposal/dump fees are never in the estimate; copy states they are
  confirmed with the customer before work starts. No licensed/insured
  or rating claims anywhere.
- Synced everywhere the other services live: the homepage quote
  calculator has a Moving/Junk toggle, the dashboard jobs section is
  "Crew jobs — moving & junk pickups", Settings rate labels read
  "person/people — moving & junk", the footer covers junk, and the
  demo seed includes a sample junk pickup.

## Later milestones (not in milestone 1)
- Milestone 5: Google intake-form sync, Clerk swap, review-request
  automation for Care clients.
- Milestone 6: crew scheduling calendar for moving jobs, SMS reminders.
