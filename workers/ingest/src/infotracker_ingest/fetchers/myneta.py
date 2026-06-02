from __future__ import annotations

import re

import requests
from bs4 import BeautifulSoup

from infotracker_ingest.models import MynetaCandidateSnapshot


class MynetaFetcher:
    def __init__(self, timeout: int = 20) -> None:
        self.timeout = timeout

    def fetch(self, url: str) -> MynetaCandidateSnapshot:
        response = requests.get(
            url,
            timeout=self.timeout,
            headers={
                "User-Agent": "InfoTrackerIngest/0.1 (+https://local.infotracker)",
            },
        )
        response.raise_for_status()
        soup = BeautifulSoup(response.text, "html.parser")
        text = soup.get_text(" ", strip=True)
        title = soup.title.string.strip() if soup.title and soup.title.string else None
        candidate_heading = soup.find("h2")
        constituency_heading = soup.find("h5")

        candidate_name = None
        if candidate_heading:
            candidate_name = re.sub(r"\s*\(Winner\)\s*$", "", candidate_heading.get_text(" ", strip=True))

        constituency_name = None
        state_name = None
        if constituency_heading:
            constituency_text = constituency_heading.get_text(" ", strip=True)
            constituency_match = re.match(r"(.+?)\s*\((.+)\)\s*$", constituency_text)
            if constituency_match:
                constituency_name = constituency_match.group(1).strip()
                state_name = constituency_match.group(2).strip()
            else:
                constituency_name = constituency_text

        def capture(pattern: str) -> str | None:
            match = re.search(pattern, text, flags=re.IGNORECASE)
            if not match:
                return None
            return " ".join(part.strip() for part in match.groups() if part and part.strip()) or None

        snapshot = MynetaCandidateSnapshot(
            source_url=url,
            title=title,
            name=candidate_name
            or capture(r"Affidavit Information of Candidate:\s*([A-Z .()'-]+)"),
            constituency=constituency_name or capture(r"Constituency-\s*([A-Z ()-]+)"),
            state=state_name or capture(r"Constituency-\s*[A-Z .'-]+\(([^)]+)\)\s+-"),
            party=capture(r"Party:\s*(.+?)\s+S/o\|D/o\|W/o:"),
            family_label=capture(r"S/o\|D/o\|W/o:\s*(.+?)\s+Age:"),
            age=capture(r"Age:\s*([0-9]+)"),
            self_profession=capture(r"Self Profession:\s*(.+?)\s+Spouse Profession:"),
            spouse_profession=capture(r"Spouse Profession:\s*(.+?)\s+Other Elections"),
            crime_meter=capture(r"Crime-O-Meter\s*(.+?)\s+Details of PAN")
            or capture(r"Crime-O-Meter\s*Number of Criminal Cases:\s*([0-9]+|No criminal cases)"),
            assets=capture(r"Assets:\s*Rs\s*([0-9,]+[^L]*|Nil)"),
            liabilities=capture(r"Liabilities:\s*Rs\s*([0-9,]+[^L]*|Nil)"),
            educational_details=capture(r"Educational Details\s*Category:\s*(.+?)\s+###"),
        )

        if not snapshot.name:
            snapshot.notes.append("Name could not be extracted cleanly from the first-pass parser.")
        if not snapshot.party:
            snapshot.notes.append("Party could not be extracted cleanly from the first-pass parser.")

        return snapshot
