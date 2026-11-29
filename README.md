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
