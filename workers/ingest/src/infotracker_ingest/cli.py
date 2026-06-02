from __future__ import annotations

import argparse
import json
from pathlib import Path

import requests

from infotracker_ingest.fetchers import GenericHtmlFetcher, MynetaFetcher
from infotracker_ingest.models import SourceManifestEntry, SourceRefreshResult
from infotracker_ingest.source_manifest import build_manifest


def build_manifest_index() -> dict[str, SourceManifestEntry]:
    return {item.slug: item for item in build_manifest()}


def write_payload(payload: dict, output: str | None) -> None:
    serialized = json.dumps(payload, indent=2)
    if output is None:
        print(serialized)
        return

    target = Path(output)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(serialized + "\n", encoding="utf-8")
    print(f"Wrote refresh payload to {target}")


def main() -> None:
    parser = argparse.ArgumentParser(prog="infotracker-ingest")
    subparsers = parser.add_subparsers(dest="command", required=True)

    manifest_parser = subparsers.add_parser("manifest", help="Print source manifest JSON")
    manifest_parser.add_argument("--pretty", action="store_true", help="Pretty-print JSON output")

    describe_parser = subparsers.add_parser(
        "describe-source",
        help="Print a single manifest entry and its upstream lineage",
    )
    describe_parser.add_argument("--slug", required=True, help="Tracked source slug")

    myneta_parser = subparsers.add_parser(
        "fetch-myneta",
        help="Fetch a MyNeta candidate page and emit first-pass parsed JSON",
    )
    myneta_parser.add_argument("--url", required=True, help="MyNeta candidate URL")

    refresh_parser = subparsers.add_parser(
        "refresh-source",
        help="Fetch a tracked source URL and emit a manual refresh payload",
    )
    refresh_parser.add_argument("--slug", required=True, help="Tracked source slug from the manifest")
    refresh_parser.add_argument(
        "--url",
        help="Optional override URL. If omitted, the manifest default or homepage URL is used.",
    )
    refresh_parser.add_argument(
        "--output",
        help="Optional file path to write the refresh payload JSON to.",
    )

    args = parser.parse_args()
    manifest_index = build_manifest_index()

    if args.command == "manifest":
        entries = [item.model_dump() for item in build_manifest()]
        print(json.dumps(entries, indent=2 if args.pretty else None))
        return

    if args.command == "describe-source":
        entry = manifest_index.get(args.slug)
        if entry is None:
            parser.error(f"Unknown source slug: {args.slug}")

        payload = {
            "source": entry.model_dump(),
            "upstream": manifest_index.get(entry.mirror_of).model_dump() if entry.mirror_of else None,
        }
        print(json.dumps(payload, indent=2))
        return

    if args.command == "fetch-myneta":
        snapshot = MynetaFetcher().fetch(args.url)
        print(json.dumps(snapshot.model_dump(), indent=2))
        return

    if args.command == "refresh-source":
        entry = manifest_index.get(args.slug)
        if entry is None:
            parser.error(f"Unknown source slug: {args.slug}")

        refresh_url = args.url or entry.default_refresh_url or entry.homepage_url
        if not refresh_url:
            parser.error(f"Source slug {args.slug} does not have a refreshable URL.")

        try:
            if entry.source_kind == "myneta_mirror":
                payload = SourceRefreshResult(
                    source=entry,
                    refresh_url=refresh_url,
                    fetched_kind="myneta_candidate",
                    payload=MynetaFetcher().fetch(refresh_url).model_dump(),
                )
            else:
                payload = SourceRefreshResult(
                    source=entry,
                    refresh_url=refresh_url,
                    fetched_kind="html_snapshot",
                    payload=GenericHtmlFetcher().fetch(refresh_url).model_dump(),
                )
        except requests.RequestException as exc:
            payload = SourceRefreshResult(
                source=entry,
                refresh_url=refresh_url,
                ok=False,
                fetched_kind="http_error",
                error=str(exc),
                payload={
                    "source_url": refresh_url,
                    "notes": [
                        "Source refresh failed at fetch time.",
                        "Some official portals may require a browser session, a different user-agent posture, or a manual download workflow.",
                    ],
                },
            )
        except Exception as exc:
            payload = SourceRefreshResult(
                source=entry,
                refresh_url=refresh_url,
                ok=False,
                fetched_kind="unexpected_error",
                error=str(exc),
                payload={
                    "source_url": refresh_url,
                    "notes": ["Source refresh failed before a structured payload could be parsed."],
                },
            )

        write_payload(payload.model_dump(), args.output)
        return


if __name__ == "__main__":
    main()
