from __future__ import annotations

from datetime import datetime, timezone

from pydantic import BaseModel, Field


class SourceManifestEntry(BaseModel):
    slug: str
    name: str
    priority: int
    source_kind: str
    source_family: str
    authority: str
    homepage_url: str
    refresh_mode: str
    notes: str
    mirror_of: str | None = None
    default_refresh_url: str | None = None


class HtmlSourceSnapshot(BaseModel):
    source_url: str
    fetched_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    title: str | None = None
    heading: str | None = None
    description: str | None = None
    canonical_url: str | None = None
    text_excerpt: str | None = None
    notes: list[str] = Field(default_factory=list)


class MynetaCandidateSnapshot(BaseModel):
    source_url: str
    fetched_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    title: str | None = None
    name: str | None = None
    constituency: str | None = None
    state: str | None = None
    party: str | None = None
    family_label: str | None = None
    age: str | None = None
    self_profession: str | None = None
    spouse_profession: str | None = None
    crime_meter: str | None = None
    assets: str | None = None
    liabilities: str | None = None
    educational_details: str | None = None
    notes: list[str] = Field(default_factory=list)


class SourceRefreshResult(BaseModel):
    source: SourceManifestEntry
    refresh_scope: str = "source"
    refresh_url: str
    ok: bool = True
    fetched_kind: str
    error: str | None = None
    payload: dict
