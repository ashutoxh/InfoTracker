# InfoTracker Ingest Worker

Python worker scaffold for audited source fetching, source registry inspection, and first-pass parsing.

## Setup

Use a local virtual environment so the worker does not depend on the system Python state:

```bash
cd workers/ingest
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -e .
```

## Commands

```bash
python -m infotracker_ingest.cli manifest --pretty
python -m infotracker_ingest.cli describe-source --slug myneta-lok-sabha-2024
python -m infotracker_ingest.cli fetch-myneta --url https://www.myneta.info/LokSabha2024/candidate.php?candidate_id=8974
python -m infotracker_ingest.cli refresh-source --slug myneta-lok-sabha-2024 --output output/myneta-lok-sabha-2024.json
python -m infotracker_ingest.cli refresh-source --slug eci-affidavit-portal --output output/eci-affidavit-portal.json
```

## Current Scope

- Source manifest output for bootstrap orchestration
- Source-level lineage lookup via `describe-source`
- Manual source refresh payloads via `refresh-source`
- Working first-pass MyNeta fetcher for candidate summary fields
- Generic HTML snapshot fetcher for official or supporting source pages
- JSON output designed to be consumed by the web app's evidence and snapshot pipeline later

## Source Posture

- `eci-affidavit-portal` is the primary upstream disclosure source.
- `myneta-lok-sabha-2024` is a secondary mirror used for speed, backfill, and cross-checking.
- If an official source blocks scripted fetches, the worker writes a structured failure payload rather than crashing.

## Notes

- MyNeta candidate parsing is a first-pass parser. Name, constituency, state, party, age, profession, and crime summary are currently the most reliable extracted fields.
- Some official portals may require a manual browser-assisted workflow or different access posture before they can be fetched automatically.
