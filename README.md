# InfoTracker

InfoTracker is an accuracy-first political reference tracker for India.

The project is designed around one rule: every public value should be traceable to a source snapshot and an evidence item. The current implementation is a working first pass with a real UI, a protected admin surface, an expanded MyNeta-style election/archive/finance surface, a Drizzle schema, and a Python ingest scaffold. The public app is still fixture-backed today, which means the site runs without a database, but the structure is already shaped for a future Postgres + `pgvector` backend.

## What This Repo Contains

- `apps/web`
  Public site, search UI, source snapshot pages, and protected admin console.
- `workers/ingest`
  Python ingest scaffold for source manifests and first-pass MyNeta parsing.
- `apps/web/src/db/schema.ts`
  The future relational schema for facts, evidence, provenance, search docs, and admin operations.
- `apps/web/src/lib/fixtures.ts`
  The current published dataset used by the UI right now.

## What The App Already Has

- Public pages for:
  - Home
  - Search
  - Politician profiles
  - Election index and election hubs
  - Candidacy pages
  - Party pages
  - Party finance pages
  - State pages
  - Archive of inactive people
  - Electoral bonds page
  - Minister assets page
  - Source registry pages
  - Source snapshot pages
- Evidence-first rendering:
  - Every public field can show sources
  - Source badges open a drawer with evidence details
  - Snapshot pages expose fetch time, parser version, checksum, and evidence rows
- Protected admin pages for:
  - Import runs
  - Refresh runs
  - Evidence review
  - Case-status review
  - Entity merge review
- Protected admin APIs for:
  - `POST /api/admin/import`
  - `POST /api/admin/refresh`
  - `POST /api/admin/articles/review`
  - `POST /api/admin/case-status/review`
  - `POST /api/admin/entities/merge`
- Hybrid search behavior:
  - Exact token matching
  - Structured filters
  - Semantic-tag matching for sensitive case categories
  - Ranking that prefers structured case evidence over loose article language
- A Drizzle/Postgres schema for the future persisted system
- A Python worker scaffold with:
  - Source manifest output
  - Tracked source descriptions
  - Manual `refresh-source` jobs
  - First-pass MyNeta candidate fetch parsing

## Current Status

This repo is not fully connected end-to-end yet.

Today:

- The web app reads from `apps/web/src/lib/fixtures.ts`
- The admin APIs are scaffolded and validated, but do not write to a real database yet
- The Drizzle schema exists, but the UI is not reading from Postgres yet
- The Python worker emits parsed JSON and refresh payloads, but that output is not automatically imported into the web app yet

That means this repository is best understood as:

- a functioning reference UI
- a clear provenance model
- a protected admin shell
- a future-ready schema
- an ingest starting point

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Drizzle ORM
- PostgreSQL + `pgvector` target schema
- Vitest + Testing Library
- Python 3 ingest worker with `requests`, `beautifulsoup4`, and `pydantic`

## Project Structure

```text
InfoTracker/
├── README.md
├── package.json
├── apps/
│   └── web/
│       ├── package.json
│       ├── .env.example
│       ├── drizzle.config.ts
│       ├── drizzle/
│       └── src/
│           ├── app/
│           ├── components/
│           ├── db/
│           └── lib/
└── workers/
    └── ingest/
        ├── pyproject.toml
        └── src/infotracker_ingest/
```

## Core Web App Files

### App Routes

- `apps/web/src/app/page.tsx`
  Homepage with search entry, coverage cards, refresh timeline, and snapshot registry.
- `apps/web/src/app/search/page.tsx`
  Search page with query, type, status, party, state, election, year, body, winner, and re-contesting filters.
- `apps/web/src/app/politicians/[slug]/page.tsx`
  Canonical person page with lifecycle, election history, affidavits, cases, family, news, and source history.
- `apps/web/src/app/elections/*`
  Election index, hub pages, all-candidate views, winner views, and re-contesting views.
- `apps/web/src/app/candidacies/[id]/page.tsx`
  Contest-level page shaped more like a MyNeta candidate entry.
- `apps/web/src/app/parties/[slug]/page.tsx`
  Party page.
- `apps/web/src/app/parties/[slug]/finance/page.tsx`
  Party-watch finance page for filings, donations, and bonds.
- `apps/web/src/app/states/[slug]/page.tsx`
  State page.
- `apps/web/src/app/archive/people/page.tsx`
  Archive of inactive canonical people. No one is deleted from the archive model.
- `apps/web/src/app/bonds/page.tsx`
  Electoral bond reference page.
- `apps/web/src/app/ministers/assets/page.tsx`
  Minister asset declaration page.
- `apps/web/src/app/sources/registry/*`
  Source registry index and tracked-source detail pages, including manual refresh commands.
- `apps/web/src/app/sources/[snapshotId]/page.tsx`
  Source snapshot detail page.
- `apps/web/src/app/admin/*`
  Admin console pages.
- `apps/web/src/app/api/admin/*`
  Admin API route handlers.
- `apps/web/src/proxy.ts`
  Protects `/admin/*` and `/api/admin/*` with Basic Auth.

### Components

- `apps/web/src/components/site-shell.tsx`
  Shared page chrome and top navigation.
- `apps/web/src/components/evidence-drawer.tsx`
  Client provider and evidence drawer UI. This is what makes source badges clickable.
- `apps/web/src/components/source-badge.tsx`
  Small button that opens the evidence drawer for one or more provenance links.
- `apps/web/src/components/field-with-sources.tsx`
  Standard way to render a public field plus its source badge and inferred/review-pending flags.
- `apps/web/src/components/admin-action-panel.tsx`
  Shared button panel for admin API actions, with loading/error handling.

### Data And Logic

- `apps/web/src/lib/types.ts`
  Canonical TypeScript shape for snapshots, evidence, politicians, parties, states, elections, candidacies, finance records, and admin data.
- `apps/web/src/lib/fixtures.ts`
  The live seeded dataset used by the app right now.
- `apps/web/src/lib/repository.ts`
  Read layer between the pages and the fixture dataset.
- `apps/web/src/lib/search.ts`
  Search ranking and filtering logic.
- `apps/web/src/lib/source-ops.ts`
  Manual refresh command generation for tracked sources.
- `apps/web/src/lib/api-helpers.ts`
  Shared JSON parsing and Zod validation for admin APIs.
- `apps/web/src/lib/format.ts`
  Shared formatting helpers.
- `apps/web/src/db/schema.ts`
  Future persisted schema.

## Data Model, In Plain English

The current UI is driven by these concepts:

- `SourceSnapshot`
  A fetch event from a source, with metadata like URL, fetch time, parser version, and checksum.
- `EvidenceItem`
  A specific extracted item from a snapshot, such as a field value, note, or excerpt.
- `ProvenanceLink`
  The pointer that connects a public field to one or more evidence items.
- `AuditValue`
  A displayed value plus its sources and optional inferred/review metadata.
- `PoliticianRecord`, `PartyRecord`, `StateRecord`
  The published entities used by the UI.
- `ElectionRecord`, `ConstituencyRecord`, `CandidacyRecord`
  The election-history layer that separates a person from each contest they fight.
- `AffidavitDisclosureRecord`
  One disclosure card per contest snapshot.
- `TrackedSourceRecord`
  A source family with priority, authority, refresh strategy, and optional upstream mirror linkage.
- `PartyFinancialFilingRecord`, `PartyLargeDonationRecord`, `ElectoralBondRecord`
  Party-watch and bond datasets.
- `SearchDocument`
  Searchable text chunks used for ranking and search reasons.

The important rule is:

- No public field should exist without sources.
- People should never be hard-deleted. They can move between `active` and `inactive`.

## How To Run The Project

### Web App

Install and run from the app directory:

```bash
cd apps/web
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful commands:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run db:generate
```

### Ingest Worker

Create a local virtual environment in `workers/ingest` and run the worker there:

```bash
cd workers/ingest
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -e .
```

Useful worker commands:

```bash
python -m infotracker_ingest.cli manifest --pretty
python -m infotracker_ingest.cli describe-source --slug myneta-lok-sabha-2024
python -m infotracker_ingest.cli refresh-source --slug myneta-lok-sabha-2024 --output output/myneta-lok-sabha-2024.json
python -m infotracker_ingest.cli refresh-source --slug eci-affidavit-portal --output output/eci-affidavit-portal.json
```

Notes:

- MyNeta is modeled as a secondary mirror.
- The worker can succeed on MyNeta refreshes today.
- The official ECI affidavit portal may reject generic scripted fetches with `403`, so the refresh payload records that failure instead of silently hiding it.

### From The Repo Root

The root package is just a small command wrapper:

```bash
npm run dev
npm run build
npm run lint
npm run test
```

Those commands forward into `apps/web`.

## Environment Variables

The web app reads environment variables from `apps/web/.env`, `apps/web/.env.local`, and related Next.js env files.

Current example:

```bash
DATABASE_URL=
ADMIN_BASIC_USER=
ADMIN_BASIC_PASSWORD=
```

Important notes:

- `ADMIN_BASIC_USER` and `ADMIN_BASIC_PASSWORD` protect `/admin/*` and `/api/admin/*`
- Admin auth is fail-closed: if those vars are missing, admin access returns `401`
- `DATABASE_URL` is not required for the current fixture-backed UI, but it will be needed once the real DB path is wired

## Admin Access

Admin routes:

- `/admin/imports`
- `/admin/refresh`
- `/admin/review/evidence`
- `/admin/review/case-status`
- `/admin/entities`

Admin APIs:

- `POST /api/admin/import`
- `POST /api/admin/refresh`
- `POST /api/admin/articles/review`
- `POST /api/admin/case-status/review`
- `POST /api/admin/entities/merge`

Current behavior:

- These routes are protected with Basic Auth
- Payloads are validated with Zod
- Source refresh responses include a suggested manual worker command for source-level refreshes
- They do not persist changes yet

## Source Hierarchy

The project treats source precedence as part of the product, not just an ingest concern.

- Primary sources:
  - ECI affidavit portal
  - Sansad / legislature directories
  - ECI party finance filings
  - ECI electoral bond disclosures
- Secondary sources:
  - MyNeta / ADR election-watch mirrors
  - ADR party-watch analysis
  - reviewed news references
  - court-status enrichment

The most important MyNeta provenance note is:

- ADR says its Election Watch data comes from candidates' affidavits obtained from the Election Commission of India, and that the original affidavit should be treated as accurate if a discrepancy exists.

The tracked-source UI for this is:

- `/sources/registry`
- `/sources/registry/[slug]`

## Search Behavior

Search is implemented in `apps/web/src/lib/search.ts`.

It currently combines:

- direct token matches
- owner-name boosts
- semantic tag matching
- structured case preference for sensitive queries
- filters for type, party, and state

Sensitive terms like `rape`, `murder`, `corruption`, `scam`, and `defamation` are mapped to internal category tags. Search results include a "why matched" explanation plus source links.

## How To Add More People

Right now, adding a person means extending the fixture dataset in `apps/web/src/lib/fixtures.ts`.

At minimum, you should add:

1. A `SourceSnapshot` for each source you want to publish from.
2. One or more `EvidenceItem`s extracted from those snapshots.
3. A `PoliticianRecord` in the `politicians` array.
4. `SearchDocument` rows so the person appears in search.
5. The person’s ID in the right `PartyRecord.politicians` and `StateRecord.politicians` arrays.

The safest workflow is:

1. Add the snapshot first.
2. Add evidence items second.
3. Build all visible politician fields with `fact(...)` so each field carries `sources`.
4. Add search documents last.

Checklist for a new politician:

- unique `id`
- unique `slug`
- `entityType: "politician"`
- `name`, `currentRole`, `overview`, `party`, `state`, and other visible fields as `AuditValue`
- `partyId` and `stateId` that match an existing party/state
- `familyMembers`, `officeHistory`, `assetBreakdown`, `criminalCases`, `newsMentions`, `sourceHistory`
- numeric summary fields:
  - `declaredAssetsTotalInr`
  - `declaredLiabilitiesTotalInr`
  - `declaredCasesCount`

If you skip search documents, the person may render on the homepage or party/state page but still be hard to find through search.

## How To Add More Parties

Edit `apps/web/src/lib/fixtures.ts` and add a new `PartyRecord`.

At minimum:

- unique `id`
- unique `slug`
- `entityType: "party"`
- `name`, `summary`, `coverage`, `trackedLeaders`, `lastRefreshed`, `sourceChecked`, `verificationConfidence`
- `politicians` array containing the IDs of linked politicians
- `sourceHistory`
- `newsMentions`

Also make sure:

- the linked politicians have `partyId` set to this party
- you add party search documents so `/search?type=party` can find it well

## How To Add More States

Edit `apps/web/src/lib/fixtures.ts` and add a new `StateRecord`.

At minimum:

- unique `id`
- unique `slug`
- `entityType: "state"`
- `name`, `summary`, `coverage`, `trackedRepresentatives`, `lastRefreshed`, `sourceChecked`, `verificationConfidence`
- `politicians` array
- `parties` array
- `sourceHistory`

Also make sure:

- politicians in that state point back with `stateId`
- party links in the state record are valid party IDs
- you add state search documents if you want strong state search behavior

## How To Add Extra Fields

This depends on what kind of field you are adding.

### If The Field Is UI-Only For The Current Fixture Path

Update these places:

1. `apps/web/src/lib/types.ts`
   Add the field to the correct record type.
2. `apps/web/src/lib/fixtures.ts`
   Populate the field for all affected records.
3. Relevant page component
   Render it with `FieldWithSources` if it is a public, source-backed field.

Example categories:

- social profiles
- education details
- declared income
- election margin
- spouse profession

Use `AuditValue` for any public value that should show provenance.

### If The Field Should Also Exist In The Future Database Model

Update these places too:

1. `apps/web/src/db/schema.ts`
2. `apps/web/drizzle` via `npm run db:generate`
3. Any future repository/db mapping layer once the app stops using fixtures

### If The Field Should Be Searchable

Also update:

- `apps/web/src/lib/fixtures.ts` search documents
- optionally `apps/web/src/lib/search.ts` if ranking or semantic tags need to change

### If The Field Is Sensitive

Keep these standards:

- source-backed only
- prefer reviewed publication
- do not create accusation labels purely from article language
- use `inferred` and `reviewStatus` markers where needed

## How To Add Sources And Evidence Correctly

For every new published fact:

1. Create or reuse a `SourceSnapshot`
2. Create an `EvidenceItem`
3. Create a `ProvenanceLink` with `cite(...)`
4. Wrap the displayed value with `fact(...)`

That pattern is already used throughout `apps/web/src/lib/fixtures.ts`.

Recommended order:

```text
snapshot -> evidence item -> provenance link -> fact -> record -> search document
```

If a value is public but has no evidence, do not publish it.

## How To Add Search Coverage

Searchable content lives in `SearchDocument[]`.

Each document needs:

- `id`
- `ownerType`
- `ownerId`
- `documentType`
- `text`
- `tags`
- `reasonLabel`
- `evidenceIds`
- `weight`

Guidance:

- Use `documentType: "profile"` for general biography or role text
- Use `documentType: "case"` for affidavit-backed criminal disclosure text
- Use `documentType: "asset"` for finance-related search
- Use `documentType: "news"` for metadata-backed article references

For sensitive queries, structured case documents matter most. If you add only news documents, the entity may still be intentionally filtered out for certain accusation-like searches.

## How The Worker Fits In

The worker lives in `workers/ingest`.

It currently supports:

- `manifest`
  Print the source plan
- `fetch-myneta --url ...`
  Fetch and parse one MyNeta candidate page

Run it like this:

```bash
cd workers/ingest
python3 -m venv .venv
source .venv/bin/activate
pip install -e .
python -m infotracker_ingest.cli manifest --pretty
python -m infotracker_ingest.cli fetch-myneta --url https://www.myneta.info/LokSabha2024/candidate.php?candidate_id=8974
```

Files to know:

- `workers/ingest/src/infotracker_ingest/cli.py`
  Command entrypoint
- `workers/ingest/src/infotracker_ingest/fetchers/myneta.py`
  First-pass parser for MyNeta candidate pages
- `workers/ingest/src/infotracker_ingest/models.py`
  Pydantic output models
- `workers/ingest/src/infotracker_ingest/source_manifest.py`
  Current source priorities and refresh posture

Today the worker output is not auto-imported into the fixture dataset. That bridge still needs to be built.

## Database Layer

The future relational model is already defined in `apps/web/src/db/schema.ts`.

Important tables include:

- `parties`
- `politicians`
- `offices`
- `politician_offices`
- `family_members`
- `asset_declarations`
- `liability_declarations`
- `criminal_cases`
- `case_status_inferences`
- `news_articles`
- `article_mentions`
- `source_records`
- `source_snapshots`
- `evidence_items`
- `field_provenance`
- `search_documents`
- `refresh_runs`
- `refresh_events`
- `admin_users`

This schema is ahead of the current UI wiring. The UI is still reading from fixtures.

## Testing And Verification

Web app checks:

```bash
cd apps/web
npm run lint
npm run typecheck
npm run test
npm run build
```

Schema generation:

```bash
cd apps/web
npm run db:generate
```

Useful manual checks:

- open `/search`
- open a politician profile
- click source badges and confirm the evidence drawer opens
- open `/sources/<snapshotId>`
- confirm `/admin/imports` returns `401` without admin env vars
- confirm admin works with valid Basic Auth

## Important Conventions

- Keep public data source-backed
- Prefer `FieldWithSources` for public fields
- Prefer `SourceBadge` rather than custom source UI
- Keep sensitive case/status language neutral and evidence-first
- Treat news as supporting context, not accusation synthesis
- Add search documents when you add public records
- If a field is inferred, mark it
- If a field is pending review, mark it

## Known Limitations

- Fixture-backed data only
- No live Postgres read path yet
- Admin actions are scaffolded, not persistent
- Worker output is not auto-ingested
- Coverage is intentionally small and curated
- Search uses semantic tags, not real embeddings yet
- Court-status automation is intentionally out of scope for unattended v1 behavior

## Good First Tasks

- Add another politician using the existing fixture pattern
- Add another party and state page record
- Expand `SearchDocument[]` coverage for better discovery
- Add a real fixture-to-schema mapper
- Wire the UI to the Postgres schema
- Convert worker JSON into persisted snapshots and evidence rows

## If You Are Extending This Project

Use this decision rule:

- If you want the UI to work today, update fixtures
- If you want the future architecture to support it, update schema too
- If you want it searchable, update search documents
- If you want it publishable, add evidence first

That keeps the current app working while still moving the real system forward.
