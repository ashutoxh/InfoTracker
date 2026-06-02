# InfoTracker Web

Next.js application for the public reference site and protected admin console.

## Key Features In This First Pass

- Reference-first public UI: every published datum has a source badge
- Evidence drawer with snapshot metadata, fetch timestamps, parser info, and source links
- Public routes for search, politicians, parties, states, and source snapshots
- Protected `/admin` and `/api/admin/*` surface via HTTP Basic Auth when env vars are set
- Drizzle schema for the accuracy-first relational model, including evidence and provenance tables
- Fixture-backed dataset so the app runs immediately while the ingest worker and database are still being wired

## Commands

```bash
npm run dev
npm run lint
npm run test
npm run typecheck
npm run build
```

## Environment

Copy `.env.example` to `.env.local` and fill in values as needed:

```bash
DATABASE_URL=postgres://...
ADMIN_BASIC_USER=admin
ADMIN_BASIC_PASSWORD=change-me
```

