from __future__ import annotations

import requests
from bs4 import BeautifulSoup

from infotracker_ingest.models import HtmlSourceSnapshot


class GenericHtmlFetcher:
    def __init__(self, timeout: int = 20) -> None:
        self.timeout = timeout

    def fetch(self, url: str) -> HtmlSourceSnapshot:
        response = requests.get(
            url,
            timeout=self.timeout,
            headers={
                "User-Agent": "InfoTrackerIngest/0.1 (+https://local.infotracker)",
            },
        )
        response.raise_for_status()
        soup = BeautifulSoup(response.text, "html.parser")

        description = None
        description_tag = soup.find("meta", attrs={"name": "description"})
        if description_tag and description_tag.get("content"):
            description = description_tag["content"].strip()

        canonical_url = None
        canonical_tag = soup.find("link", attrs={"rel": "canonical"})
        if canonical_tag and canonical_tag.get("href"):
            canonical_url = canonical_tag["href"].strip()

        heading = None
        heading_tag = soup.find(["h1", "h2"])
        if heading_tag:
            heading = heading_tag.get_text(" ", strip=True)

        text_excerpt = " ".join(soup.get_text(" ", strip=True).split())
        if text_excerpt:
            text_excerpt = text_excerpt[:400]

        snapshot = HtmlSourceSnapshot(
            source_url=url,
            title=soup.title.string.strip() if soup.title and soup.title.string else None,
            heading=heading,
            description=description,
            canonical_url=canonical_url,
            text_excerpt=text_excerpt or None,
        )

        if not snapshot.title:
            snapshot.notes.append("Title could not be extracted from the HTML document.")

        return snapshot
