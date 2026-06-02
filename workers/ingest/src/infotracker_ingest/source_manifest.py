from infotracker_ingest.models import SourceManifestEntry


def build_manifest() -> list[SourceManifestEntry]:
    return [
        SourceManifestEntry(
            slug="eci-affidavit-portal",
            name="ECI candidate affidavit portal",
            priority=1,
            source_kind="official_affidavit",
            source_family="eci",
            authority="Election Commission of India",
            homepage_url="https://affidavit.eci.gov.in/",
            refresh_mode="manual",
            notes=(
                "Primary source family for candidate disclosures. Use for source-level and "
                "election-level refresh before any mirror import is published."
            ),
            default_refresh_url="https://affidavit.eci.gov.in/",
        ),
        SourceManifestEntry(
            slug="myneta-lok-sabha-2024",
            name="MyNeta / ADR election-watch mirrors",
            priority=2,
            source_kind="myneta_mirror",
            source_family="myneta",
            authority="Association for Democratic Reforms",
            homepage_url="https://myneta.info/",
            refresh_mode="manual",
            notes=(
                "Secondary mirror for parsing speed, summary tables, comparison charts, and "
                "historical backfill. ADR FAQ states that Election Watch data is sourced from "
                "candidate affidavits obtained from ECI."
            ),
            mirror_of="eci-affidavit-portal",
            default_refresh_url="https://www.myneta.info/LokSabha2024/candidate.php?candidate_id=8974",
        ),
        SourceManifestEntry(
            slug="digital-sansad-lok-sabha",
            name="Digital Sansad and legislature directories",
            priority=3,
            source_kind="parliament_directory",
            source_family="sansad",
            authority="Lok Sabha / Rajya Sabha Secretariat",
            homepage_url="https://sansad.in/ls/members",
            refresh_mode="manual",
            notes=(
                "Primary office-verification source for current MPs and Rajya Sabha members. "
                "Use after contest data is refreshed so current office state can be reconciled "
                "without deleting historical person records."
            ),
            default_refresh_url="https://sansad.in/ls/members",
        ),
        SourceManifestEntry(
            slug="eci-party-finance-filings",
            name="ECI party finance filings",
            priority=4,
            source_kind="party_finance_filing",
            source_family="eci_party_finance",
            authority="Election Commission of India",
            homepage_url="https://www.eci.gov.in/",
            refresh_mode="manual",
            notes=(
                "Primary source family for contribution reports and annual party finance filings. "
                "Use for party-watch refreshes."
            ),
            default_refresh_url="https://www.eci.gov.in/",
        ),
        SourceManifestEntry(
            slug="eci-electoral-bonds",
            name="ECI electoral bonds disclosures",
            priority=5,
            source_kind="electoral_bond_dataset",
            source_family="eci_electoral_bonds",
            authority="Election Commission of India",
            homepage_url="https://elections24.eci.gov.in/eci-updates.html",
            refresh_mode="manual",
            notes=(
                "Primary disclosure note and uploaded data from ECI. Row-level party matching may "
                "still require a secondary analytical layer."
            ),
            default_refresh_url="https://elections24.eci.gov.in/eci-updates.html",
        ),
        SourceManifestEntry(
            slug="adr-party-watch",
            name="ADR party-watch and bond analysis",
            priority=6,
            source_kind="electoral_bond_dataset",
            source_family="adr_party_watch",
            authority="Association for Democratic Reforms",
            homepage_url="https://adrindia.org/",
            refresh_mode="manual",
            notes=(
                "Secondary backfill layer for party-wise bond totals and comparison views when "
                "official filings are hard to aggregate."
            ),
            default_refresh_url="https://adrindia.org/content/faqs",
        ),
        SourceManifestEntry(
            slug="curated-news",
            name="Curated news references",
            priority=7,
            source_kind="news_article",
            source_family="news",
            authority="Reviewed publishers",
            homepage_url="https://apnews.com/",
            refresh_mode="manual",
            notes=(
                "Publishes metadata and paraphrased summaries only; sensitive entity labels stay "
                "source-backed and structured."
            ),
            default_refresh_url="https://apnews.com/",
        ),
        SourceManifestEntry(
            slug="court-status-review",
            name="Court-status enrichment",
            priority=8,
            source_kind="court_portal",
            source_family="court",
            authority="Interactive court portals and manual review",
            homepage_url="https://services.ecourts.gov.in/ecourtindia_v6/",
            refresh_mode="review-heavy",
            notes=(
                "Interactive official court flows mean broad unattended automation remains out of "
                "scope; use for evidence gathering and inferred status review."
            ),
            default_refresh_url="https://services.ecourts.gov.in/ecourtindia_v6/",
        ),
    ]
