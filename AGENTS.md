# AGENTS.md — S7 Maps & Moving (Next.js rebuild)

Rules for every agent (Muse, Cursor, human) working on this rebuild.

## Stack (do not substitute)
- Next.js 15 (App Router) + React 19 + TypeScript strict
- Tailwind CSS v4 + shadcn-style components (`components/ui`) + Lucide icons
- Drizzle ORM + SQLite via libSQL (local file in dev, Turso in production)
- Auth: local email/password sessions behind `lib/auth.ts` provider interface;
  Clerk/Supabase swap happens at that interface only (see REBUILD_SPEC.md)
- Pricing math lives only in `lib/pricing.ts`. No copies in components.
- Tests: Vitest + React Testing Library

## Hard rules
- Files under 250 lines. Split before you exceed it.
- TypeScript strict: no `any`, no unchecked casts, no `@ts-ignore`.
- Every data surface has explicit Loading, Empty, and Error states.
- Database changes only through versioned Drizzle migrations (`drizzle/`).
  Never hand-edit a generated migration; never edit the schema without one.
- No hardcoded secrets. Config comes from env; `.env.example` lists every key.
- Never push to `main` or deploy without Marquez's explicit approval.
- Commits use Conventional Commits (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`).

## Domain rules (do not weaken)
- Brand is "S7 Maps & Moving" (S7 Global). Sole contact: Marquez.
  NO public phone number and no call option anywhere on the site
  (Marquez's order, milestone 4): support is 24/7 through the owner
  dashboard, and customers track orders from their own accounts.
- Maps pricing: Full Setup $250 ($125 deposit / $125 when live); Basic Listing
  $150 due when live; Maps Care Pro $99/mo — the SINGLE care plan (the old
  $99 Care / $150 Care Pro split was retired 2026-12-04 at Marquez's order;
  never quote $150/mo for care, and never revive the second tier).
- Moving is labor-only (customer provides the truck): 1 mover $50/hr,
  2 movers $85/hr, 3 movers $125/hr, $50 booking deposit.
- Junk Removal is the third service line (added 2026-11-29): same crew
  rates and $50 deposit, 2-hour minimum, deposit collected through the
  moving deposit link. Disposal/dump fees are never in the quote —
  they are confirmed with the customer before work starts.
- Delivery is the fourth service line (added 2026-12-04, Bold Modern
  build): Metro Atlanta only, CUSTOM QUOTE by distance, items, and
  requirements. No online price and no deposit until the customer
  approves the quote (collectionFor returns null for delivery).
- Client pipeline stages: Lead → Claimed → In Setup → Live → Care.
  Orders cannot advance past Lead until owner/team approval
  (`leads.approved`); team access is the Settings email allowlist,
  and settings/team management stay owner-only.
- No profit or income guarantees anywhere in copy.
- Google third-party policy (Maps work): the disclosure copy lives ONLY in
  `lib/disclosure.ts` and appears on the Maps service page, the site footer,
  and the intake form. Maps intake submissions REQUIRE the customer's
  authorization checkbox (enforced in `app/api/leads/route.ts`); the
  confirmation is logged onto the lead. Never weaken or paraphrase it.

## Commands
- Dev: `npm run dev`
- Lint: `npm run lint` · Typecheck: `npm run typecheck`
- Test: `npm run test` · Build: `npm run build`
- Migrations: `npm run db:generate` then `npm run db:migrate`
- Seed demo data: `npm run db:seed`

## Verification gate (before any PR or handoff)
Lint, typecheck, tests, and production build must all pass with zero errors.
Report the exact command output summary — never claim a pass you did not run.
