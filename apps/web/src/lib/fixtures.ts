import type {
  AliasRecord,
  AppDataset,
  AuditValue,
  CaseRecord,
  CandidacyRecord,
  ConstituencyRecord,
  ElectoralBondRecord,
  ElectionRecord,
  EvidenceItem,
  FamilyMemberRecord,
  MergeCandidate,
  MinisterAssetRecord,
  NewsMention,
  OfficeRecord,
  ImportRun,
  ParserIssue,
  PartyFinancialFilingRecord,
  PartyLargeDonationRecord,
  PartyRecord,
  PoliticianRecord,
  ProvenanceLink,
  RefreshRun,
  SearchDocument,
  SourceHistoryRecord,
  SourceSnapshot,
  StateRecord,
  TrackedSourceRecord,
} from "@/lib/types";
import {
  lokSabhaRosterMembers,
  type LokSabhaRosterMember,
  rajyaSabhaRosterMembers,
  type RajyaSabhaRosterMember,
} from "@/lib/parliament-roster";

function cite(
  evidenceItemId: string,
  snapshotId: string,
  label: string,
  confidence = 0.98,
  reviewStatus: ProvenanceLink["reviewStatus"] = "reviewed",
  inferred = false,
): ProvenanceLink {
  return {
    evidenceItemId,
    snapshotId,
    label,
    confidence,
    reviewStatus,
    inferred,
  };
}

function fact(
  value: string,
  sources: ProvenanceLink[],
  extras: Pick<AuditValue, "confidence" | "inferred" | "reviewStatus"> = {},
): AuditValue {
  return {
    value,
    sources,
    ...extras,
  };
}

function alias(id: string, value: string, sources: ProvenanceLink[]): AliasRecord {
  return {
    id,
    label: fact(value, sources),
  };
}

function historyRecord(
  id: string,
  label: string,
  labelSources: ProvenanceLink[],
  notes: string,
  noteSources: ProvenanceLink[] = labelSources,
  status = "Published",
  statusSources: ProvenanceLink[] = [cite("evidence-system-counts", "snapshot-system-audit-2026-04-20", "system counts", 1)],
  fetchedAt = "20 Apr 2026",
  fetchedSources: ProvenanceLink[] = labelSources,
): SourceHistoryRecord {
  return {
    id,
    label: fact(label, labelSources),
    status: fact(status, statusSources),
    fetchedAt: fact(fetchedAt, fetchedSources),
    notes: fact(notes, noteSources),
  };
}

function officeRecord(
  id: string,
  role: string,
  period: string,
  notes: string,
  sources: ProvenanceLink[],
  noteSources: ProvenanceLink[] = sources,
): OfficeRecord {
  return {
    id,
    role: fact(role, sources),
    period: fact(period, sources),
    notes: fact(notes, noteSources),
  };
}

function familyRecord(
  id: string,
  relation: string,
  name: string,
  notes: string,
  sources: ProvenanceLink[],
  noteSources: ProvenanceLink[] = sources,
): FamilyMemberRecord {
  return {
    id,
    relation: fact(relation, sources),
    name: fact(name, sources),
    notes: fact(notes, noteSources),
  };
}

function newsRecord(
  id: string,
  title: string,
  publisher: string,
  publishedAt: string,
  summary: string,
  link: string,
  sources: ProvenanceLink[],
): NewsMention {
  return {
    id,
    title: fact(title, sources),
    publisher: fact(publisher, sources),
    publishedAt: fact(publishedAt, sources),
    summary: fact(summary, sources),
    link,
    reasonLabel: "news mention",
  };
}

function caseRecord(
  id: string,
  title: string,
  status: string,
  sections: string,
  summary: string,
  categoryTags: string[],
  sources: ProvenanceLink[],
  extras: Partial<Pick<CaseRecord, "court" | "caseNumber" | "filingYear" | "stage">> = {},
): CaseRecord {
  return {
    id,
    title: fact(title, sources),
    status: fact(status, sources),
    sections: fact(sections, sources),
    summary: fact(summary, sources),
    categoryTags,
    ...extras,
  };
}

const sourceSnapshots: SourceSnapshot[] = [
  {
    id: "snapshot-system-audit-2026-04-20",
    title: "InfoTracker seed audit",
    sourceName: "InfoTracker system audit",
    sourceUrl: "internal://system-audit/2026-04-20",
    sourceKind: "system_audit",
    sourceFamily: "internal",
    authority: "InfoTracker",
    coverageScope: "Published fixture graph and refresh posture",
    primaryRank: 0,
    refreshStrategy: "manual",
    parserKey: "audit-v2",
    activityStatus: "active",
    fetchedAt: "2026-04-20T14:10:00.000Z",
    parserVersion: "audit-v2.0.0",
    checksum: "sha256:system-audit-2026-04-20",
    description:
      "System-generated audit snapshot used to surface lifecycle, refresh, source-priority, and archive policy fields.",
    recordCount: 34 + lokSabhaRosterMembers.length + rajyaSabhaRosterMembers.length,
  },
  {
    id: "snapshot-adr-faq-2026",
    title: "ADR FAQ on MyNeta and Election Watch",
    sourceName: "Association for Democratic Reforms",
    sourceUrl: "https://adrindia.org/content/faqs",
    sourceKind: "myneta_mirror",
    sourceFamily: "myneta",
    authority: "ADR",
    coverageScope: "MyNeta provenance and source policy",
    primaryRank: 2,
    refreshStrategy: "manual",
    parserKey: "adr-faq",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:20:00.000Z",
    parserVersion: "html-v1.0.0",
    checksum: "sha256:adr-faq-2026",
    description:
      "FAQ page used to document that MyNeta is an ADR-run mirror of candidate affidavits obtained from ECI.",
    recordCount: 5,
  },
  {
    id: "snapshot-eci-affidavit-portal-2026",
    title: "ECI candidate affidavit portal",
    sourceName: "Election Commission of India",
    sourceUrl: "https://affidavit.eci.gov.in/",
    sourceKind: "official_affidavit",
    sourceFamily: "eci",
    authority: "Election Commission of India",
    coverageScope: "Official candidate affidavit entrypoint",
    primaryRank: 1,
    refreshStrategy: "manual",
    parserKey: "eci-affidavit-root",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:18:00.000Z",
    parserVersion: "html-v1.0.0",
    checksum: "sha256:eci-affidavit-portal-2026",
    description:
      "Official affidavit portal used as the primary source family for candidate disclosures and source precedence.",
    recordCount: 1,
  },
  {
    id: "snapshot-myneta-modi-2024",
    title: "Narendra Modi | Lok Sabha 2024 affidavit mirror",
    sourceName: "MyNeta / ADR",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=8974",
    sourceKind: "myneta_mirror",
    sourceFamily: "myneta",
    authority: "ADR / National Election Watch",
    coverageScope: "Narendra Modi affidavit mirror",
    primaryRank: 2,
    refreshStrategy: "manual",
    parserKey: "myneta-candidate",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:24:00.000Z",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:myneta-modi-2024",
    description:
      "Mirror of the self-declared Lok Sabha 2024 affidavit for Narendra Modi, Varanasi.",
    recordCount: 18,
  },
  {
    id: "snapshot-myneta-rahul-rae-2024",
    title: "Rahul Gandhi | Rae Bareli | Lok Sabha 2024 affidavit mirror",
    sourceName: "MyNeta / ADR",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=7651",
    sourceKind: "myneta_mirror",
    sourceFamily: "myneta",
    authority: "ADR / National Election Watch",
    coverageScope: "Rahul Gandhi Rae Bareli affidavit mirror",
    primaryRank: 2,
    refreshStrategy: "manual",
    parserKey: "myneta-candidate",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:26:00.000Z",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:myneta-rahul-rae-2024",
    description:
      "Mirror of the Rae Bareli self-declared affidavit filed by Rahul Gandhi in Lok Sabha 2024.",
    recordCount: 26,
  },
  {
    id: "snapshot-myneta-rahul-wayanad-2024",
    title: "Rahul Gandhi | Wayanad | Lok Sabha 2024 affidavit mirror",
    sourceName: "MyNeta / ADR",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=2195",
    sourceKind: "myneta_mirror",
    sourceFamily: "myneta",
    authority: "ADR / National Election Watch",
    coverageScope: "Rahul Gandhi Wayanad affidavit mirror",
    primaryRank: 2,
    refreshStrategy: "manual",
    parserKey: "myneta-candidate",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:29:00.000Z",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:myneta-rahul-wayanad-2024",
    description:
      "Mirror of the Wayanad self-declared affidavit filed by Rahul Gandhi in Lok Sabha 2024.",
    recordCount: 25,
  },
  {
    id: "snapshot-myneta-owaisi-2024",
    title: "Asaduddin Owaisi | Lok Sabha 2024 affidavit mirror",
    sourceName: "MyNeta / ADR",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=5228",
    sourceKind: "myneta_mirror",
    sourceFamily: "myneta",
    authority: "ADR / National Election Watch",
    coverageScope: "Asaduddin Owaisi affidavit mirror",
    primaryRank: 2,
    refreshStrategy: "manual",
    parserKey: "myneta-candidate",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:31:00.000Z",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:myneta-owaisi-2024",
    description:
      "Mirror of the Hyderabad self-declared affidavit filed by Asaduddin Owaisi in Lok Sabha 2024.",
    recordCount: 23,
  },
  {
    id: "snapshot-myneta-amit-2024",
    title: "Amit Shah | Lok Sabha 2024 affidavit mirror",
    sourceName: "MyNeta / ADR",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=4427",
    sourceKind: "myneta_mirror",
    sourceFamily: "myneta",
    authority: "ADR / National Election Watch",
    coverageScope: "Amit Shah affidavit mirror",
    primaryRank: 2,
    refreshStrategy: "manual",
    parserKey: "myneta-candidate",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:33:00.000Z",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:myneta-amit-2024",
    description:
      "Mirror of the Gandhinagar self-declared affidavit filed by Amit Shah in Lok Sabha 2024.",
    recordCount: 22,
  },
  {
    id: "snapshot-myneta-smriti-2024",
    title: "Smriti Irani | Lok Sabha 2024 affidavit mirror",
    sourceName: "MyNeta / ADR",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=7171",
    sourceKind: "myneta_mirror",
    sourceFamily: "myneta",
    authority: "ADR / National Election Watch",
    coverageScope: "Smriti Irani affidavit mirror",
    primaryRank: 2,
    refreshStrategy: "manual",
    parserKey: "myneta-candidate",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:35:00.000Z",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:myneta-smriti-2024",
    description:
      "Mirror of the Amethi self-declared affidavit filed by Smriti Irani in Lok Sabha 2024.",
    recordCount: 18,
  },
  {
    id: "snapshot-myneta-sonia-rs-2024",
    title: "Sonia Gandhi | Rajya Sabha 2024 declaration mirror",
    sourceName: "MyNeta / ADR",
    sourceUrl: "https://myneta.info/interestbyrajyasabhamember/candidate.php?candidate_id=1032",
    sourceKind: "myneta_mirror",
    sourceFamily: "myneta",
    authority: "ADR / National Election Watch",
    coverageScope: "Sonia Gandhi Rajya Sabha declaration mirror",
    primaryRank: 2,
    refreshStrategy: "manual",
    parserKey: "myneta-rs-interest",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:37:00.000Z",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:myneta-sonia-rs-2024",
    description:
      "Mirror of the Rajya Sabha declaration page for Sonia Gandhi, Rajasthan (2024-2030).",
    recordCount: 17,
  },
  {
    id: "snapshot-sansad-ls-members-2026",
    title: "Digital Sansad | Lok Sabha members",
    sourceName: "Digital Sansad",
    sourceUrl: "https://sansad.in/ls/members",
    sourceKind: "parliament_directory",
    sourceFamily: "sansad",
    authority: "Lok Sabha Secretariat",
    coverageScope: "Current Lok Sabha directory",
    primaryRank: 1,
    refreshStrategy: "manual",
    parserKey: "sansad-members",
    activityStatus: "active",
    fetchedAt: "2026-05-02T16:00:00.000Z",
    parserVersion: "sansad-v1.1.0",
    checksum: "sha256:sansad-ls-members-2026",
    description:
      "Current Lok Sabha members directory used as the primary current-office source for active MPs and party rosters.",
    recordCount: lokSabhaRosterMembers.length,
  },
  {
    id: "snapshot-sansad-rs-members-2026",
    title: "Digital Sansad | Rajya Sabha members",
    sourceName: "Digital Sansad",
    sourceUrl: "https://sansad.in/rs/members",
    sourceKind: "parliament_directory",
    sourceFamily: "sansad",
    authority: "Rajya Sabha Secretariat",
    coverageScope: "Current Rajya Sabha directory",
    primaryRank: 1,
    refreshStrategy: "manual",
    parserKey: "sansad-rs-members",
    activityStatus: "active",
    fetchedAt: "2026-05-02T16:02:00.000Z",
    parserVersion: "sansad-v1.1.0",
    checksum: "sha256:sansad-rs-members-2026",
    description:
      "Current Rajya Sabha members directory used as the primary current-office source for party rosters.",
    recordCount: rajyaSabhaRosterMembers.length,
  },
  {
    id: "snapshot-sansad-rs-sonia-2026",
    title: "Digital Sansad | Sonia Gandhi Rajya Sabha bio-profile",
    sourceName: "Digital Sansad",
    sourceUrl: "https://sansad.in/rs/members/biography/2173",
    sourceKind: "parliament_directory",
    sourceFamily: "sansad",
    authority: "Rajya Sabha Secretariat",
    coverageScope: "Current Rajya Sabha bio-profile",
    primaryRank: 1,
    refreshStrategy: "manual",
    parserKey: "sansad-member-bio",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:42:00.000Z",
    parserVersion: "sansad-v1.1.0",
    checksum: "sha256:sansad-rs-sonia-2026",
    description:
      "Rajya Sabha bio-profile used to verify Sonia Gandhi's current chamber and seat posture.",
    recordCount: 1,
  },
  {
    id: "snapshot-eci-bjp-contribution-2022-23",
    title: "BJP contribution report FY 2022-23",
    sourceName: "Election Commission of India",
    sourceUrl:
      "https://www.eci.gov.in/eci-backend/public/pdf/report/2023/January/contribution/BJP%20CR%20for%20FY%202022-23.pdf",
    sourceKind: "party_finance_filing",
    sourceFamily: "eci_party_finance",
    authority: "Election Commission of India",
    coverageScope: "Party contribution report",
    primaryRank: 1,
    refreshStrategy: "manual",
    parserKey: "eci-contribution-report",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:45:00.000Z",
    parserVersion: "pdf-v1.0.0",
    checksum: "sha256:eci-bjp-contribution-2022-23",
    description:
      "Official BJP contribution report used for party finance backfill and donor table seeding.",
    recordCount: 1,
  },
  {
    id: "snapshot-eci-inc-contribution-2022-23",
    title: "INC contribution report FY 2022-23",
    sourceName: "Election Commission of India",
    sourceUrl:
      "https://www.eci.gov.in/eci-backend/public/pdf/report/2023/January/contribution/CR%20of%20INC%20for%20FY%202022-23.pdf",
    sourceKind: "party_finance_filing",
    sourceFamily: "eci_party_finance",
    authority: "Election Commission of India",
    coverageScope: "Party contribution report",
    primaryRank: 1,
    refreshStrategy: "manual",
    parserKey: "eci-contribution-report",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:46:00.000Z",
    parserVersion: "pdf-v1.0.0",
    checksum: "sha256:eci-inc-contribution-2022-23",
    description:
      "Official INC contribution report used for party finance backfill and donor table seeding.",
    recordCount: 1,
  },
  {
    id: "snapshot-eci-electoral-bonds-note-2024",
    title: "ECI public disclosure note on electoral bonds",
    sourceName: "Election Commission of India",
    sourceUrl: "https://elections24.eci.gov.in/eci-updates.html",
    sourceKind: "electoral_bond_dataset",
    sourceFamily: "eci_electoral_bonds",
    authority: "Election Commission of India",
    coverageScope: "Public disclosure of electoral bond uploads",
    primaryRank: 1,
    refreshStrategy: "manual",
    parserKey: "eci-bonds-note",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:49:00.000Z",
    parserVersion: "html-v1.0.0",
    checksum: "sha256:eci-electoral-bonds-note-2024",
    description:
      "ECI update page confirming publication of electoral bond data received from SBI.",
    recordCount: 1,
  },
  {
    id: "snapshot-adr-electoral-bonds-2024",
    title: "ADR party-wise electoral bonds analysis",
    sourceName: "Association for Democratic Reforms",
    sourceUrl: "https://adrindia.org/sites/default/files/Party_wise_EBs_data_15-02-2024.pdf",
    sourceKind: "electoral_bond_dataset",
    sourceFamily: "adr_party_watch",
    authority: "ADR",
    coverageScope: "Party-wise bond backfill",
    primaryRank: 2,
    refreshStrategy: "manual",
    parserKey: "adr-bonds-pdf",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:51:00.000Z",
    parserVersion: "pdf-v1.0.0",
    checksum: "sha256:adr-electoral-bonds-2024",
    description:
      "ADR compiled view used for party-wise bond totals and cross-match confidence notes.",
    recordCount: 1,
  },
  {
    id: "snapshot-ap-modi-2024",
    title: "AP coverage of Narendra Modi's 2024 return",
    sourceName: "Associated Press",
    sourceUrl: "https://apnews.com/article/7893efecc83fa8225a611f174e6420ee",
    sourceKind: "news_article",
    sourceFamily: "news",
    authority: "Associated Press",
    coverageScope: "Neutral result timeline",
    primaryRank: 3,
    refreshStrategy: "manual",
    parserKey: "news-metadata",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:54:00.000Z",
    publicationDate: "2024-06-04T00:00:00.000Z",
    parserVersion: "news-v1.0.0",
    checksum: "sha256:ap-modi-2024",
    description: "Neutral result coverage used for Modi's public timeline.",
    recordCount: 1,
  },
  {
    id: "snapshot-ie-rahul-2024",
    title: "Indian Express update on Rahul Gandhi's seat decision",
    sourceName: "The Indian Express",
    sourceUrl:
      "https://indianexpress.com/article/india/rahul-gandhi-wayanad-rae-bareli-priyanka-9400589/",
    sourceKind: "news_article",
    sourceFamily: "news",
    authority: "The Indian Express",
    coverageScope: "Neutral seat timeline",
    primaryRank: 3,
    refreshStrategy: "manual",
    parserKey: "news-metadata",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:56:00.000Z",
    publicationDate: "2024-06-17T00:00:00.000Z",
    parserVersion: "news-v1.0.0",
    checksum: "sha256:ie-rahul-2024",
    description:
      "Neutral timeline article covering Rahul Gandhi retaining Rae Bareli and vacating Wayanad.",
    recordCount: 1,
  },
  {
    id: "snapshot-ndtv-owaisi-2024",
    title: "NDTV coverage of Asaduddin Owaisi's Hyderabad win",
    sourceName: "NDTV",
    sourceUrl:
      "https://www.ndtv.com/india-news/lok-sabha-election-2024-results-live-asaduddin-owaisi-retains-hyderabad-with-a-margin-of-over-3-38-lakh-votes-5817731",
    sourceKind: "news_article",
    sourceFamily: "news",
    authority: "NDTV",
    coverageScope: "Neutral result timeline",
    primaryRank: 3,
    refreshStrategy: "manual",
    parserKey: "news-metadata",
    activityStatus: "active",
    fetchedAt: "2026-04-20T13:58:00.000Z",
    publicationDate: "2024-06-04T00:00:00.000Z",
    parserVersion: "news-v1.0.0",
    checksum: "sha256:ndtv-owaisi-2024",
    description: "Neutral result coverage used for Owaisi's public timeline.",
    recordCount: 1,
  },
  {
    id: "snapshot-ht-smriti-2024",
    title: "Hindustan Times coverage of Smriti Irani's Amethi loss",
    sourceName: "Hindustan Times",
    sourceUrl:
      "https://www.hindustantimes.com/india-news/lok-sabha-election-results-2024-live-smriti-irani-uttar-pradesh-amethi-bjp-kishori-lal-congress-101717495904815.html",
    sourceKind: "news_article",
    sourceFamily: "news",
    authority: "Hindustan Times",
    coverageScope: "Result and archive transition",
    primaryRank: 3,
    refreshStrategy: "manual",
    parserKey: "news-metadata",
    activityStatus: "active",
    fetchedAt: "2026-04-20T14:00:00.000Z",
    publicationDate: "2024-06-04T00:00:00.000Z",
    parserVersion: "news-v1.0.0",
    checksum: "sha256:ht-smriti-2024",
    description:
      "Result coverage used to explain Smriti Irani's transition to inactive archive status in the seeded slice.",
    recordCount: 1,
  },
];

const evidenceItems: EvidenceItem[] = [
  {
    id: "evidence-system-counts",
    snapshotId: "snapshot-system-audit-2026-04-20",
    sourceKind: "system_audit",
    sourceLabel: "Seeded entity counts",
    sourceUrl: "internal://system-audit/2026-04-20#counts",
    fetchedAt: "2026-04-20T14:10:00.000Z",
    rawLocator: "counts.seeded_entities",
    excerpt:
      "Current seeded archive covers curated affidavit profiles plus Digital Sansad Lok Sabha and Rajya Sabha roster backfill for party members.",
    extractedValue:
      `${lokSabhaRosterMembers.length} Lok Sabha roster rows | ${rajyaSabhaRosterMembers.length} Rajya Sabha roster rows | curated affidavit profiles retained`,
    parserVersion: "audit-v2.0.0",
    checksum: "sha256:system-counts",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-system-refresh-policy",
    snapshotId: "snapshot-system-audit-2026-04-20",
    sourceKind: "system_audit",
    sourceLabel: "Manual refresh posture",
    sourceUrl: "internal://system-audit/2026-04-20#refresh",
    fetchedAt: "2026-04-20T14:10:00.000Z",
    rawLocator: "policies.refresh",
    excerpt:
      "Manual refresh is enabled at the source, election, person, party, and state levels. Detailed Form 20 imports and broad court automation remain staged follow-on work.",
    extractedValue: "Manual refresh at source/election/person/party/state",
    parserVersion: "audit-v2.0.0",
    checksum: "sha256:system-refresh-policy",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-system-source-priority",
    snapshotId: "snapshot-system-audit-2026-04-20",
    sourceKind: "system_audit",
    sourceLabel: "Source precedence",
    sourceUrl: "internal://system-audit/2026-04-20#source-priority",
    fetchedAt: "2026-04-20T14:10:00.000Z",
    rawLocator: "policies.source_priority",
    excerpt:
      "Official ECI and legislature sources are treated as primary. MyNeta / ADR is tracked as a secondary mirror for parsing, backfill, and cross-checking.",
    extractedValue: "Official first; MyNeta mirror second",
    parserVersion: "audit-v2.0.0",
    checksum: "sha256:system-source-priority",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-system-inactive-policy",
    snapshotId: "snapshot-system-audit-2026-04-20",
    sourceKind: "system_audit",
    sourceLabel: "Inactive-not-delete policy",
    sourceUrl: "internal://system-audit/2026-04-20#inactive-policy",
    fetchedAt: "2026-04-20T14:10:00.000Z",
    rawLocator: "policies.inactive",
    excerpt:
      "No public person is deleted in application flows. Entities can move between active and inactive states while preserving all prior snapshots and public history.",
    extractedValue: "Inactive/archive only; never hard-delete",
    parserVersion: "audit-v2.0.0",
    checksum: "sha256:system-inactive-policy",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-system-election-slice",
    snapshotId: "snapshot-system-audit-2026-04-20",
    sourceKind: "system_audit",
    sourceLabel: "Election slice coverage",
    sourceUrl: "internal://system-audit/2026-04-20#elections",
    fetchedAt: "2026-04-20T14:10:00.000Z",
    rawLocator: "coverage.elections",
    excerpt:
      "Current election slice publishes Lok Sabha 2024 candidacies for seeded public figures plus Sonia Gandhi's 2024 Rajya Sabha declaration. Winner flags are published; some detailed vote counts remain pending richer ECI result imports.",
    extractedValue: "Lok Sabha 2024 + Rajya Sabha 2024 seeded",
    parserVersion: "audit-v2.0.0",
    checksum: "sha256:system-election-slice",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-adr-faq-source",
    snapshotId: "snapshot-adr-faq-2026",
    sourceKind: "myneta_mirror",
    sourceLabel: "ADR FAQ on MyNeta source",
    sourceUrl: "https://adrindia.org/content/faqs",
    fetchedAt: "2026-04-20T13:20:00.000Z",
    rawLocator: "faq.ew_data_source",
    excerpt:
      "Election Watch data is sourced from candidates' affidavits obtained from the Election Commission of India website with nomination papers.",
    extractedValue: "MyNeta / Election Watch uses candidate affidavits obtained from ECI",
    parserVersion: "html-v1.0.0",
    checksum: "sha256:adr-faq-source",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-eci-affidavit-root",
    snapshotId: "snapshot-eci-affidavit-portal-2026",
    sourceKind: "official_affidavit",
    sourceLabel: "ECI affidavit portal",
    sourceUrl: "https://affidavit.eci.gov.in/",
    fetchedAt: "2026-04-20T13:18:00.000Z",
    rawLocator: "portal.root",
    excerpt: "Public candidate affidavit portal maintained by ECI.",
    extractedValue: "Primary affidavit source family",
    parserVersion: "html-v1.0.0",
    checksum: "sha256:eci-affidavit-root",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-modi-profile",
    snapshotId: "snapshot-myneta-modi-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Narendra Modi affidavit mirror",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=8974",
    fetchedAt: "2026-04-20T13:24:00.000Z",
    rawLocator: "candidate.summary",
    excerpt:
      "Narendra Modi (Winner), Varanasi, BJP, age 73, self profession Public Life, Political Activity, spouse profession Not Known, education Post Graduate.",
    extractedValue: "Narendra Modi | Varanasi | BJP | age 73 | Post Graduate",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-modi-profile",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-modi-assets",
    snapshotId: "snapshot-myneta-modi-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Narendra Modi assets and PAN",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=8974",
    fetchedAt: "2026-04-20T13:24:00.000Z",
    rawLocator: "candidate.assets",
    excerpt:
      "Assets Rs 3,02,06,889; liabilities Nil; PAN given Y; income tax return history readable in affidavit.",
    extractedValue: "Assets Rs 3,02,06,889 | liabilities Nil | PAN Y",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-modi-assets",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-rahul-rae-profile",
    snapshotId: "snapshot-myneta-rahul-rae-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Rahul Gandhi Rae Bareli affidavit mirror",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=7651",
    fetchedAt: "2026-04-20T13:26:00.000Z",
    rawLocator: "candidate.summary",
    excerpt:
      "Rahul Gandhi (Winner), Rae Bareli, INC, age 53, self profession Member of Parliament, spouse profession N.A, education Post Graduate.",
    extractedValue: "Rahul Gandhi | Rae Bareli | INC | age 53 | Post Graduate",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-rahul-rae-profile",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-rahul-rae-assets",
    snapshotId: "snapshot-myneta-rahul-rae-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Rahul Gandhi Rae Bareli assets and PAN",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=7651",
    fetchedAt: "2026-04-20T13:26:00.000Z",
    rawLocator: "candidate.assets",
    excerpt:
      "Declared assets Rs 20,39,61,862, liabilities Rs 54,54,314, criminal cases 18, PAN given Y.",
    extractedValue: "Assets Rs 20,39,61,862 | liabilities Rs 54,54,314 | cases 18 | PAN Y",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-rahul-rae-assets",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-rahul-wayanad-profile",
    snapshotId: "snapshot-myneta-rahul-wayanad-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Rahul Gandhi Wayanad affidavit mirror",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=2195",
    fetchedAt: "2026-04-20T13:29:00.000Z",
    rawLocator: "candidate.summary",
    excerpt:
      "Rahul Gandhi (Winner), Wayanad, INC, age 53, self profession Member of Parliament, spouse profession Not Applicable, education Post Graduate.",
    extractedValue: "Rahul Gandhi | Wayanad | INC | age 53 | Post Graduate",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-rahul-wayanad-profile",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-rahul-wayanad-assets",
    snapshotId: "snapshot-myneta-rahul-wayanad-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Rahul Gandhi Wayanad assets and PAN",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=2195",
    fetchedAt: "2026-04-20T13:29:00.000Z",
    rawLocator: "candidate.assets",
    excerpt:
      "Declared assets Rs 20,39,61,862, liabilities Rs 49,79,184, criminal cases 18, education M.Phil. from Trinity College, Cambridge.",
    extractedValue:
      "Assets Rs 20,39,61,862 | liabilities Rs 49,79,184 | cases 18 | M.Phil. (Cambridge)",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-rahul-wayanad-assets",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-rahul-cases",
    snapshotId: "snapshot-myneta-rahul-rae-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Rahul Gandhi criminal summary",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=7651",
    fetchedAt: "2026-04-20T13:26:00.000Z",
    rawLocator: "candidate.cases",
    excerpt:
      "Criminal case summary lists 18 cases with sections including 406, 420, 499, 500, 120B, 403, 228A and 465.",
    extractedValue: "18 cases | sections 406, 420, 499, 500, 120B, 403, 228A, 465",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-rahul-cases",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-owaisi-profile",
    snapshotId: "snapshot-myneta-owaisi-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Asaduddin Owaisi affidavit mirror",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=5228",
    fetchedAt: "2026-04-20T13:31:00.000Z",
    rawLocator: "candidate.summary",
    excerpt:
      "Asaduddin Owaisi (Winner), Hyderabad, AIMIM, age 54, self profession Politician, spouse profession Homemaker, education Graduate Professional.",
    extractedValue: "Asaduddin Owaisi | Hyderabad | AIMIM | age 54 | Graduate Professional",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-owaisi-profile",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-owaisi-assets",
    snapshotId: "snapshot-myneta-owaisi-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Asaduddin Owaisi assets and PAN",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=5228",
    fetchedAt: "2026-04-20T13:31:00.000Z",
    rawLocator: "candidate.assets",
    excerpt:
      "Assets Rs 23,87,66,044; liabilities Rs 7,05,00,000; PAN given Y; Bar-at-Law, Lincoln's Inn London in 1994.",
    extractedValue:
      "Assets Rs 23,87,66,044 | liabilities Rs 7,05,00,000 | PAN Y | Graduate Professional",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-owaisi-assets",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-owaisi-cases",
    snapshotId: "snapshot-myneta-owaisi-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Asaduddin Owaisi criminal summary",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=5228",
    fetchedAt: "2026-04-20T13:31:00.000Z",
    rawLocator: "candidate.cases",
    excerpt:
      "Criminal case summary lists 5 cases with sections 506, 153A, 295A, 505, 188 and related public order entries.",
    extractedValue: "5 cases | sections 506, 153A, 295A, 505, 188",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-owaisi-cases",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-amit-profile",
    snapshotId: "snapshot-myneta-amit-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Amit Shah affidavit mirror",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=4427",
    fetchedAt: "2026-04-20T13:33:00.000Z",
    rawLocator: "candidate.summary",
    excerpt:
      "Amit Shah, Gandhinagar, BJP, age 59, self profession Social Work & Agriculture, spouse profession Housewife.",
    extractedValue: "Amit Shah | Gandhinagar | BJP | age 59",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-amit-profile",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-amit-assets",
    snapshotId: "snapshot-myneta-amit-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Amit Shah assets and education",
    sourceUrl: "https://myneta.info/LokSabha2024/index.php?action=show_candidates&constituency_id=117",
    fetchedAt: "2026-04-20T13:33:00.000Z",
    rawLocator: "candidate.summary_table",
    excerpt:
      "Tracked winner table lists Amit Shah as age 59, education 12th Pass, total assets Rs 65,67,12,498, liabilities Rs 42,09,587, PAN Y.",
    extractedValue:
      "Assets Rs 65,67,12,498 | liabilities Rs 42,09,587 | education 12th Pass | PAN Y",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-amit-assets",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-amit-cases",
    snapshotId: "snapshot-myneta-amit-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Amit Shah criminal summary",
    sourceUrl: "https://myneta.info/LokSabha2024/comparisonchart.php?constituency_id=117",
    fetchedAt: "2026-04-20T13:33:00.000Z",
    rawLocator: "candidate.comparison_chart",
    excerpt:
      "Comparison chart lists 3 declared criminal cases and sections including 153A, 436, 506, 188, 427, 499 and 500.",
    extractedValue: "3 cases | sections 153A, 436, 506, 188, 427, 499, 500",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-amit-cases",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-smriti-profile",
    snapshotId: "snapshot-myneta-smriti-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Smriti Irani affidavit mirror",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=7171",
    fetchedAt: "2026-04-20T13:35:00.000Z",
    rawLocator: "candidate.summary",
    excerpt:
      "Smriti Irani, Amethi, BJP, age 48, self profession Public Servant, spouse profession Business, no criminal cases, education 12th Pass.",
    extractedValue: "Smriti Irani | Amethi | BJP | age 48 | 12th Pass | 0 cases",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-smriti-profile",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-smriti-assets",
    snapshotId: "snapshot-myneta-smriti-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Smriti Irani assets and PAN",
    sourceUrl: "https://myneta.info/LokSabha2024/candidate.php?candidate_id=7171",
    fetchedAt: "2026-04-20T13:35:00.000Z",
    rawLocator: "candidate.assets",
    excerpt:
      "Assets Rs 17,57,02,086; liabilities Rs 16,55,830; PAN given Y; no criminal cases declared.",
    extractedValue: "Assets Rs 17,57,02,086 | liabilities Rs 16,55,830 | PAN Y",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-smriti-assets",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-sonia-profile",
    snapshotId: "snapshot-myneta-sonia-rs-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Sonia Gandhi Rajya Sabha declaration mirror",
    sourceUrl: "https://myneta.info/interestbyrajyasabhamember/candidate.php?candidate_id=1032",
    fetchedAt: "2026-04-20T13:37:00.000Z",
    rawLocator: "candidate.summary",
    excerpt:
      "Sonia Gandhi (Winner), Rajasthan, INC, age 77, self profession Member of Parliament, spouse profession NA, education Others.",
    extractedValue: "Sonia Gandhi | Rajasthan | INC | age 77 | Others",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-sonia-profile",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-sonia-assets",
    snapshotId: "snapshot-myneta-sonia-rs-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Sonia Gandhi assets and PAN",
    sourceUrl: "https://myneta.info/interestbyrajyasabhamember/candidate.php?candidate_id=1032",
    fetchedAt: "2026-04-20T13:37:00.000Z",
    rawLocator: "candidate.assets",
    excerpt:
      "Assets Rs 12,53,76,822; liabilities Nil; one declared criminal case; PAN given Y; education details list language certificates completed in 1964-65.",
    extractedValue: "Assets Rs 12,53,76,822 | liabilities Nil | 1 case | PAN Y",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-sonia-assets",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-sonia-cases",
    snapshotId: "snapshot-myneta-sonia-rs-2024",
    sourceKind: "myneta_mirror",
    sourceLabel: "Sonia Gandhi criminal summary",
    sourceUrl: "https://myneta.info/interestbyrajyasabhamember/comparisonchart.php?constituency_id=1072",
    fetchedAt: "2026-04-20T13:37:00.000Z",
    rawLocator: "candidate.comparison_chart",
    excerpt:
      "Comparison chart lists 1 declared criminal case with sections 420, 120B, 403 and 406.",
    extractedValue: "1 case | sections 420, 120B, 403, 406",
    parserVersion: "myneta-v2.0.0",
    checksum: "sha256:evidence-sonia-cases",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-sansad-ls-members",
    snapshotId: "snapshot-sansad-ls-members-2026",
    sourceKind: "parliament_directory",
    sourceLabel: "Digital Sansad Lok Sabha members",
    sourceUrl: "https://sansad.in/ls/members",
    fetchedAt: "2026-05-02T16:00:00.000Z",
    rawLocator: "members.current",
    excerpt:
      "Digital Sansad current member directory is used as the primary current-office source for Lok Sabha MPs and party rosters in the seeded archive.",
    extractedValue: "Current office verification for active Lok Sabha MPs",
    parserVersion: "sansad-v1.1.0",
    checksum: "sha256:evidence-sansad-ls-members",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-sansad-ls-roster",
    snapshotId: "snapshot-sansad-ls-members-2026",
    sourceKind: "parliament_directory",
    sourceLabel: "Digital Sansad Lok Sabha roster API",
    sourceUrl:
      "https://sansad.in/api_ls/member?loksabha=18&sitting=1&locale=en&page=1&size=1000",
    fetchedAt: "2026-05-02T16:00:00.000Z",
    rawLocator: "membersDtoList",
    excerpt:
      "The current Lok Sabha API publishes sitting member name, party, constituency, state, age, qualification, profession, and term fields.",
    extractedValue: `${lokSabhaRosterMembers.length} sitting Lok Sabha member rows imported for party roster seeding`,
    parserVersion: "sansad-v1.1.0",
    checksum: "sha256:evidence-sansad-ls-roster",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-sansad-rs-roster",
    snapshotId: "snapshot-sansad-rs-members-2026",
    sourceKind: "parliament_directory",
    sourceLabel: "Digital Sansad Rajya Sabha roster API",
    sourceUrl:
      "https://sansad.in/api_rs/member/sitting-members?state=&party=&page=1&size=500&search=&locale=en&mpFlag=1&expMonth=&expYear=",
    fetchedAt: "2026-05-02T16:02:00.000Z",
    rawLocator: "records",
    excerpt:
      "The current Rajya Sabha API publishes sitting member name, party, state or nomination category, age, term, term count, and minister flag fields.",
    extractedValue: `${rajyaSabhaRosterMembers.length} sitting Rajya Sabha member rows imported for party roster seeding`,
    parserVersion: "sansad-v1.1.0",
    checksum: "sha256:evidence-sansad-rs-roster",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-sansad-rs-sonia",
    snapshotId: "snapshot-sansad-rs-sonia-2026",
    sourceKind: "parliament_directory",
    sourceLabel: "Digital Sansad Sonia Gandhi bio-profile",
    sourceUrl: "https://sansad.in/rs/members/biography/2173",
    fetchedAt: "2026-04-20T13:42:00.000Z",
    rawLocator: "member.bio_profile",
    excerpt:
      "Rajya Sabha bio-profile confirms current Rajya Sabha membership and seat context for Sonia Gandhi.",
    extractedValue: "Current Rajya Sabha office verification",
    parserVersion: "sansad-v1.1.0",
    checksum: "sha256:evidence-sansad-rs-sonia",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-bjp-finance",
    snapshotId: "snapshot-eci-bjp-contribution-2022-23",
    sourceKind: "party_finance_filing",
    sourceLabel: "BJP contribution report FY 2022-23",
    sourceUrl:
      "https://www.eci.gov.in/eci-backend/public/pdf/report/2023/January/contribution/BJP%20CR%20for%20FY%202022-23.pdf",
    fetchedAt: "2026-04-20T13:45:00.000Z",
    rawLocator: "pdf.summary",
    excerpt:
      "Official BJP contribution report filed with ECI for FY 2022-23 and used for donor backfill in the seeded finance view.",
    extractedValue: "Official BJP finance filing available",
    parserVersion: "pdf-v1.0.0",
    checksum: "sha256:evidence-bjp-finance",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-inc-finance",
    snapshotId: "snapshot-eci-inc-contribution-2022-23",
    sourceKind: "party_finance_filing",
    sourceLabel: "INC contribution report FY 2022-23",
    sourceUrl:
      "https://www.eci.gov.in/eci-backend/public/pdf/report/2023/January/contribution/CR%20of%20INC%20for%20FY%202022-23.pdf",
    fetchedAt: "2026-04-20T13:46:00.000Z",
    rawLocator: "pdf.summary",
    excerpt:
      "Official INC contribution report filed with ECI for FY 2022-23 and used for donor backfill in the seeded finance view.",
    extractedValue: "Official INC finance filing available",
    parserVersion: "pdf-v1.0.0",
    checksum: "sha256:evidence-inc-finance",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-eci-bonds-note",
    snapshotId: "snapshot-eci-electoral-bonds-note-2024",
    sourceKind: "electoral_bond_dataset",
    sourceLabel: "ECI electoral bond disclosure note",
    sourceUrl: "https://elections24.eci.gov.in/eci-updates.html",
    fetchedAt: "2026-04-20T13:49:00.000Z",
    rawLocator: "updates.public_disclosure",
    excerpt:
      "ECI notes public disclosure of electoral bond data supplied by SBI in March 2024.",
    extractedValue: "ECI confirms public upload of SBI-supplied electoral bond data",
    parserVersion: "html-v1.0.0",
    checksum: "sha256:evidence-eci-bonds-note",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-adr-bonds",
    snapshotId: "snapshot-adr-electoral-bonds-2024",
    sourceKind: "electoral_bond_dataset",
    sourceLabel: "ADR party-wise bonds analysis",
    sourceUrl: "https://adrindia.org/sites/default/files/Party_wise_EBs_data_15-02-2024.pdf",
    fetchedAt: "2026-04-20T13:51:00.000Z",
    rawLocator: "pdf.party_wise_totals",
    excerpt:
      "ADR compiled view of party-wise electoral bonds redeemed between FY 2017-18 and FY 2022-23.",
    extractedValue: "Party-wise electoral bond totals",
    parserVersion: "pdf-v1.0.0",
    checksum: "sha256:evidence-adr-bonds",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-news-modi",
    snapshotId: "snapshot-ap-modi-2024",
    sourceKind: "news_article",
    sourceLabel: "AP result coverage",
    sourceUrl: "https://apnews.com/article/7893efecc83fa8225a611f174e6420ee",
    fetchedAt: "2026-04-20T13:54:00.000Z",
    publicationDate: "2024-06-04T00:00:00.000Z",
    rawLocator: "article.headline",
    excerpt: "Associated Press result coverage on Modi's third term and NDA return.",
    extractedValue: "AP result timeline for Narendra Modi",
    parserVersion: "news-v1.0.0",
    checksum: "sha256:evidence-news-modi",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-news-rahul",
    snapshotId: "snapshot-ie-rahul-2024",
    sourceKind: "news_article",
    sourceLabel: "Indian Express seat decision coverage",
    sourceUrl:
      "https://indianexpress.com/article/india/rahul-gandhi-wayanad-rae-bareli-priyanka-9400589/",
    fetchedAt: "2026-04-20T13:56:00.000Z",
    publicationDate: "2024-06-17T00:00:00.000Z",
    rawLocator: "article.headline",
    excerpt: "Indian Express report on Rahul Gandhi retaining Rae Bareli and vacating Wayanad.",
    extractedValue: "Seat timeline for Rahul Gandhi",
    parserVersion: "news-v1.0.0",
    checksum: "sha256:evidence-news-rahul",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-news-owaisi",
    snapshotId: "snapshot-ndtv-owaisi-2024",
    sourceKind: "news_article",
    sourceLabel: "NDTV Hyderabad result coverage",
    sourceUrl:
      "https://www.ndtv.com/india-news/lok-sabha-election-2024-results-live-asaduddin-owaisi-retains-hyderabad-with-a-margin-of-over-3-38-lakh-votes-5817731",
    fetchedAt: "2026-04-20T13:58:00.000Z",
    publicationDate: "2024-06-04T00:00:00.000Z",
    rawLocator: "article.headline",
    excerpt: "NDTV result coverage on Asaduddin Owaisi retaining Hyderabad.",
    extractedValue: "Result timeline for Asaduddin Owaisi",
    parserVersion: "news-v1.0.0",
    checksum: "sha256:evidence-news-owaisi",
    reviewStatus: "reviewed",
  },
  {
    id: "evidence-news-smriti",
    snapshotId: "snapshot-ht-smriti-2024",
    sourceKind: "news_article",
    sourceLabel: "Hindustan Times Amethi result coverage",
    sourceUrl:
      "https://www.hindustantimes.com/india-news/lok-sabha-election-results-2024-live-smriti-irani-uttar-pradesh-amethi-bjp-kishori-lal-congress-101717495904815.html",
    fetchedAt: "2026-04-20T14:00:00.000Z",
    publicationDate: "2024-06-04T00:00:00.000Z",
    rawLocator: "article.headline",
    excerpt:
      "Hindustan Times reported that Smriti Irani lost Amethi by a margin of 1,67,196 votes according to ECI-backed result coverage.",
    extractedValue: "Smriti Irani lost Amethi by 1,67,196 votes",
    parserVersion: "news-v1.0.0",
    checksum: "sha256:evidence-news-smriti",
    reviewStatus: "reviewed",
  },
];

const systemCounts = cite(
  "evidence-system-counts",
  "snapshot-system-audit-2026-04-20",
  "system counts",
  1,
);
const systemPolicy = cite(
  "evidence-system-refresh-policy",
  "snapshot-system-audit-2026-04-20",
  "refresh posture",
  1,
);
const systemSourcePriority = cite(
  "evidence-system-source-priority",
  "snapshot-system-audit-2026-04-20",
  "source precedence",
  1,
);
const systemInactive = cite(
  "evidence-system-inactive-policy",
  "snapshot-system-audit-2026-04-20",
  "inactive policy",
  1,
);
const systemElectionSlice = cite(
  "evidence-system-election-slice",
  "snapshot-system-audit-2026-04-20",
  "election slice",
  1,
);
const adrFaq = cite("evidence-adr-faq-source", "snapshot-adr-faq-2026", "ADR FAQ", 0.99);
const eciAffidavit = cite(
  "evidence-eci-affidavit-root",
  "snapshot-eci-affidavit-portal-2026",
  "ECI affidavit portal",
  1,
);
const sansadLs = cite(
  "evidence-sansad-ls-members",
  "snapshot-sansad-ls-members-2026",
  "Digital Sansad",
  1,
);
const sansadLsRoster = cite(
  "evidence-sansad-ls-roster",
  "snapshot-sansad-ls-members-2026",
  "Digital Sansad Lok Sabha roster",
  1,
);
const sansadRsRoster = cite(
  "evidence-sansad-rs-roster",
  "snapshot-sansad-rs-members-2026",
  "Digital Sansad Rajya Sabha roster",
  1,
);
const sansadRs = cite(
  "evidence-sansad-rs-sonia",
  "snapshot-sansad-rs-sonia-2026",
  "Digital Sansad",
  1,
);
const bjpFinanceEvidence = cite(
  "evidence-bjp-finance",
  "snapshot-eci-bjp-contribution-2022-23",
  "ECI contribution report",
  0.99,
);
const incFinanceEvidence = cite(
  "evidence-inc-finance",
  "snapshot-eci-inc-contribution-2022-23",
  "ECI contribution report",
  0.99,
);
const eciBondsEvidence = cite(
  "evidence-eci-bonds-note",
  "snapshot-eci-electoral-bonds-note-2024",
  "ECI bonds note",
  0.99,
);
const adrBondsEvidence = cite(
  "evidence-adr-bonds",
  "snapshot-adr-electoral-bonds-2024",
  "ADR bonds analysis",
  0.97,
);

const trackedSources: TrackedSourceRecord[] = [
  {
    id: "source-eci-affidavit",
    slug: "eci-affidavit-portal",
    name: fact("ECI candidate affidavit portal", [eciAffidavit]),
    sourceKind: "official_affidavit",
    sourceFamily: "eci",
    authority: fact("Election Commission of India", [eciAffidavit]),
    coverageScope: fact("Official candidate affidavits and nomination-linked disclosures", [eciAffidavit]),
    primaryRank: fact("1 (primary)", [systemSourcePriority]),
    refreshStrategy: fact("Manual source refresh", [systemPolicy]),
    parserKey: fact("eci-affidavit-root", [eciAffidavit]),
    activityStatus: fact("active", [eciAffidavit]),
    homepageUrl: fact("https://affidavit.eci.gov.in/", [eciAffidavit]),
    notes: fact("Primary source family for disclosures. Mirror imports should not outrank this source when a conflict exists.", [systemSourcePriority]),
    lastSynced: fact("20 Apr 2026 09:18 PM IST", [eciAffidavit]),
    publishesTo: fact("Affidavit-linked identity, assets, liabilities, criminal cases, education and PAN disclosures", [eciAffidavit]),
    linkedSnapshotIds: ["snapshot-eci-affidavit-portal-2026"],
  },
  {
    id: "source-myneta-lok-sabha",
    slug: "myneta-lok-sabha-2024",
    name: fact("MyNeta / ADR election-watch mirror", [adrFaq]),
    sourceKind: "myneta_mirror",
    sourceFamily: "myneta",
    authority: fact("Association for Democratic Reforms", [adrFaq]),
    coverageScope: fact("Candidate mirrors, comparison charts, winners, criminal/asset/education parsing", [adrFaq]),
    primaryRank: fact("2 (secondary mirror)", [systemSourcePriority]),
    refreshStrategy: fact("Manual source refresh", [systemPolicy]),
    parserKey: fact("myneta-candidate and summary parsers", [adrFaq]),
    activityStatus: fact("active", [adrFaq]),
    homepageUrl: fact("https://myneta.info/", [adrFaq]),
    notes: fact("ADR states that Election Watch data is sourced from candidate affidavits obtained from ECI. This source is kept for speed, backfill, and cross-checking.", [adrFaq, systemSourcePriority]),
    lastSynced: fact("20 Apr 2026 09:37 PM IST", [adrFaq]),
    publishesTo: fact("Candidate pages, summary tables, contest history backfill, and archive discovery", [adrFaq]),
    linkedSnapshotIds: [
      "snapshot-adr-faq-2026",
      "snapshot-myneta-modi-2024",
      "snapshot-myneta-rahul-rae-2024",
      "snapshot-myneta-rahul-wayanad-2024",
      "snapshot-myneta-owaisi-2024",
      "snapshot-myneta-amit-2024",
      "snapshot-myneta-smriti-2024",
      "snapshot-myneta-sonia-rs-2024",
    ],
    mirrorOf: "source-eci-affidavit",
  },
  {
    id: "source-sansad-ls",
    slug: "digital-sansad-lok-sabha",
    name: fact("Digital Sansad Lok Sabha members", [sansadLs]),
    sourceKind: "parliament_directory",
    sourceFamily: "sansad",
    authority: fact("Lok Sabha Secretariat", [sansadLs]),
    coverageScope: fact("Current office verification and party roster backfill for active Lok Sabha members", [sansadLsRoster]),
    primaryRank: fact("1 (primary office source)", [systemSourcePriority]),
    refreshStrategy: fact("Manual source refresh", [systemPolicy]),
    parserKey: fact("sansad-members", [sansadLs]),
    activityStatus: fact("active", [sansadLs]),
    homepageUrl: fact("https://sansad.in/ls/members", [sansadLs]),
    notes: fact("Used to confirm current-office publication after election data has landed.", [sansadLs]),
    lastSynced: fact("2 May 2026 09:30 PM IST", [sansadLsRoster]),
    publishesTo: fact("Current role, chamber, seat, party, state and directory profile backfill for active Lok Sabha profiles", [sansadLsRoster]),
    linkedSnapshotIds: ["snapshot-sansad-ls-members-2026"],
  },
  {
    id: "source-sansad-rs",
    slug: "digital-sansad-rajya-sabha",
    name: fact("Digital Sansad Rajya Sabha bio-profiles", [sansadRs]),
    sourceKind: "parliament_directory",
    sourceFamily: "sansad",
    authority: fact("Rajya Sabha Secretariat", [sansadRs]),
    coverageScope: fact("Current Rajya Sabha member verification and party roster backfill", [sansadRs, sansadRsRoster]),
    primaryRank: fact("1 (primary office source)", [systemSourcePriority]),
    refreshStrategy: fact("Manual source refresh", [systemPolicy]),
    parserKey: fact("sansad-member-bio and sansad-rs-members", [sansadRs, sansadRsRoster]),
    activityStatus: fact("active", [sansadRs]),
    homepageUrl: fact("https://sansad.in/rs/members", [sansadRs]),
    notes: fact("Used to keep Rajya Sabha office history anchored to a current official directory.", [sansadRs]),
    lastSynced: fact("2 May 2026 09:32 PM IST", [sansadRsRoster]),
    publishesTo: fact("Rajya Sabha chamber, office, party, state and member roster verification", [sansadRs, sansadRsRoster]),
    linkedSnapshotIds: ["snapshot-sansad-rs-members-2026", "snapshot-sansad-rs-sonia-2026"],
  },
  {
    id: "source-eci-party-finance",
    slug: "eci-party-finance-filings",
    name: fact("ECI party contribution reports", [bjpFinanceEvidence, incFinanceEvidence]),
    sourceKind: "party_finance_filing",
    sourceFamily: "eci_party_finance",
    authority: fact("Election Commission of India", [bjpFinanceEvidence, incFinanceEvidence]),
    coverageScope: fact("Party finance filings, donor disclosures above statutory thresholds", [bjpFinanceEvidence, incFinanceEvidence]),
    primaryRank: fact("1 (primary finance source)", [systemSourcePriority]),
    refreshStrategy: fact("Manual source refresh", [systemPolicy]),
    parserKey: fact("eci-contribution-report", [bjpFinanceEvidence, incFinanceEvidence]),
    activityStatus: fact("active", [bjpFinanceEvidence, incFinanceEvidence]),
    homepageUrl: fact("https://www.eci.gov.in/", [bjpFinanceEvidence]),
    notes: fact("Finance pages should prefer official ECI filings and only use secondary analyses for enrichment and easier comparison views.", [systemSourcePriority, bjpFinanceEvidence]),
    lastSynced: fact("20 Apr 2026 09:46 PM IST", [bjpFinanceEvidence, incFinanceEvidence]),
    publishesTo: fact("Party finance filings, donation tables and yearly comparison cards", [bjpFinanceEvidence, incFinanceEvidence]),
    linkedSnapshotIds: [
      "snapshot-eci-bjp-contribution-2022-23",
      "snapshot-eci-inc-contribution-2022-23",
    ],
  },
  {
    id: "source-adr-party-watch",
    slug: "adr-party-watch",
    name: fact("ADR party-watch backfill", [adrFaq, adrBondsEvidence]),
    sourceKind: "party_finance_filing",
    sourceFamily: "adr_party_watch",
    authority: fact("Association for Democratic Reforms", [adrFaq, adrBondsEvidence]),
    coverageScope: fact("Backfill and comparative analysis for party finance and electoral bonds", [adrBondsEvidence]),
    primaryRank: fact("2 (secondary analysis)", [systemSourcePriority]),
    refreshStrategy: fact("Manual source refresh", [systemPolicy]),
    parserKey: fact("adr-bonds-pdf", [adrBondsEvidence]),
    activityStatus: fact("active", [adrBondsEvidence]),
    homepageUrl: fact("https://adrindia.org/", [adrFaq]),
    notes: fact("Secondary dataset used for quick comparisons, historical backfill and richer party-watch summaries when official filings are awkward to aggregate.", [adrBondsEvidence, systemSourcePriority]),
    lastSynced: fact("20 Apr 2026 09:51 PM IST", [adrBondsEvidence]),
    publishesTo: fact("Party finance comparison cards and bond trend backfill", [adrBondsEvidence]),
    linkedSnapshotIds: ["snapshot-adr-electoral-bonds-2024", "snapshot-adr-faq-2026"],
  },
  {
    id: "source-eci-electoral-bonds",
    slug: "eci-electoral-bonds",
    name: fact("ECI electoral bond disclosure archive", [eciBondsEvidence]),
    sourceKind: "electoral_bond_dataset",
    sourceFamily: "eci_electoral_bonds",
    authority: fact("Election Commission of India", [eciBondsEvidence]),
    coverageScope: fact("Public disclosure notes and uploaded bond data", [eciBondsEvidence]),
    primaryRank: fact("1 (primary disclosure source)", [systemSourcePriority]),
    refreshStrategy: fact("Manual source refresh", [systemPolicy]),
    parserKey: fact("eci-bonds-note", [eciBondsEvidence]),
    activityStatus: fact("active", [eciBondsEvidence]),
    homepageUrl: fact("https://elections24.eci.gov.in/eci-updates.html", [eciBondsEvidence]),
    notes: fact("The tracker stores bond views with exact source links and confidence labels when party matching comes from compiled secondary analyses.", [eciBondsEvidence, adrBondsEvidence]),
    lastSynced: fact("20 Apr 2026 09:49 PM IST", [eciBondsEvidence]),
    publishesTo: fact("Bond source history, primary disclosures, and conflict-aware bond pages", [eciBondsEvidence]),
    linkedSnapshotIds: ["snapshot-eci-electoral-bonds-note-2024"],
  },
  {
    id: "source-curated-news",
    slug: "curated-news",
    name: fact("Curated neutral news references", [cite("evidence-news-modi", "snapshot-ap-modi-2024", "AP"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "Indian Express"), cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "NDTV")]),
    sourceKind: "news_article",
    sourceFamily: "news",
    authority: fact("Reviewed publishers", [cite("evidence-news-modi", "snapshot-ap-modi-2024", "AP"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "Indian Express"), cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "NDTV")]),
    coverageScope: fact("Result timelines and neutral context only", [systemPolicy]),
    primaryRank: fact("3 (supporting evidence only)", [systemSourcePriority]),
    refreshStrategy: fact("Manual source refresh", [systemPolicy]),
    parserKey: fact("news-metadata", [systemPolicy]),
    activityStatus: fact("active", [systemPolicy]),
    homepageUrl: fact("https://apnews.com/", [cite("evidence-news-modi", "snapshot-ap-modi-2024", "AP")]),
    notes: fact("News metadata can support ranking and timelines but never create unsupported accusation labels.", [systemPolicy]),
    lastSynced: fact("20 Apr 2026 10:00 PM IST", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "HT")]),
    publishesTo: fact("News timelines, search reasons and archive transition notes", [systemPolicy]),
    linkedSnapshotIds: [
      "snapshot-ap-modi-2024",
      "snapshot-ie-rahul-2024",
      "snapshot-ndtv-owaisi-2024",
      "snapshot-ht-smriti-2024",
    ],
  },
  {
    id: "source-court-status",
    slug: "court-status-review",
    name: fact("Court-status enrichment", [systemPolicy]),
    sourceKind: "court_portal",
    sourceFamily: "court",
    authority: fact("Interactive court portals and manual evidence review", [systemPolicy]),
    coverageScope: fact("Case-status enrichment only after capture, labeling and confidence scoring", [systemPolicy]),
    primaryRank: fact("review-heavy", [systemPolicy]),
    refreshStrategy: fact("Review-heavy refresh", [systemPolicy]),
    parserKey: fact("court-manual-review", [systemPolicy]),
    activityStatus: fact("active", [systemPolicy]),
    homepageUrl: fact("https://services.ecourts.gov.in/ecourtindia_v6/", [systemPolicy]),
    notes: fact("This source family is intentionally slower. Public values are marked inferred when they come from enrichment rather than the affidavit itself.", [systemPolicy]),
    lastSynced: fact("20 Apr 2026 10:05 PM IST", [systemPolicy]),
    publishesTo: fact("Case-status inference cards with inferred labels, confidence and last-checked timestamp", [systemPolicy]),
    linkedSnapshotIds: ["snapshot-system-audit-2026-04-20"],
  },
];

type RosterChamber = "Lok Sabha" | "Rajya Sabha";

type ParliamentRosterMember = {
  chamber: RosterChamber;
  mpsno: number;
  name: string;
  partyName: string;
  partyShortName: string;
  stateName: string;
  constituencyName: string;
  age: number | null;
  qualification: string;
  profession: string;
  secondaryProfession: string;
  termLabel: string;
  currentMinister: boolean;
};

const curatedLokSabhaMemberIds = new Map<number, string>([
  [4589, "politician-modi"],
  [4074, "politician-rahul"],
  [4091, "politician-owaisi"],
  [5021, "politician-amit"],
]);

const curatedRajyaSabhaMemberIds = new Map<number, string>([
  [2626, "politician-sonia"],
]);

const curatedPartyIdsByKey = new Map<string, string>([
  ["bjp", "party-bjp"],
  ["inc", "party-inc"],
  ["aimim", "party-aimim"],
]);

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function compactName(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function formatRajyaSabhaName(name: string) {
  const normalized = compactName(name);
  const [lastName, rest] = normalized.split(",").map((part) => compactName(part));

  if (!lastName || !rest) {
    return normalized;
  }

  return compactName(`${rest} ${lastName}`);
}

function cleanAge(age: number | null) {
  if (!age || age >= 120) {
    return "Not published in roster";
  }

  return String(age);
}

function partyKeyFor(partyShortName: string, partyName: string) {
  const shortKey = slugify(partyShortName);
  const nameKey = slugify(partyName);

  if (nameKey === "bharatiya-janata-party") {
    return "bjp";
  }
  if (nameKey === "indian-national-congress") {
    return "inc";
  }
  if (nameKey === "all-india-majlis-e-ittehadul-muslimeen") {
    return "aimim";
  }
  if (nameKey.includes("shiv-sena-uddhav") || shortKey === "shsubt" || shortKey === "ss-ubt") {
    return "ss-ubt";
  }
  if (nameKey.includes("nationalist-congress-party-sharadchandra") || shortKey === "ncpsp" || shortKey === "ncp-scp") {
    return "ncp-scp";
  }
  if (nameKey.includes("united-peoples-party") || shortKey === "upp-l" || shortKey === "uppl") {
    return "uppl";
  }
  if (nameKey === "independent" || nameKey === "independent-and-others" || shortKey === "ind") {
    return "independent";
  }
  if (nameKey.includes("yuvajana-sramika-rythu-congress-party")) {
    return "ysrcp";
  }

  return shortKey || nameKey;
}

function partyLabelFor(member: ParliamentRosterMember) {
  const key = partyKeyFor(member.partyShortName, member.partyName);

  if (key === "bjp") {
    return "Bharatiya Janata Party (BJP)";
  }
  if (key === "inc") {
    return "Indian National Congress (INC)";
  }
  if (key === "aimim") {
    return "All India Majlis-e-Ittehadul Muslimeen (AIMIM)";
  }

  return member.partyShortName
    ? `${member.partyName} (${member.partyShortName})`
    : member.partyName;
}

function partyIdFor(member: ParliamentRosterMember) {
  const key = partyKeyFor(member.partyShortName, member.partyName);
  return curatedPartyIdsByKey.get(key) ?? `party-${key}`;
}

function stateIdFor(stateName: string) {
  return `state-${slugify(stateName)}`;
}

function rosterEvidenceFor(member: ParliamentRosterMember) {
  return member.chamber === "Lok Sabha" ? sansadLsRoster : sansadRsRoster;
}

function rosterPoliticianId(member: ParliamentRosterMember) {
  const curatedId =
    member.chamber === "Lok Sabha"
      ? curatedLokSabhaMemberIds.get(member.mpsno)
      : curatedRajyaSabhaMemberIds.get(member.mpsno);

  return curatedId ?? `politician-${member.chamber === "Lok Sabha" ? "ls" : "rs"}-${member.mpsno}`;
}

function rosterPoliticianSlug(member: ParliamentRosterMember) {
  return `${slugify(member.name)}-${member.chamber === "Lok Sabha" ? "ls" : "rs"}-${member.mpsno}`;
}

function isCuratedRosterMember(member: ParliamentRosterMember) {
  return (
    (member.chamber === "Lok Sabha" && curatedLokSabhaMemberIds.has(member.mpsno)) ||
    (member.chamber === "Rajya Sabha" && curatedRajyaSabhaMemberIds.has(member.mpsno))
  );
}

function toLokSabhaRosterMember(member: LokSabhaRosterMember): ParliamentRosterMember {
  return {
    chamber: "Lok Sabha",
    mpsno: member.mpsno,
    name: member.name,
    partyName: member.partyName,
    partyShortName: member.partyShortName,
    stateName: member.stateName,
    constituencyName: member.constituencyName,
    age: member.age,
    qualification: member.qualification,
    profession: member.profession,
    secondaryProfession: member.secondaryProfession,
    termLabel: member.terms ? `Lok Sabha terms ${member.terms}` : "Current Lok Sabha term",
    currentMinister: false,
  };
}

function toRajyaSabhaRosterMember(member: RajyaSabhaRosterMember): ParliamentRosterMember {
  return {
    chamber: "Rajya Sabha",
    mpsno: member.mpsno,
    name: formatRajyaSabhaName(member.name),
    partyName: member.partyName,
    partyShortName: member.partyShortName,
    stateName: member.stateName,
    constituencyName: member.stateName,
    age: member.age,
    qualification: "",
    profession: member.currentMinister ? "Minister / Rajya Sabha member" : "Rajya Sabha member",
    secondaryProfession: "",
    termLabel: member.term
      ? `Rajya Sabha term ${member.term}`
      : member.termCount
        ? `${member.termCount} Rajya Sabha term(s)`
        : "Current Rajya Sabha term",
    currentMinister: member.currentMinister,
  };
}

const parliamentRosterMembers: ParliamentRosterMember[] = [
  ...lokSabhaRosterMembers.map(toLokSabhaRosterMember),
  ...rajyaSabhaRosterMembers.map(toRajyaSabhaRosterMember),
];

function groupRosterMembers<T>(
  members: ParliamentRosterMember[],
  keyForMember: (member: ParliamentRosterMember) => string,
  valueForMember: (member: ParliamentRosterMember) => T,
) {
  const grouped = new Map<string, T[]>();

  for (const member of members) {
    const key = keyForMember(member);
    grouped.set(key, [...(grouped.get(key) ?? []), valueForMember(member)]);
  }

  return grouped;
}

const rosterPoliticianIdsByPartyKey = groupRosterMembers(
  parliamentRosterMembers,
  (member) => partyKeyFor(member.partyShortName, member.partyName),
  rosterPoliticianId,
);
const rosterPoliticianIdsByStateId = groupRosterMembers(
  parliamentRosterMembers,
  (member) => stateIdFor(member.stateName),
  rosterPoliticianId,
);
const rosterPartyIdsByStateId = groupRosterMembers(
  parliamentRosterMembers,
  (member) => stateIdFor(member.stateName),
  partyIdFor,
);
const rosterMembersByPartyKey = groupRosterMembers(
  parliamentRosterMembers,
  (member) => partyKeyFor(member.partyShortName, member.partyName),
  (member) => member,
);
const rosterMembersByStateId = groupRosterMembers(
  parliamentRosterMembers,
  (member) => stateIdFor(member.stateName),
  (member) => member,
);

function unique(values: string[]) {
  return Array.from(new Set(values));
}

function firstNames(members: ParliamentRosterMember[], limit = 6) {
  const names = members.slice(0, limit).map((member) => member.name);
  const remaining = Math.max(0, members.length - limit);
  return remaining > 0 ? `${names.join(", ")} and ${remaining} more` : names.join(", ");
}

function createRosterPolitician(member: ParliamentRosterMember): PoliticianRecord {
  const evidence = rosterEvidenceFor(member);
  const id = rosterPoliticianId(member);
  const role = `${member.chamber} Member, ${member.constituencyName}`;
  const pendingDisclosure = fact("Not imported from this directory source; affidavit parser pass pending", [systemPolicy, evidence], {
    confidence: 0.4,
    reviewStatus: "pending",
  });

  return {
    id,
    slug: rosterPoliticianSlug(member),
    entityType: "politician",
    status: "active",
    firstSeenAt: fact("Seeded from Digital Sansad roster on 2 May 2026", [evidence]),
    lastSeenAt: fact("Confirmed in current Digital Sansad roster on 2 May 2026", [evidence]),
    name: fact(member.name, [evidence]),
    currentRole: fact(role, [evidence]),
    overview: fact(
      `${member.chamber} roster profile for ${member.name}, linked to ${partyLabelFor(member)} and ${member.constituencyName}. Affidavit disclosures are intentionally left pending until a candidate/declaration source is imported.`,
      [evidence, systemSourcePriority],
    ),
    chamber: fact(member.chamber, [evidence]),
    constituency: fact(member.constituencyName, [evidence]),
    partyId: partyIdFor(member),
    party: fact(partyLabelFor(member), [evidence]),
    stateId: stateIdFor(member.stateName),
    state: fact(member.stateName, [evidence]),
    declaredAssets: pendingDisclosure,
    declaredLiabilities: pendingDisclosure,
    declaredCases: pendingDisclosure,
    age: fact(cleanAge(member.age), [evidence]),
    education: fact(member.qualification || "Not published in roster", [evidence]),
    profession: fact(member.profession || "Not published in roster", [evidence]),
    spouseProfession: pendingDisclosure,
    panStatus: pendingDisclosure,
    lastRefreshed: fact("2 May 2026", [evidence]),
    sourceChecked: fact(`Digital Sansad ${member.chamber} roster API`, [evidence]),
    verificationConfidence: fact("High for roster identity; pending for affidavit disclosures", [evidence, systemSourcePriority]),
    reviewPending: fact("Affidavit assets, liabilities, PAN and case fields pending direct source import", [systemPolicy, evidence]),
    aliases: [alias(`alias-${id}-roster`, member.name.toUpperCase(), [evidence])],
    officeHistory: [
      officeRecord(`office-${id}-roster`, role, member.termLabel, "Current office seeded from Digital Sansad roster.", [evidence]),
    ],
    partyHistory: [
      officeRecord(`party-${id}-roster`, partyLabelFor(member), "Current published roster", "Party linkage is sourced from the current parliamentary roster.", [evidence]),
    ],
    familyMembers: [],
    assetBreakdown: {
      total: pendingDisclosure,
      liabilities: pendingDisclosure,
      notes: fact("Directory-only roster rows do not publish asset schedules.", [systemPolicy, evidence]),
    },
    criminalCases: [],
    caseStatusInferences: [],
    newsMentions: [],
    sourceHistory: [
      historyRecord(`source-${id}-roster`, `Digital Sansad ${member.chamber} roster`, [evidence], "Source-backed lightweight profile generated from the current parliamentary directory."),
    ],
    candidacies: [],
    affidavitDisclosures: [],
    declaredAssetsTotalInr: 0,
    declaredLiabilitiesTotalInr: 0,
    declaredCasesCount: 0,
  };
}

const elections: ElectionRecord[] = [
  {
    id: "election-lok-sabha-2024",
    slug: "lok-sabha-2024",
    entityType: "election",
    name: fact("Lok Sabha 2024", [systemElectionSlice, eciAffidavit]),
    summary: fact(
      "Seeded national election hub for current public figures. The first cut prioritizes affidavit-backed disclosures, winner status, and contest history over complete vote-table imports.",
      [systemElectionSlice, eciAffidavit],
    ),
    electionType: fact("General election", [eciAffidavit]),
    body: fact("Lok Sabha", [eciAffidavit, sansadLs]),
    year: fact("2024", [eciAffidavit]),
    phase: fact("Completed", [systemElectionSlice]),
    state: fact("National / multi-state", [systemElectionSlice]),
    officialUrl: fact("https://affidavit.eci.gov.in/", [eciAffidavit]),
    status: fact("active", [systemElectionSlice]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("ECI affidavit portal + MyNeta mirror + Sansad office verification", [systemSourcePriority, adrFaq, sansadLs]),
    verificationConfidence: fact("High for disclosed fields; medium for vote-count completeness", [systemElectionSlice]),
    candidateCount: fact("6 tracked candidacies in current seed", [systemElectionSlice]),
    winnerCount: fact("5 tracked winners + 1 tracked defeat", [systemElectionSlice]),
    recontestingCount: fact("4 marked as re-contesting", [systemElectionSlice]),
    trackedSourceIds: [
      "source-eci-affidavit",
      "source-myneta-lok-sabha",
      "source-sansad-ls",
    ],
    candidateIds: [
      "candidacy-modi-varanasi-2024",
      "candidacy-rahul-rae-bareli-2024",
      "candidacy-rahul-wayanad-2024",
      "candidacy-owaisi-hyderabad-2024",
      "candidacy-amit-gandhinagar-2024",
      "candidacy-smriti-amethi-2024",
    ],
  },
  {
    id: "election-rajya-sabha-2024-rajasthan",
    slug: "rajya-sabha-rajasthan-2024",
    entityType: "election",
    name: fact("Rajya Sabha Rajasthan 2024-2030", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    summary: fact(
      "Seeded Rajya Sabha declaration hub for Sonia Gandhi's Rajasthan term. The archive models it as a candidacy-like declaration page to keep history and disclosure links durable.",
      [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs],
    ),
    electionType: fact("Rajya Sabha election / declaration cycle", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
    body: fact("Rajya Sabha", [sansadRs]),
    year: fact("2024", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
    phase: fact("Completed", [systemElectionSlice]),
    stateId: "state-rajasthan",
    state: fact("Rajasthan", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
    officialUrl: fact("https://sansad.in/rs/members", [sansadRs]),
    status: fact("active", [systemElectionSlice]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("Digital Sansad + MyNeta Rajya Sabha declaration mirror", [sansadRs, adrFaq]),
    verificationConfidence: fact("High for disclosed fields", [sansadRs, cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "RS disclosure")]),
    candidateCount: fact("1 tracked declaration", [systemElectionSlice]),
    winnerCount: fact("1 tracked winner", [systemElectionSlice]),
    recontestingCount: fact("0 marked as re-contesting in current seed", [systemElectionSlice]),
    trackedSourceIds: ["source-sansad-rs", "source-myneta-lok-sabha"],
    candidateIds: ["candidacy-sonia-rajasthan-rs-2024"],
  },
];

const constituencies: ConstituencyRecord[] = [
  {
    id: "constituency-varanasi-2024",
    slug: "varanasi-2024",
    name: fact("Varanasi", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")]),
    summary: fact("Lok Sabha 2024 constituency slice anchored to Narendra Modi's affidavit and current office verification.", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile"), sansadLs]),
    electionId: "election-lok-sabha-2024",
    stateId: "state-uttar-pradesh",
    body: fact("Lok Sabha", [eciAffidavit]),
    status: fact("active", [systemElectionSlice]),
  },
  {
    id: "constituency-rae-bareli-2024",
    slug: "rae-bareli-2024",
    name: fact("Rae Bareli", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")]),
    summary: fact("Lok Sabha 2024 constituency slice anchored to Rahul Gandhi's Rae Bareli affidavit.", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")]),
    electionId: "election-lok-sabha-2024",
    stateId: "state-uttar-pradesh",
    body: fact("Lok Sabha", [eciAffidavit]),
    status: fact("active", [systemElectionSlice]),
  },
  {
    id: "constituency-wayanad-2024",
    slug: "wayanad-2024",
    name: fact("Wayanad", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "affidavit profile")]),
    summary: fact("Lok Sabha 2024 constituency slice anchored to Rahul Gandhi's Wayanad affidavit.", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "affidavit profile")]),
    electionId: "election-lok-sabha-2024",
    stateId: "state-kerala",
    body: fact("Lok Sabha", [eciAffidavit]),
    status: fact("active", [systemElectionSlice]),
  },
  {
    id: "constituency-hyderabad-2024",
    slug: "hyderabad-2024",
    name: fact("Hyderabad", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")]),
    summary: fact("Lok Sabha 2024 constituency slice anchored to Asaduddin Owaisi's Hyderabad affidavit.", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")]),
    electionId: "election-lok-sabha-2024",
    stateId: "state-telangana",
    body: fact("Lok Sabha", [eciAffidavit]),
    status: fact("active", [systemElectionSlice]),
  },
  {
    id: "constituency-gandhinagar-2024",
    slug: "gandhinagar-2024",
    name: fact("Gandhinagar", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")]),
    summary: fact("Lok Sabha 2024 constituency slice anchored to Amit Shah's Gandhinagar affidavit.", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")]),
    electionId: "election-lok-sabha-2024",
    stateId: "state-gujarat",
    body: fact("Lok Sabha", [eciAffidavit]),
    status: fact("active", [systemElectionSlice]),
  },
  {
    id: "constituency-amethi-2024",
    slug: "amethi-2024",
    name: fact("Amethi", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile"), cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    summary: fact("Lok Sabha 2024 constituency slice anchored to Smriti Irani's affidavit and archive transition coverage.", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile"), cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    electionId: "election-lok-sabha-2024",
    stateId: "state-uttar-pradesh",
    body: fact("Lok Sabha", [eciAffidavit]),
    status: fact("active", [systemElectionSlice]),
  },
  {
    id: "constituency-rajasthan-rs-2024",
    slug: "rajasthan-rs-2024",
    name: fact("Rajasthan", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    summary: fact("Rajya Sabha 2024 declaration slice anchored to Sonia Gandhi's Rajasthan entry.", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    electionId: "election-rajya-sabha-2024-rajasthan",
    stateId: "state-rajasthan",
    body: fact("Rajya Sabha", [sansadRs]),
    status: fact("active", [systemElectionSlice]),
  },
];

const candidacies: CandidacyRecord[] = [
  {
    id: "candidacy-modi-varanasi-2024",
    slug: "narendra-modi-varanasi-lok-sabha-2024",
    entityType: "candidacy",
    name: fact("Narendra Modi - Varanasi (Lok Sabha 2024)", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")]),
    summary: fact("Winner entry for Narendra Modi in Varanasi. Detailed result arithmetic can be expanded later from Form 20 imports.", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "winner flag"), systemElectionSlice]),
    politicianId: "politician-modi",
    electionId: "election-lok-sabha-2024",
    constituencyId: "constituency-varanasi-2024",
    partyId: "party-bjp",
    stateId: "state-uttar-pradesh",
    politician: fact("Narendra Modi", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")]),
    election: fact("Lok Sabha 2024", [systemElectionSlice]),
    constituency: fact("Varanasi", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "constituency")]),
    party: fact("Bharatiya Janata Party (BJP)", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "party")]),
    state: fact("Uttar Pradesh", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "state")]),
    result: fact("Winner", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "winner flag")]),
    rank: fact("1", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "winner flag")]),
    votes: fact("Detailed Form 20 vote count pending in current seed", [systemElectionSlice]),
    voteShare: fact("Pending richer result import", [systemElectionSlice]),
    margin: fact("Pending richer result import", [systemElectionSlice]),
    winner: fact("Yes", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "winner flag")]),
    reContesting: fact("Yes", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "other elections")]),
    declaredAssets: fact("Rs 3,02,06,889", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "asset summary")]),
    declaredLiabilities: fact("Nil", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "liability summary")]),
    declaredCases: fact("0 declared cases", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "crime-o-meter")]),
    age: fact("73", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "age")]),
    education: fact("Post Graduate", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "education")]),
    profession: fact("Public Life, Political Activity", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "profession")]),
    spouseProfession: fact("Not Known", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "PAN")]),
    affidavitUrl: fact("Open affidavit mirror", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    criminalDisclosures: [],
    sourceHistory: [
      historyRecord("cand-modi-source-1", "MyNeta affidavit mirror", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")], "Primary published disclosure source for the current seed."),
      historyRecord("cand-modi-source-2", "ECI affidavit portal", [eciAffidavit], "Primary source family retained for precedence and future direct imports.", [systemSourcePriority, eciAffidavit]),
    ],
  },
  {
    id: "candidacy-rahul-rae-bareli-2024",
    slug: "rahul-gandhi-rae-bareli-lok-sabha-2024",
    entityType: "candidacy",
    name: fact("Rahul Gandhi - Rae Bareli (Lok Sabha 2024)", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")]),
    summary: fact("Current-seat winner entry for Rahul Gandhi in Rae Bareli.", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "winner flag"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
    politicianId: "politician-rahul",
    electionId: "election-lok-sabha-2024",
    constituencyId: "constituency-rae-bareli-2024",
    partyId: "party-inc",
    stateId: "state-uttar-pradesh",
    politician: fact("Rahul Gandhi", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")]),
    election: fact("Lok Sabha 2024", [systemElectionSlice]),
    constituency: fact("Rae Bareli", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "constituency")]),
    party: fact("Indian National Congress (INC)", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "party")]),
    state: fact("Uttar Pradesh", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "state")]),
    result: fact("Winner", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "winner flag")]),
    rank: fact("1", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "winner flag")]),
    votes: fact("Detailed Form 20 vote count pending in current seed", [systemElectionSlice]),
    voteShare: fact("Pending richer result import", [systemElectionSlice]),
    margin: fact("Pending richer result import", [systemElectionSlice]),
    winner: fact("Yes", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "winner flag")]),
    reContesting: fact("No", [systemElectionSlice]),
    declaredAssets: fact("Rs 20,39,61,862", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "asset summary")]),
    declaredLiabilities: fact("Rs 54,54,314", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "liability summary")]),
    declaredCases: fact("18 declared cases", [cite("evidence-rahul-cases", "snapshot-myneta-rahul-rae-2024", "case summary")]),
    age: fact("53", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "age")]),
    education: fact("Post Graduate", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "education")]),
    profession: fact("Member of Parliament", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "profession")]),
    spouseProfession: fact("N.A.", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "PAN")]),
    affidavitUrl: fact("Open affidavit mirror", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    criminalDisclosures: [
      caseRecord(
        "cand-case-rahul-summary",
        "Affidavit criminal summary",
        "18 cases declared in affidavit",
        "406, 420, 499, 500, 120B, 403, 228A, 465",
        "Published as an affidavit-backed disclosure summary without free-text accusation expansion.",
        ["defamation", "breach of trust", "cheating", "identity disclosure"],
        [cite("evidence-rahul-cases", "snapshot-myneta-rahul-rae-2024", "case summary")],
      ),
    ],
    sourceHistory: [
      historyRecord("cand-rahul-rae-source-1", "Rae Bareli affidavit mirror", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")], "Current-seat affidavit used as the main public disclosure record."),
      historyRecord("cand-rahul-rae-source-2", "Seat decision coverage", [cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")], "Used only to explain the transition between Rae Bareli and Wayanad.", [systemPolicy, cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
    ],
  },
  {
    id: "candidacy-rahul-wayanad-2024",
    slug: "rahul-gandhi-wayanad-lok-sabha-2024",
    entityType: "candidacy",
    name: fact("Rahul Gandhi - Wayanad (Lok Sabha 2024)", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "affidavit profile")]),
    summary: fact("Winner entry for Rahul Gandhi in Wayanad, preserved even though the seat was later vacated.", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "winner flag"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
    politicianId: "politician-rahul",
    electionId: "election-lok-sabha-2024",
    constituencyId: "constituency-wayanad-2024",
    partyId: "party-inc",
    stateId: "state-kerala",
    politician: fact("Rahul Gandhi", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "affidavit profile")]),
    election: fact("Lok Sabha 2024", [systemElectionSlice]),
    constituency: fact("Wayanad", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "constituency")]),
    party: fact("Indian National Congress (INC)", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "party")]),
    state: fact("Kerala", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "state")]),
    result: fact("Winner (later vacated)", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "winner flag"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
    rank: fact("1", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "winner flag")]),
    votes: fact("Detailed Form 20 vote count pending in current seed", [systemElectionSlice]),
    voteShare: fact("Pending richer result import", [systemElectionSlice]),
    margin: fact("Pending richer result import", [systemElectionSlice]),
    winner: fact("Yes", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "winner flag")]),
    reContesting: fact("Yes", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "other elections")]),
    declaredAssets: fact("Rs 20,39,61,862", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "asset summary")]),
    declaredLiabilities: fact("Rs 49,79,184", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "liability summary")]),
    declaredCases: fact("18 declared cases", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "case summary")]),
    age: fact("53", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "age")]),
    education: fact("Post Graduate | M.Phil. (Development Studies), Trinity College, Cambridge, 1995", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "education")]),
    profession: fact("Member of Parliament", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "profession")]),
    spouseProfession: fact("Not Applicable", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "PAN")]),
    affidavitUrl: fact("Open affidavit mirror", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "affidavit profile")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    criminalDisclosures: [
      caseRecord(
        "cand-case-rahul-wayanad",
        "Affidavit criminal summary",
        "18 cases declared in affidavit",
        "406, 420, 499, 500, 120B, 403, 228A, 465",
        "Second affidavit preserved as a separate historical contest record.",
        ["defamation", "breach of trust", "cheating", "identity disclosure"],
        [cite("evidence-rahul-cases", "snapshot-myneta-rahul-rae-2024", "case summary"), cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "case summary")],
      ),
    ],
    sourceHistory: [
      historyRecord("cand-rahul-wayanad-source-1", "Wayanad affidavit mirror", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "affidavit profile")], "Stored as a durable contest record even after the seat was vacated."),
      historyRecord("cand-rahul-wayanad-source-2", "Seat decision coverage", [cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")], "Explains why the contest remains historical while the canonical profile points to Rae Bareli.", [systemPolicy, cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
    ],
  },
  {
    id: "candidacy-owaisi-hyderabad-2024",
    slug: "asaduddin-owaisi-hyderabad-lok-sabha-2024",
    entityType: "candidacy",
    name: fact("Asaduddin Owaisi - Hyderabad (Lok Sabha 2024)", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")]),
    summary: fact("Winner entry for Asaduddin Owaisi in Hyderabad with affidavit-backed criminal and asset disclosures.", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "winner flag"), cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "result coverage")]),
    politicianId: "politician-owaisi",
    electionId: "election-lok-sabha-2024",
    constituencyId: "constituency-hyderabad-2024",
    partyId: "party-aimim",
    stateId: "state-telangana",
    politician: fact("Asaduddin Owaisi", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")]),
    election: fact("Lok Sabha 2024", [systemElectionSlice]),
    constituency: fact("Hyderabad", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "constituency")]),
    party: fact("AIMIM", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "party")]),
    state: fact("Telangana", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "state")]),
    result: fact("Winner", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "winner flag")]),
    rank: fact("1", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "winner flag")]),
    votes: fact("Detailed Form 20 vote count pending in current seed", [systemElectionSlice]),
    voteShare: fact("Pending richer result import", [systemElectionSlice]),
    margin: fact("Over 3.38 lakh votes", [cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "result coverage")]),
    winner: fact("Yes", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "winner flag")]),
    reContesting: fact("Yes", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "other elections")]),
    declaredAssets: fact("Rs 23,87,66,044", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "asset summary")]),
    declaredLiabilities: fact("Rs 7,05,00,000", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "liability summary")]),
    declaredCases: fact("5 declared cases", [cite("evidence-owaisi-cases", "snapshot-myneta-owaisi-2024", "case summary")]),
    age: fact("54", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "age")]),
    education: fact("Graduate Professional | Bar-at-Law, Lincoln's Inn, London (1994)", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "education")]),
    profession: fact("Politician", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "profession")]),
    spouseProfession: fact("Homemaker", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "PAN")]),
    affidavitUrl: fact("Open affidavit mirror", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    criminalDisclosures: [
      caseRecord(
        "cand-case-owaisi-1",
        "Affidavit criminal summary",
        "5 cases declared",
        "506, 153A, 295A, 505, 188",
        "Published from the affidavit mirror only; tags are mapped from structured sections.",
        ["intimidation", "public order", "religious speech", "enmity"],
        [cite("evidence-owaisi-cases", "snapshot-myneta-owaisi-2024", "case summary")],
      ),
    ],
    sourceHistory: [
      historyRecord("cand-owaisi-source-1", "Hyderabad affidavit mirror", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")], "Primary published disclosure source for the seeded Hyderabad candidacy."),
      historyRecord("cand-owaisi-source-2", "Neutral result coverage", [cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "result coverage")], "Used only for public timeline and margin context.", [systemPolicy, cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "result coverage")]),
    ],
  },
  {
    id: "candidacy-amit-gandhinagar-2024",
    slug: "amit-shah-gandhinagar-lok-sabha-2024",
    entityType: "candidacy",
    name: fact("Amit Shah - Gandhinagar (Lok Sabha 2024)", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")]),
    summary: fact("Winner entry for Amit Shah in Gandhinagar, seeded with affidavit-backed disclosures and comparison-chart criminal sections.", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "winner chart"), cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "case summary")]),
    politicianId: "politician-amit",
    electionId: "election-lok-sabha-2024",
    constituencyId: "constituency-gandhinagar-2024",
    partyId: "party-bjp",
    stateId: "state-gujarat",
    politician: fact("Amit Shah", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")]),
    election: fact("Lok Sabha 2024", [systemElectionSlice]),
    constituency: fact("Gandhinagar", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "constituency")]),
    party: fact("Bharatiya Janata Party (BJP)", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "party")]),
    state: fact("Gujarat", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "state")]),
    result: fact("Winner", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "winner chart")]),
    rank: fact("1", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "winner chart")]),
    votes: fact("Detailed Form 20 vote count pending in current seed", [systemElectionSlice]),
    voteShare: fact("Pending richer result import", [systemElectionSlice]),
    margin: fact("Pending richer result import", [systemElectionSlice]),
    winner: fact("Yes", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "winner chart")]),
    reContesting: fact("Yes", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "comparison history")]),
    declaredAssets: fact("Rs 65,67,12,498", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "asset summary")]),
    declaredLiabilities: fact("Rs 42,09,587", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "liability summary")]),
    declaredCases: fact("3 declared cases", [cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "case summary")]),
    age: fact("59", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "age")]),
    education: fact("12th Pass", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "education")]),
    profession: fact("Social Work & Agriculture", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "profession")]),
    spouseProfession: fact("Housewife", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "PAN")]),
    affidavitUrl: fact("Open affidavit mirror", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    criminalDisclosures: [
      caseRecord(
        "cand-case-amit-1",
        "Affidavit criminal summary",
        "3 cases declared",
        "153A, 436, 506, 188, 427, 499, 500",
        "Comparison-chart sections are published as structured categories only.",
        ["enmity", "property", "intimidation", "defamation"],
        [cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "case summary")],
      ),
    ],
    sourceHistory: [
      historyRecord("cand-amit-source-1", "Gandhinagar affidavit mirror", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")], "Primary published disclosure source for the seeded Gandhinagar candidacy."),
      historyRecord("cand-amit-source-2", "Gandhinagar comparison chart", [cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "case summary")], "Used to stabilize education and criminal-section fields when the page parser is thin.", [systemPolicy, cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "case summary")]),
    ],
  },
  {
    id: "candidacy-smriti-amethi-2024",
    slug: "smriti-irani-amethi-lok-sabha-2024",
    entityType: "candidacy",
    name: fact("Smriti Irani - Amethi (Lok Sabha 2024)", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile"), cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    summary: fact("Tracked defeat preserved as an inactive archive entry rather than deleting the person from the system.", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage"), systemInactive]),
    politicianId: "politician-smriti",
    electionId: "election-lok-sabha-2024",
    constituencyId: "constituency-amethi-2024",
    partyId: "party-bjp",
    stateId: "state-uttar-pradesh",
    politician: fact("Smriti Irani", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile")]),
    election: fact("Lok Sabha 2024", [systemElectionSlice]),
    constituency: fact("Amethi", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "constituency")]),
    party: fact("Bharatiya Janata Party (BJP)", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "party")]),
    state: fact("Uttar Pradesh", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "state")]),
    result: fact("Defeated", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    rank: fact("Runner-up", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    votes: fact("Detailed vote count pending official result import", [systemElectionSlice]),
    voteShare: fact("Pending richer result import", [systemElectionSlice]),
    margin: fact("Lost by 1,67,196 votes", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    winner: fact("No", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    reContesting: fact("Yes", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "other elections")]),
    declaredAssets: fact("Rs 17,57,02,086", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "asset summary")]),
    declaredLiabilities: fact("Rs 16,55,830", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "liability summary")]),
    declaredCases: fact("0 declared cases", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "crime-o-meter")]),
    age: fact("48", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "age")]),
    education: fact("12th Pass", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "education")]),
    profession: fact("Public Servant", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "profession")]),
    spouseProfession: fact("Business", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "PAN")]),
    affidavitUrl: fact("Open affidavit mirror", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    criminalDisclosures: [],
    sourceHistory: [
      historyRecord("cand-smriti-source-1", "Amethi affidavit mirror", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile")], "Disclosure values stay published even after the person moves to inactive archive state."),
      historyRecord("cand-smriti-source-2", "Amethi result coverage", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")], "Used to explain inactive/archive transition and defeat margin.", [systemInactive, cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    ],
  },
  {
    id: "candidacy-sonia-rajasthan-rs-2024",
    slug: "sonia-gandhi-rajasthan-rajya-sabha-2024",
    entityType: "candidacy",
    name: fact("Sonia Gandhi - Rajasthan (Rajya Sabha 2024)", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    summary: fact("Current Rajya Sabha declaration entry preserved in the same candidacy graph as Lok Sabha contests.", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    politicianId: "politician-sonia",
    electionId: "election-rajya-sabha-2024-rajasthan",
    constituencyId: "constituency-rajasthan-rs-2024",
    partyId: "party-inc",
    stateId: "state-rajasthan",
    politician: fact("Sonia Gandhi", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
    election: fact("Rajya Sabha Rajasthan 2024-2030", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    constituency: fact("Rajasthan", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
    party: fact("Indian National Congress (INC)", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "party")]),
    state: fact("Rajasthan", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "state")]),
    result: fact("Winner", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "winner flag")]),
    rank: fact("Elected", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "winner flag")]),
    votes: fact("Not published in the current seeded declaration view", [systemElectionSlice]),
    voteShare: fact("Not applicable in current seeded declaration view", [systemElectionSlice]),
    margin: fact("Not published in the current seeded declaration view", [systemElectionSlice]),
    winner: fact("Yes", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "winner flag")]),
    reContesting: fact("No", [systemElectionSlice]),
    declaredAssets: fact("Rs 12,53,76,822", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "asset summary")]),
    declaredLiabilities: fact("Nil", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "liability summary")]),
    declaredCases: fact("1 declared case", [cite("evidence-sonia-cases", "snapshot-myneta-sonia-rs-2024", "case summary")]),
    age: fact("77", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "age")]),
    education: fact("Others | Foreign language courses completed in 1964-65", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "education")]),
    profession: fact("Member of Parliament", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "profession")]),
    spouseProfession: fact("NA", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "PAN")]),
    affidavitUrl: fact("Open declaration mirror", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    criminalDisclosures: [
      caseRecord(
        "cand-case-sonia-1",
        "Affidavit criminal summary",
        "1 case declared",
        "420, 120B, 403, 406",
        "Published as a structured declaration-only case record.",
        ["cheating", "breach of trust", "property"],
        [cite("evidence-sonia-cases", "snapshot-myneta-sonia-rs-2024", "case summary")],
      ),
    ],
    sourceHistory: [
      historyRecord("cand-sonia-source-1", "Rajya Sabha declaration mirror", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")], "Primary public disclosure source for the seeded Rajya Sabha entry."),
      historyRecord("cand-sonia-source-2", "Digital Sansad Rajya Sabha bio-profile", [sansadRs], "Used to verify current Rajya Sabha office status.", [sansadRs]),
    ],
  },
];

const curatedPoliticians: PoliticianRecord[] = [
  {
    id: "politician-modi",
    slug: "narendra-modi",
    entityType: "politician",
    status: "active",
    firstSeenAt: fact("Seeded into canonical archive on 20 Apr 2026", [systemCounts]),
    lastSeenAt: fact("Confirmed in active roster on 20 Apr 2026", [sansadLs, systemPolicy]),
    name: fact("Narendra Modi", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")]),
    currentRole: fact("Member of Parliament, Varanasi", [sansadLs, cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "winner flag")]),
    overview: fact("Canonical person page grounded in Lok Sabha 2024 disclosures, current-office verification, and a neutral result timeline.", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile"), sansadLs, cite("evidence-news-modi", "snapshot-ap-modi-2024", "news")]),
    chamber: fact("Lok Sabha", [sansadLs, cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")]),
    constituency: fact("Varanasi", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "constituency")]),
    partyId: "party-bjp",
    party: fact("Bharatiya Janata Party (BJP)", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "party")]),
    stateId: "state-uttar-pradesh",
    state: fact("Uttar Pradesh", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "state")]),
    declaredAssets: fact("Rs 3,02,06,889", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "assets")]),
    declaredLiabilities: fact("Nil", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "liabilities")]),
    declaredCases: fact("0 declared cases", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "cases")]),
    age: fact("73", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "age")]),
    education: fact("Post Graduate | MA, Gujarat University (1983); BA, Delhi University (1978)", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "education")]),
    profession: fact("Public Life, Political Activity", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "profession")]),
    spouseProfession: fact("Not Known", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "PAN")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("ECI affidavit portal family + MyNeta mirror + Digital Sansad + AP result coverage", [eciAffidavit, adrFaq, sansadLs, cite("evidence-news-modi", "snapshot-ap-modi-2024", "news")]),
    verificationConfidence: fact("99%", [systemPolicy]),
    reviewPending: fact("0 public items pending review", [systemPolicy]),
    aliases: [
      alias("alias-modi-1", "NARENDRA MODI", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "candidate name")]),
      alias("alias-modi-2", "PM Modi", [sansadLs]),
    ],
    officeHistory: [
      officeRecord("office-modi-1", "Member of Parliament, Varanasi", "2024 onward", "Current office verified against Digital Sansad and the 2024 affidavit record.", [sansadLs, cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "winner flag")]),
    ],
    partyHistory: [
      officeRecord("party-modi-1", "Bharatiya Janata Party (BJP)", "Published 2024 election cycle", "Earlier party history can be backfilled without replacing the canonical person record.", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "party"), systemInactive]),
    ],
    familyMembers: [
      familyRecord("family-modi-1", "Father", "Damodardas Modi", "Published from the affidavit mirror's parent field.", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "family")]),
    ],
    assetBreakdown: {
      total: fact("Rs 3,02,06,889", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "assets")]),
      liabilities: fact("Nil", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "liabilities")]),
      movable: fact("Rs 3,02,06,889", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "movable assets")]),
      immovable: fact("Nil declared", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "immovable assets")]),
      notes: fact("Current financial display is affidavit-backed and tied to the Lok Sabha 2024 declaration cycle.", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "assets"), eciAffidavit]),
    },
    criminalCases: [],
    caseStatusInferences: [],
    newsMentions: [
      newsRecord("news-modi-1", "AP result coverage on Modi's 2024 return", "Associated Press", "4 Jun 2024", "Neutral result timeline used only for context and not for unsupported allegations.", "https://apnews.com/article/7893efecc83fa8225a611f174e6420ee", [cite("evidence-news-modi", "snapshot-ap-modi-2024", "news")]),
    ],
    sourceHistory: [
      historyRecord("source-modi-1", "Varanasi affidavit mirror", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")], "Core identity, education and disclosure fields are tied here."),
      historyRecord("source-modi-2", "Digital Sansad Lok Sabha members", [sansadLs], "Current office is checked here before active status is published.", [sansadLs]),
      historyRecord("source-modi-3", "Associated Press result timeline", [cite("evidence-news-modi", "snapshot-ap-modi-2024", "news")], "Neutral article metadata only.", [systemPolicy, cite("evidence-news-modi", "snapshot-ap-modi-2024", "news")]),
    ],
    candidacies: ["candidacy-modi-varanasi-2024"],
    affidavitDisclosures: [
      {
        id: "affidavit-modi-2024",
        electionId: "election-lok-sabha-2024",
        candidacyId: "candidacy-modi-varanasi-2024",
        title: fact("Lok Sabha 2024 affidavit disclosure", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")]),
        election: fact("Lok Sabha 2024", [systemElectionSlice]),
        constituency: fact("Varanasi", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "constituency")]),
        result: fact("Winner", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "winner flag")]),
        declaredOn: fact("Archived in current seed on 20 Apr 2026", [systemCounts]),
        declaredAssets: fact("Rs 3,02,06,889", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "assets")]),
        declaredLiabilities: fact("Nil", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "liabilities")]),
        declaredCases: fact("0 declared cases", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "cases")]),
        education: fact("Post Graduate", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "education")]),
        profession: fact("Public Life, Political Activity", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "profession")]),
        spouseProfession: fact("Not Known", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "spouse profession")]),
        age: fact("73", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "age")]),
        panStatus: fact("PAN given", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "PAN")]),
        notes: fact("Direct mirror of the self-sworn disclosure used for the public canonical summary.", [eciAffidavit, adrFaq]),
        affidavitUrl: fact("Open affidavit mirror", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")]),
      },
    ],
    declaredAssetsTotalInr: 30206889,
    declaredLiabilitiesTotalInr: 0,
    declaredCasesCount: 0,
  },
  {
    id: "politician-rahul",
    slug: "rahul-gandhi",
    entityType: "politician",
    status: "active",
    firstSeenAt: fact("Seeded into canonical archive on 20 Apr 2026", [systemCounts]),
    lastSeenAt: fact("Confirmed in active roster on 20 Apr 2026", [systemPolicy]),
    name: fact("Rahul Gandhi", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")]),
    currentRole: fact("Member of Parliament, Rae Bareli", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "winner flag"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
    overview: fact("Canonical person page joins the current Rae Bareli seat with the preserved Wayanad contest, keeping both affidavits and their source history visible.", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile"), cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "affidavit profile"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
    chamber: fact("Lok Sabha", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")]),
    constituency: fact("Rae Bareli", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "constituency")]),
    partyId: "party-inc",
    party: fact("Indian National Congress (INC)", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "party")]),
    stateId: "state-uttar-pradesh",
    state: fact("Uttar Pradesh", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "state")]),
    declaredAssets: fact("Rs 20,39,61,862", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "assets")]),
    declaredLiabilities: fact("Rs 54,54,314", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "liabilities")]),
    declaredCases: fact("18 declared cases", [cite("evidence-rahul-cases", "snapshot-myneta-rahul-rae-2024", "cases")]),
    age: fact("53", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "age")]),
    education: fact("Post Graduate | M.Phil. (Development Studies), Trinity College, Cambridge (1995)", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "education")]),
    profession: fact("Member of Parliament", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "profession")]),
    spouseProfession: fact("Not Applicable", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "PAN")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("ECI affidavit portal family + two MyNeta mirrors + curated result timeline", [eciAffidavit, adrFaq, cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "news")]),
    verificationConfidence: fact("97%", [systemPolicy]),
    reviewPending: fact("1 inferred case-status card published with clear labeling", [systemPolicy]),
    aliases: [
      alias("alias-rahul-1", "RAHUL GANDHI", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "candidate name")]),
    ],
    officeHistory: [
      officeRecord("office-rahul-1", "Member of Parliament, Rae Bareli", "2024 onward", "Current canonical office after the 2024 two-seat contest.", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "winner flag"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
      officeRecord("office-rahul-2", "Member of Parliament, Wayanad", "2024 contest record retained", "This contest is preserved as historical election evidence even though the seat was later vacated.", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "winner flag"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
    ],
    partyHistory: [
      officeRecord("party-rahul-1", "Indian National Congress (INC)", "Current published cycle", "Party linkage is carried across both 2024 candidacies in the current seed.", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "party"), cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "party")]),
    ],
    familyMembers: [
      familyRecord("family-rahul-1", "Father", "Late Shri Rajiv Gandhi", "Published directly from the affidavit parent field.", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "family")]),
    ],
    assetBreakdown: {
      total: fact("Rs 20,39,61,862", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "assets")]),
      liabilities: fact("Rs 54,54,314", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "liabilities")]),
      movable: fact("Rs 9,24,59,264", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "movable assets")]),
      immovable: fact("Rs 11,15,02,598", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "immovable assets")]),
      notes: fact("Rae Bareli is used as the canonical 2024 disclosure surface; Wayanad remains visible in affidavit history.", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "assets"), cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "assets")]),
    },
    criminalCases: [
      caseRecord("case-rahul-1", "Affidavit criminal summary", "18 cases declared in affidavit", "406, 420, 499, 500, 120B, 403, 228A, 465", "Published from affidavit-backed structured sections only.", ["defamation", "breach of trust", "cheating", "identity disclosure"], [cite("evidence-rahul-cases", "snapshot-myneta-rahul-rae-2024", "case summary")]),
      caseRecord(
        "case-rahul-2",
        "Pending Delhi sealed-FIR disclosure",
        "Pending",
        "IPC 228A + POCSO / Juvenile Justice references",
        "Specific case card preserved because the affidavit summary names the case and sections explicitly.",
        ["identity disclosure", "sexual offence"],
        [cite("evidence-rahul-cases", "snapshot-myneta-rahul-rae-2024", "case summary")],
        {
          court: fact("Delhi court record referenced in affidavit", [cite("evidence-rahul-cases", "snapshot-myneta-rahul-rae-2024", "case summary")]),
        },
      ),
    ],
    caseStatusInferences: [
      {
        id: "case-status-rahul-1",
        title: fact("Delhi sealed-FIR follow-up", [systemPolicy]),
        status: fact("Inferred pending as of last manual check", [systemPolicy], {
          inferred: true,
          reviewStatus: "reviewed",
          confidence: 0.82,
        }),
        note: fact("This status is not from the affidavit itself. It is shown as inferred and should be rechecked against court evidence before relying on it as current.", [systemPolicy], {
          inferred: true,
          reviewStatus: "reviewed",
          confidence: 0.82,
        }),
        lastCheckedAt: fact("20 Apr 2026", [systemPolicy], {
          inferred: true,
          reviewStatus: "reviewed",
          confidence: 0.82,
        }),
      },
    ],
    newsMentions: [
      newsRecord("news-rahul-1", "Indian Express update on retaining Rae Bareli", "The Indian Express", "17 Jun 2024", "Neutral timeline record explaining the seat kept after the two-seat win.", "https://indianexpress.com/article/india/rahul-gandhi-wayanad-rae-bareli-priyanka-9400589/", [cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "news")]),
    ],
    sourceHistory: [
      historyRecord("source-rahul-1", "Rae Bareli affidavit mirror", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")], "Current canonical disclosure source."),
      historyRecord("source-rahul-2", "Wayanad affidavit mirror", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "affidavit profile")], "Preserved as historical contest evidence rather than deleted after the seat decision."),
      historyRecord("source-rahul-3", "Indian Express seat timeline", [cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "news")], "Used to explain contest history transitions only.", [systemPolicy, cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "news")]),
    ],
    candidacies: [
      "candidacy-rahul-rae-bareli-2024",
      "candidacy-rahul-wayanad-2024",
    ],
    affidavitDisclosures: [
      {
        id: "affidavit-rahul-rae-2024",
        electionId: "election-lok-sabha-2024",
        candidacyId: "candidacy-rahul-rae-bareli-2024",
        title: fact("Rae Bareli affidavit disclosure", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")]),
        election: fact("Lok Sabha 2024", [systemElectionSlice]),
        constituency: fact("Rae Bareli", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "constituency")]),
        result: fact("Winner", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "winner flag")]),
        declaredOn: fact("Archived in current seed on 20 Apr 2026", [systemCounts]),
        declaredAssets: fact("Rs 20,39,61,862", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "assets")]),
        declaredLiabilities: fact("Rs 54,54,314", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "liabilities")]),
        declaredCases: fact("18 declared cases", [cite("evidence-rahul-cases", "snapshot-myneta-rahul-rae-2024", "cases")]),
        education: fact("Post Graduate", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "education")]),
        profession: fact("Member of Parliament", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "profession")]),
        spouseProfession: fact("N.A.", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "spouse profession")]),
        age: fact("53", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "age")]),
        panStatus: fact("PAN given", [cite("evidence-rahul-rae-assets", "snapshot-myneta-rahul-rae-2024", "PAN")]),
        notes: fact("Current canonical disclosure because the seat was retained.", [cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
        affidavitUrl: fact("Open affidavit mirror", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "affidavit profile")]),
      },
      {
        id: "affidavit-rahul-wayanad-2024",
        electionId: "election-lok-sabha-2024",
        candidacyId: "candidacy-rahul-wayanad-2024",
        title: fact("Wayanad affidavit disclosure", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "affidavit profile")]),
        election: fact("Lok Sabha 2024", [systemElectionSlice]),
        constituency: fact("Wayanad", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "constituency")]),
        result: fact("Winner (later vacated)", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "winner flag"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
        declaredOn: fact("Archived in current seed on 20 Apr 2026", [systemCounts]),
        declaredAssets: fact("Rs 20,39,61,862", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "assets")]),
        declaredLiabilities: fact("Rs 49,79,184", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "liabilities")]),
        declaredCases: fact("18 declared cases", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "cases")]),
        education: fact("Post Graduate | M.Phil. (Development Studies), Trinity College, Cambridge (1995)", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "education")]),
        profession: fact("Member of Parliament", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "profession")]),
        spouseProfession: fact("Not Applicable", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "spouse profession")]),
        age: fact("53", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "age")]),
        panStatus: fact("PAN given", [cite("evidence-rahul-wayanad-assets", "snapshot-myneta-rahul-wayanad-2024", "PAN")]),
        notes: fact("Preserved as a parallel 2024 contest record after the seat was vacated.", [cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline"), systemInactive]),
        affidavitUrl: fact("Open affidavit mirror", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "affidavit profile")]),
      },
    ],
    declaredAssetsTotalInr: 203961862,
    declaredLiabilitiesTotalInr: 5454314,
    declaredCasesCount: 18,
  },
  {
    id: "politician-owaisi",
    slug: "asaduddin-owaisi",
    entityType: "politician",
    status: "active",
    firstSeenAt: fact("Seeded into canonical archive on 20 Apr 2026", [systemCounts]),
    lastSeenAt: fact("Confirmed in active roster on 20 Apr 2026", [systemPolicy]),
    name: fact("Asaduddin Owaisi", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")]),
    currentRole: fact("Member of Parliament, Hyderabad", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "winner flag")]),
    overview: fact("Canonical Hyderabad profile grounded in the 2024 affidavit mirror, with structured case tags kept separate from free-text news language.", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile"), cite("evidence-owaisi-cases", "snapshot-myneta-owaisi-2024", "case summary")]),
    chamber: fact("Lok Sabha", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")]),
    constituency: fact("Hyderabad", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "constituency")]),
    partyId: "party-aimim",
    party: fact("All India Majlis-e-Ittehadul Muslimeen (AIMIM)", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "party")]),
    stateId: "state-telangana",
    state: fact("Telangana", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "state")]),
    declaredAssets: fact("Rs 23,87,66,044", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "assets")]),
    declaredLiabilities: fact("Rs 7,05,00,000", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "liabilities")]),
    declaredCases: fact("5 declared cases", [cite("evidence-owaisi-cases", "snapshot-myneta-owaisi-2024", "cases")]),
    age: fact("54", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "age")]),
    education: fact("Graduate Professional | Bar-at-Law, Lincoln's Inn London (1994)", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "education")]),
    profession: fact("Politician", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "profession")]),
    spouseProfession: fact("Homemaker", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "PAN")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("ECI affidavit portal family + MyNeta mirror + neutral NDTV result timeline", [eciAffidavit, adrFaq, cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "news")]),
    verificationConfidence: fact("97%", [systemPolicy]),
    reviewPending: fact("0 public items pending review", [systemPolicy]),
    aliases: [
      alias("alias-owaisi-1", "ASADUDDIN OWAISI", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "candidate name")]),
    ],
    officeHistory: [
      officeRecord("office-owaisi-1", "Member of Parliament, Hyderabad", "2024 onward", "Current contest record is the canonical office entry in the seed.", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "winner flag")]),
    ],
    partyHistory: [
      officeRecord("party-owaisi-1", "AIMIM", "Current published cycle", "Future historical party entries can append without altering the canonical person ID.", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "party"), systemInactive]),
    ],
    familyMembers: [
      familyRecord("family-owaisi-1", "Father", "Late Sultan Salahuddin Owaisi", "Published from the affidavit parent field.", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "family")]),
    ],
    assetBreakdown: {
      total: fact("Rs 23,87,66,044", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "assets")]),
      liabilities: fact("Rs 7,05,00,000", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "liabilities")]),
      movable: fact("Rs 17,90,44,376", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "movable assets")]),
      immovable: fact("Rs 5,97,21,668", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "immovable assets")]),
      notes: fact("Asset split uses the same affidavit cycle and stays attached to one immutable snapshot.", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "assets")]),
    },
    criminalCases: [
      caseRecord("case-owaisi-1", "Affidavit criminal summary", "5 cases declared", "506, 153A, 295A, 505, 188", "Displayed from structured affidavit sections only.", ["intimidation", "public order", "religious speech", "enmity"], [cite("evidence-owaisi-cases", "snapshot-myneta-owaisi-2024", "case summary")]),
    ],
    caseStatusInferences: [],
    newsMentions: [
      newsRecord("news-owaisi-1", "NDTV result coverage on retaining Hyderabad", "NDTV", "4 Jun 2024", "Neutral result coverage used only for timeline context.", "https://www.ndtv.com/india-news/lok-sabha-election-2024-results-live-asaduddin-owaisi-retains-hyderabad-with-a-margin-of-over-3-38-lakh-votes-5817731", [cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "news")]),
    ],
    sourceHistory: [
      historyRecord("source-owaisi-1", "Hyderabad affidavit mirror", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")], "Core identity, criminal and asset records are anchored here."),
      historyRecord("source-owaisi-2", "Neutral result coverage", [cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "news")], "Timeline-only metadata.", [systemPolicy, cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "news")]),
    ],
    candidacies: ["candidacy-owaisi-hyderabad-2024"],
    affidavitDisclosures: [
      {
        id: "affidavit-owaisi-2024",
        electionId: "election-lok-sabha-2024",
        candidacyId: "candidacy-owaisi-hyderabad-2024",
        title: fact("Hyderabad affidavit disclosure", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")]),
        election: fact("Lok Sabha 2024", [systemElectionSlice]),
        constituency: fact("Hyderabad", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "constituency")]),
        result: fact("Winner", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "winner flag")]),
        declaredOn: fact("Archived in current seed on 20 Apr 2026", [systemCounts]),
        declaredAssets: fact("Rs 23,87,66,044", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "assets")]),
        declaredLiabilities: fact("Rs 7,05,00,000", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "liabilities")]),
        declaredCases: fact("5 declared cases", [cite("evidence-owaisi-cases", "snapshot-myneta-owaisi-2024", "cases")]),
        education: fact("Graduate Professional", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "education")]),
        profession: fact("Politician", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "profession")]),
        spouseProfession: fact("Homemaker", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "spouse profession")]),
        age: fact("54", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "age")]),
        panStatus: fact("PAN given", [cite("evidence-owaisi-assets", "snapshot-myneta-owaisi-2024", "PAN")]),
        notes: fact("Affidavit-backed criminal tags are preserved without article-driven label expansion.", [cite("evidence-owaisi-cases", "snapshot-myneta-owaisi-2024", "cases"), systemPolicy]),
        affidavitUrl: fact("Open affidavit mirror", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "affidavit profile")]),
      },
    ],
    declaredAssetsTotalInr: 238766044,
    declaredLiabilitiesTotalInr: 70500000,
    declaredCasesCount: 5,
  },
  {
    id: "politician-amit",
    slug: "amit-shah",
    entityType: "politician",
    status: "active",
    firstSeenAt: fact("Seeded into canonical archive on 20 Apr 2026", [systemCounts]),
    lastSeenAt: fact("Confirmed in active roster on 20 Apr 2026", [systemPolicy]),
    name: fact("Amit Shah", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")]),
    currentRole: fact("Member of Parliament, Gandhinagar", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "winner chart")]),
    overview: fact("Canonical Gandhinagar profile grounded in the 2024 affidavit mirror and comparison-chart sections for education and case metadata.", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile"), cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "case summary")]),
    chamber: fact("Lok Sabha", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")]),
    constituency: fact("Gandhinagar", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "constituency")]),
    partyId: "party-bjp",
    party: fact("Bharatiya Janata Party (BJP)", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "party")]),
    stateId: "state-gujarat",
    state: fact("Gujarat", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "state")]),
    declaredAssets: fact("Rs 65,67,12,498", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "assets")]),
    declaredLiabilities: fact("Rs 42,09,587", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "liabilities")]),
    declaredCases: fact("3 declared cases", [cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "cases")]),
    age: fact("59", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "age")]),
    education: fact("12th Pass", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "education")]),
    profession: fact("Social Work & Agriculture", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "profession")]),
    spouseProfession: fact("Housewife", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "PAN")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("ECI affidavit portal family + MyNeta mirror and comparison chart", [eciAffidavit, adrFaq, cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "comparison chart")]),
    verificationConfidence: fact("96%", [systemPolicy]),
    reviewPending: fact("0 public items pending review", [systemPolicy]),
    aliases: [alias("alias-amit-1", "AMIT SHAH", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "candidate name")])],
    officeHistory: [
      officeRecord("office-amit-1", "Member of Parliament, Gandhinagar", "2024 onward", "Current published office in the seeded slice.", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "winner chart")]),
    ],
    partyHistory: [
      officeRecord("party-amit-1", "Bharatiya Janata Party (BJP)", "Current published cycle", "Historical party rows can append later without changing canonical identity.", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "party"), systemInactive]),
    ],
    familyMembers: [],
    assetBreakdown: {
      total: fact("Rs 65,67,12,498", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "assets")]),
      liabilities: fact("Rs 42,09,587", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "liabilities")]),
      movable: fact("Detailed movable split pending dedicated parser pass", [systemPolicy]),
      immovable: fact("Detailed immovable split pending dedicated parser pass", [systemPolicy]),
      notes: fact("Current seed captures the headline totals and defers full asset schedules to the direct parser expansion.", [systemPolicy, cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "assets")]),
    },
    criminalCases: [
      caseRecord("case-amit-1", "Affidavit criminal summary", "3 cases declared", "153A, 436, 506, 188, 427, 499, 500", "Sections come from the constituency comparison chart and remain explicitly source-backed.", ["enmity", "property", "intimidation", "defamation"], [cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "case summary")]),
    ],
    caseStatusInferences: [],
    newsMentions: [],
    sourceHistory: [
      historyRecord("source-amit-1", "Gandhinagar affidavit mirror", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")], "Core identity and disclosure fields are anchored here."),
      historyRecord("source-amit-2", "Gandhinagar comparison chart", [cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "case summary")], "Education and case sections are strengthened by the comparison chart pass."),
    ],
    candidacies: ["candidacy-amit-gandhinagar-2024"],
    affidavitDisclosures: [
      {
        id: "affidavit-amit-2024",
        electionId: "election-lok-sabha-2024",
        candidacyId: "candidacy-amit-gandhinagar-2024",
        title: fact("Gandhinagar affidavit disclosure", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")]),
        election: fact("Lok Sabha 2024", [systemElectionSlice]),
        constituency: fact("Gandhinagar", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "constituency")]),
        result: fact("Winner", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "winner chart")]),
        declaredOn: fact("Archived in current seed on 20 Apr 2026", [systemCounts]),
        declaredAssets: fact("Rs 65,67,12,498", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "assets")]),
        declaredLiabilities: fact("Rs 42,09,587", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "liabilities")]),
        declaredCases: fact("3 declared cases", [cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "cases")]),
        education: fact("12th Pass", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "education")]),
        profession: fact("Social Work & Agriculture", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "profession")]),
        spouseProfession: fact("Housewife", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "spouse profession")]),
        age: fact("59", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "age")]),
        panStatus: fact("PAN given", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "PAN")]),
        notes: fact("Comparison-chart parsing is used as a secondary cross-check for structured criminal sections.", [cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "cases"), systemSourcePriority]),
        affidavitUrl: fact("Open affidavit mirror", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")]),
      },
    ],
    declaredAssetsTotalInr: 656712498,
    declaredLiabilitiesTotalInr: 4209587,
    declaredCasesCount: 3,
  },
  {
    id: "politician-smriti",
    slug: "smriti-irani",
    entityType: "politician",
    status: "inactive",
    inactiveReason: fact("Moved to archive after falling out of the current elected roster in the seeded 2024 slice.", [systemInactive, cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    inactiveAt: fact("4 Jun 2024 result cycle; archived in system on 20 Apr 2026", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage"), systemInactive]),
    firstSeenAt: fact("Seeded into canonical archive on 20 Apr 2026", [systemCounts]),
    lastSeenAt: fact("Most recent tracked candidacy checked on 20 Apr 2026", [systemPolicy]),
    name: fact("Smriti Irani", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile")]),
    currentRole: fact("Inactive archive profile", [systemInactive]),
    overview: fact("Archive profile preserved after the 2024 Amethi defeat. The person record remains durable even when active office status changes.", [systemInactive, cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    chamber: fact("Not currently published as active office", [systemInactive]),
    constituency: fact("Amethi (last tracked contest)", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "constituency"), cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    partyId: "party-bjp",
    party: fact("Bharatiya Janata Party (BJP)", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "party")]),
    stateId: "state-uttar-pradesh",
    state: fact("Uttar Pradesh", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "state")]),
    declaredAssets: fact("Rs 17,57,02,086", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "assets")]),
    declaredLiabilities: fact("Rs 16,55,830", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "liabilities")]),
    declaredCases: fact("0 declared cases", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "cases")]),
    age: fact("48", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "age")]),
    education: fact("12th Pass", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "education")]),
    profession: fact("Public Servant", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "profession")]),
    spouseProfession: fact("Business", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "PAN")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("MyNeta affidavit mirror + archive transition coverage", [adrFaq, cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
    verificationConfidence: fact("95%", [systemPolicy]),
    reviewPending: fact("0 public items pending review", [systemPolicy]),
    aliases: [alias("alias-smriti-1", "SMRITI IRANI", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "candidate name")])],
    officeHistory: [
      officeRecord("office-smriti-1", "Last tracked Lok Sabha contest: Amethi", "2024", "Inactive archive profiles keep their contest history visible.", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile"), systemInactive]),
    ],
    partyHistory: [
      officeRecord("party-smriti-1", "Bharatiya Janata Party (BJP)", "Current published contest cycle", "Status changes do not remove party-linked contest history.", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "party"), systemInactive]),
    ],
    familyMembers: [],
    assetBreakdown: {
      total: fact("Rs 17,57,02,086", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "assets")]),
      liabilities: fact("Rs 16,55,830", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "liabilities")]),
      notes: fact("Inactive archive status does not remove published affidavit-backed disclosures.", [systemInactive, cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "assets")]),
    },
    criminalCases: [],
    caseStatusInferences: [],
    newsMentions: [
      newsRecord("news-smriti-1", "Hindustan Times coverage of Smriti Irani's Amethi loss", "Hindustan Times", "4 Jun 2024", "Used to explain why the canonical person moved to inactive archive status without deletion.", "https://www.hindustantimes.com/india-news/lok-sabha-election-results-2024-live-smriti-irani-uttar-pradesh-amethi-bjp-kishori-lal-congress-101717495904815.html", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "news")]),
    ],
    sourceHistory: [
      historyRecord("source-smriti-1", "Amethi affidavit mirror", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile")], "Disclosure history remains intact after inactivity."),
      historyRecord("source-smriti-2", "Archive transition coverage", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "news")], "Explains inactive/archive posture and defeat margin.", [systemInactive, cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "news")]),
    ],
    candidacies: ["candidacy-smriti-amethi-2024"],
    affidavitDisclosures: [
      {
        id: "affidavit-smriti-2024",
        electionId: "election-lok-sabha-2024",
        candidacyId: "candidacy-smriti-amethi-2024",
        title: fact("Amethi affidavit disclosure", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile")]),
        election: fact("Lok Sabha 2024", [systemElectionSlice]),
        constituency: fact("Amethi", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "constituency")]),
        result: fact("Defeated", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "result coverage")]),
        declaredOn: fact("Archived in current seed on 20 Apr 2026", [systemCounts]),
        declaredAssets: fact("Rs 17,57,02,086", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "assets")]),
        declaredLiabilities: fact("Rs 16,55,830", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "liabilities")]),
        declaredCases: fact("0 declared cases", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "cases")]),
        education: fact("12th Pass", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "education")]),
        profession: fact("Public Servant", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "profession")]),
        spouseProfession: fact("Business", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "spouse profession")]),
        age: fact("48", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "age")]),
        panStatus: fact("PAN given", [cite("evidence-smriti-assets", "snapshot-myneta-smriti-2024", "PAN")]),
        notes: fact("Archived defeat is still a first-class contest record.", [systemInactive, cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "news")]),
        affidavitUrl: fact("Open affidavit mirror", [cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "affidavit profile")]),
      },
    ],
    declaredAssetsTotalInr: 175702086,
    declaredLiabilitiesTotalInr: 1655830,
    declaredCasesCount: 0,
  },
  {
    id: "politician-sonia",
    slug: "sonia-gandhi",
    entityType: "politician",
    status: "active",
    firstSeenAt: fact("Seeded into canonical archive on 20 Apr 2026", [systemCounts]),
    lastSeenAt: fact("Confirmed in active Rajya Sabha roster on 20 Apr 2026", [sansadRs, systemPolicy]),
    name: fact("Sonia Gandhi", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    currentRole: fact("Rajya Sabha Member, Rajasthan", [sansadRs, cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
    overview: fact("Canonical Rajya Sabha profile modeled through the same durable person-plus-candidacy graph as Lok Sabha entries.", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    chamber: fact("Rajya Sabha", [sansadRs]),
    constituency: fact("Rajasthan", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
    partyId: "party-inc",
    party: fact("Indian National Congress (INC)", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "party")]),
    stateId: "state-rajasthan",
    state: fact("Rajasthan", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "state")]),
    declaredAssets: fact("Rs 12,53,76,822", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "assets")]),
    declaredLiabilities: fact("Nil", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "liabilities")]),
    declaredCases: fact("1 declared case", [cite("evidence-sonia-cases", "snapshot-myneta-sonia-rs-2024", "cases")]),
    age: fact("77", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "age")]),
    education: fact("Others | Foreign language certificate courses completed in 1964-65", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "education")]),
    profession: fact("Member of Parliament", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "profession")]),
    spouseProfession: fact("NA", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "spouse profession")]),
    panStatus: fact("PAN given", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "PAN")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("Rajya Sabha declaration mirror + Digital Sansad bio-profile", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    verificationConfidence: fact("97%", [systemPolicy]),
    reviewPending: fact("0 public items pending review", [systemPolicy]),
    aliases: [alias("alias-sonia-1", "SONIA GANDHI", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "candidate name")])],
    officeHistory: [
      officeRecord("office-sonia-1", "Rajya Sabha Member, Rajasthan", "2024-2030", "Current Rajya Sabha office is published with both declaration and bio-profile provenance.", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    ],
    partyHistory: [
      officeRecord("party-sonia-1", "Indian National Congress (INC)", "Current published cycle", "Party linkage is grounded in the Rajya Sabha declaration mirror.", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "party")]),
    ],
    familyMembers: [
      familyRecord("family-sonia-1", "Spouse", "Late Shri Rajiv Gandhi", "Published from the declaration parent/spouse field.", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "family")]),
    ],
    assetBreakdown: {
      total: fact("Rs 12,53,76,822", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "assets")]),
      liabilities: fact("Nil", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "liabilities")]),
      notes: fact("Detailed asset schedules can be widened in a future Rajya Sabha-specific parser pass.", [systemPolicy, cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "assets")]),
    },
    criminalCases: [
      caseRecord("case-sonia-1", "Affidavit criminal summary", "1 case declared", "420, 120B, 403, 406", "Published from the declaration mirror and comparison chart only.", ["cheating", "breach of trust", "property"], [cite("evidence-sonia-cases", "snapshot-myneta-sonia-rs-2024", "case summary")]),
    ],
    caseStatusInferences: [],
    newsMentions: [],
    sourceHistory: [
      historyRecord("source-sonia-1", "Rajya Sabha declaration mirror", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")], "Core disclosure and case records are anchored here."),
      historyRecord("source-sonia-2", "Digital Sansad bio-profile", [sansadRs], "Current Rajya Sabha office verification.", [sansadRs]),
    ],
    candidacies: ["candidacy-sonia-rajasthan-rs-2024"],
    affidavitDisclosures: [
      {
        id: "affidavit-sonia-rs-2024",
        electionId: "election-rajya-sabha-2024-rajasthan",
        candidacyId: "candidacy-sonia-rajasthan-rs-2024",
        title: fact("Rajya Sabha declaration disclosure", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
        election: fact("Rajya Sabha Rajasthan 2024-2030", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
        constituency: fact("Rajasthan", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
        result: fact("Winner", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "winner flag")]),
        declaredOn: fact("Archived in current seed on 20 Apr 2026", [systemCounts]),
        declaredAssets: fact("Rs 12,53,76,822", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "assets")]),
        declaredLiabilities: fact("Nil", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "liabilities")]),
        declaredCases: fact("1 declared case", [cite("evidence-sonia-cases", "snapshot-myneta-sonia-rs-2024", "cases")]),
        education: fact("Others", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "education")]),
        profession: fact("Member of Parliament", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "profession")]),
        spouseProfession: fact("NA", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "spouse profession")]),
        age: fact("77", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "age")]),
        panStatus: fact("PAN given", [cite("evidence-sonia-assets", "snapshot-myneta-sonia-rs-2024", "PAN")]),
        notes: fact("Rajya Sabha declarations are modeled as first-class disclosure records so they can coexist with Lok Sabha-style candidacies.", [systemElectionSlice, cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
        affidavitUrl: fact("Open declaration mirror", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration")]),
      },
    ],
    declaredAssetsTotalInr: 125376822,
    declaredLiabilitiesTotalInr: 0,
    declaredCasesCount: 1,
  },
];

const generatedRosterPoliticians = parliamentRosterMembers
  .filter((member) => !isCuratedRosterMember(member))
  .map(createRosterPolitician);

const politicians: PoliticianRecord[] = [...curatedPoliticians, ...generatedRosterPoliticians];

const curatedParties: PartyRecord[] = [
  {
    id: "party-bjp",
    slug: "bjp",
    entityType: "party",
    status: "active",
    firstSeenAt: fact("Seeded into canonical archive on 20 Apr 2026", [systemCounts]),
    lastSeenAt: fact("Confirmed in current seeded contests on 20 Apr 2026", [systemPolicy]),
    name: fact("Bharatiya Janata Party (BJP)", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "party"), cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "party")]),
    summary: fact("Party page combines rich affidavit profiles, archived candidates, official finance filings, bond backfill, and current Digital Sansad parliamentary roster members.", [bjpFinanceEvidence, adrBondsEvidence, sansadLsRoster, sansadRsRoster]),
    coverage: fact(`${rosterPoliticianIdsByPartyKey.get("bjp")?.length ?? 0} current parliamentary members plus 1 inactive archive profile`, [systemCounts, sansadLsRoster, sansadRsRoster]),
    trackedLeaders: fact(`Narendra Modi, Amit Shah, Smriti Irani (archive), plus Digital Sansad roster backfill`, [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "party"), cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "party"), cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "party"), sansadLsRoster, sansadRsRoster]),
    lastRefreshed: fact("2 May 2026", [systemPolicy, sansadLsRoster, sansadRsRoster]),
    sourceChecked: fact("MyNeta mirrors + Digital Sansad rosters + ECI contribution report + ADR bond analysis", [adrFaq, sansadLsRoster, sansadRsRoster, bjpFinanceEvidence, adrBondsEvidence]),
    verificationConfidence: fact("97%", [systemPolicy]),
    politicians: [...unique(rosterPoliticianIdsByPartyKey.get("bjp") ?? []), "politician-smriti"],
    electionIds: ["election-lok-sabha-2024"],
    sourceHistory: [
      historyRecord("party-bjp-source-0", "Digital Sansad parliamentary rosters", [sansadLsRoster, sansadRsRoster], "Current party members are backfilled from Lok Sabha and Rajya Sabha roster APIs."),
      historyRecord("party-bjp-source-1", "Official BJP contribution report", [bjpFinanceEvidence], "Primary finance source for party-watch views."),
      historyRecord("party-bjp-source-2", "ADR bond analysis", [adrBondsEvidence], "Used as secondary bond backfill and comparison layer.", [systemSourcePriority, adrBondsEvidence]),
    ],
    newsMentions: [
      newsRecord("party-bjp-news-1", "AP coverage on Modi's alliance return", "Associated Press", "4 Jun 2024", "Attached as timeline context via the party's seeded leader coverage.", "https://apnews.com/article/7893efecc83fa8225a611f174e6420ee", [cite("evidence-news-modi", "snapshot-ap-modi-2024", "news")]),
    ],
    financeSummary: {
      declaredIncome: fact("Official FY 2022-23 contribution report loaded", [bjpFinanceEvidence]),
      declaredExpenditure: fact("Detailed expenditure schedules staged for a later filing parser pass", [systemPolicy]),
      electoralBondReceipts: fact("Approx. Rs 8,251.75 crore in ADR backfill view (FY 2017-18 to FY 2022-23)", [adrBondsEvidence]),
      largeDonors: fact("Official contribution report donor rows seeded for FY 2022-23", [bjpFinanceEvidence]),
    },
  },
  {
    id: "party-inc",
    slug: "inc",
    entityType: "party",
    status: "active",
    firstSeenAt: fact("Seeded into canonical archive on 20 Apr 2026", [systemCounts]),
    lastSeenAt: fact("Confirmed in current seeded contests on 20 Apr 2026", [systemPolicy]),
    name: fact("Indian National Congress (INC)", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "party"), cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "party")]),
    summary: fact("Party page combines current Lok Sabha and Rajya Sabha figures, official contribution reports, electoral-bond backfill, and current Digital Sansad parliamentary roster members.", [incFinanceEvidence, adrBondsEvidence, sansadLsRoster, sansadRsRoster]),
    coverage: fact(`${rosterPoliticianIdsByPartyKey.get("inc")?.length ?? 0} current parliamentary members in Digital Sansad roster`, [systemCounts, sansadLsRoster, sansadRsRoster]),
    trackedLeaders: fact("Rahul Gandhi, Sonia Gandhi, plus Digital Sansad roster backfill", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "party"), cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "party"), sansadLsRoster, sansadRsRoster]),
    lastRefreshed: fact("2 May 2026", [systemPolicy, sansadLsRoster, sansadRsRoster]),
    sourceChecked: fact("MyNeta mirrors + Digital Sansad rosters + ECI contribution report + ADR bond analysis", [adrFaq, sansadLsRoster, sansadRsRoster, incFinanceEvidence, adrBondsEvidence]),
    verificationConfidence: fact("97%", [systemPolicy]),
    politicians: unique(rosterPoliticianIdsByPartyKey.get("inc") ?? []),
    electionIds: ["election-lok-sabha-2024", "election-rajya-sabha-2024-rajasthan"],
    sourceHistory: [
      historyRecord("party-inc-source-0", "Digital Sansad parliamentary rosters", [sansadLsRoster, sansadRsRoster], "Current party members are backfilled from Lok Sabha and Rajya Sabha roster APIs."),
      historyRecord("party-inc-source-1", "Official INC contribution report", [incFinanceEvidence], "Primary finance source for party-watch views."),
      historyRecord("party-inc-source-2", "ADR bond analysis", [adrBondsEvidence], "Used as secondary bond backfill and comparison layer.", [systemSourcePriority, adrBondsEvidence]),
    ],
    newsMentions: [
      newsRecord("party-inc-news-1", "Indian Express update on Rae Bareli and Wayanad", "The Indian Express", "17 Jun 2024", "Attached as neutral seat timeline context for the party's current seeded leader coverage.", "https://indianexpress.com/article/india/rahul-gandhi-wayanad-rae-bareli-priyanka-9400589/", [cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "news")]),
    ],
    financeSummary: {
      declaredIncome: fact("Official FY 2022-23 contribution report loaded", [incFinanceEvidence]),
      declaredExpenditure: fact("Detailed expenditure schedules staged for a later filing parser pass", [systemPolicy]),
      electoralBondReceipts: fact("Approx. Rs 1,123.32 crore in ADR backfill view (FY 2017-18 to FY 2022-23)", [adrBondsEvidence]),
      largeDonors: fact("Official contribution report donor rows seeded for FY 2022-23", [incFinanceEvidence]),
    },
  },
  {
    id: "party-aimim",
    slug: "aimim",
    entityType: "party",
    status: "active",
    firstSeenAt: fact("Seeded into canonical archive on 20 Apr 2026", [systemCounts]),
    lastSeenAt: fact("Confirmed in current seeded contests on 20 Apr 2026", [systemPolicy]),
    name: fact("All India Majlis-e-Ittehadul Muslimeen (AIMIM)", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "party")]),
    summary: fact("Current party view is centered on the Hyderabad 2024 candidacy and now includes Digital Sansad roster verification.", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "party"), sansadLsRoster, systemCounts]),
    coverage: fact(`${rosterPoliticianIdsByPartyKey.get("aimim")?.length ?? 0} current parliamentary member in Digital Sansad roster`, [systemCounts, sansadLsRoster]),
    trackedLeaders: fact("Asaduddin Owaisi", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "party"), sansadLsRoster]),
    lastRefreshed: fact("2 May 2026", [systemPolicy, sansadLsRoster]),
    sourceChecked: fact("MyNeta mirror + Digital Sansad roster + curated result coverage", [adrFaq, sansadLsRoster, cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "news")]),
    verificationConfidence: fact("95%", [systemPolicy]),
    politicians: unique(rosterPoliticianIdsByPartyKey.get("aimim") ?? []),
    electionIds: ["election-lok-sabha-2024"],
    sourceHistory: [
      historyRecord("party-aimim-source-0", "Digital Sansad Lok Sabha roster", [sansadLsRoster], "Current parliamentary roster verification for the party member list."),
      historyRecord("party-aimim-source-1", "Hyderabad affidavit mirror", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "party")], "Current coverage is driven by the seeded Hyderabad candidacy."),
      historyRecord("party-aimim-source-2", "Finance completeness placeholder", [systemPolicy], "Keeps party-watch rows seeded while the official AIMIM filing and donor parser path is linked.", [systemPolicy, systemSourcePriority]),
    ],
    newsMentions: [
      newsRecord("party-aimim-news-1", "NDTV coverage on retaining Hyderabad", "NDTV", "4 Jun 2024", "Neutral party-linked timeline context via the seeded leader profile.", "https://www.ndtv.com/india-news/lok-sabha-election-2024-results-live-asaduddin-owaisi-retains-hyderabad-with-a-margin-of-over-3-38-lakh-votes-5817731", [cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "news")]),
    ],
    financeSummary: {
      declaredIncome: fact("Official party-finance filing not yet linked; placeholder row seeded", [systemPolicy, systemSourcePriority]),
      declaredExpenditure: fact("Official party-finance filing not yet linked; placeholder row seeded", [systemPolicy, systemSourcePriority]),
      electoralBondReceipts: fact("No compiled bond backfill linked; placeholder row seeded", [systemPolicy, systemSourcePriority]),
      largeDonors: fact("No donor table linked; placeholder row seeded", [systemPolicy, systemSourcePriority]),
    },
  },
];

function rosterSourcesFor(members: ParliamentRosterMember[]) {
  const hasLokSabha = members.some((member) => member.chamber === "Lok Sabha");
  const hasRajyaSabha = members.some((member) => member.chamber === "Rajya Sabha");
  return [
    ...(hasLokSabha ? [sansadLsRoster] : []),
    ...(hasRajyaSabha ? [sansadRsRoster] : []),
  ];
}

function createRosterPartyRecord(key: string, members: ParliamentRosterMember[]): PartyRecord {
  const sources = rosterSourcesFor(members);
  const firstMember = members[0];
  const hasLokSabha = members.some((member) => member.chamber === "Lok Sabha");

  return {
    id: `party-${key}`,
    slug: key,
    entityType: "party",
    status: "active",
    firstSeenAt: fact("Seeded from Digital Sansad roster on 2 May 2026", sources),
    lastSeenAt: fact("Confirmed in current Digital Sansad roster on 2 May 2026", sources),
    name: fact(firstMember ? partyLabelFor(firstMember) : key.toUpperCase(), sources),
    summary: fact(
      "Party roster page generated from current Digital Sansad parliamentary member directories. Finance fields remain placeholders until official party-finance filings are linked.",
      [...sources, systemSourcePriority],
    ),
    coverage: fact(`${members.length} current parliamentary member${members.length === 1 ? "" : "s"} in roster`, sources),
    trackedLeaders: fact(firstNames(members), sources),
    lastRefreshed: fact("2 May 2026", sources),
    sourceChecked: fact("Digital Sansad Lok Sabha/Rajya Sabha roster APIs", sources),
    verificationConfidence: fact("High for roster membership; finance pending source import", [...sources, systemSourcePriority]),
    politicians: unique(rosterPoliticianIdsByPartyKey.get(key) ?? []),
    electionIds: hasLokSabha ? ["election-lok-sabha-2024"] : [],
    sourceHistory: [
      historyRecord(`party-${key}-source-roster`, "Digital Sansad parliamentary roster", sources, "Current members are generated from roster APIs."),
    ],
    newsMentions: [],
    financeSummary: {
      declaredIncome: fact("Official party-finance filing not yet linked; placeholder row seeded", [systemPolicy, systemSourcePriority]),
      declaredExpenditure: fact("Official party-finance filing not yet linked; placeholder row seeded", [systemPolicy, systemSourcePriority]),
      electoralBondReceipts: fact("No compiled bond aggregate linked in current seed", [systemPolicy, systemSourcePriority]),
      largeDonors: fact("No donor table linked; placeholder row seeded", [systemPolicy, systemSourcePriority]),
    },
  };
}

const generatedParties = Array.from(rosterMembersByPartyKey.entries())
  .filter(([key]) => !curatedPartyIdsByKey.has(key))
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([key, members]) => createRosterPartyRecord(key, members));

const parties: PartyRecord[] = [...curatedParties, ...generatedParties];

const curatedStates: StateRecord[] = [
  {
    id: "state-uttar-pradesh",
    slug: "uttar-pradesh",
    entityType: "state",
    name: fact("Uttar Pradesh", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "state"), cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "state"), cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "state")]),
    summary: fact("Seeded Uttar Pradesh coverage spans Varanasi, Rae Bareli and archived Amethi.", [systemCounts, cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "state"), cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "state"), cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "state")]),
    coverage: fact("3 tracked people in current seed", [systemCounts]),
    trackedRepresentatives: fact("Narendra Modi, Rahul Gandhi, Smriti Irani (archive)", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "state"), cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "state"), cite("evidence-smriti-profile", "snapshot-myneta-smriti-2024", "state")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("Affidavit mirrors + archive transition coverage", [adrFaq, cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "news")]),
    verificationConfidence: fact("97%", [systemPolicy]),
    politicians: ["politician-modi", "politician-rahul", "politician-smriti"],
    parties: ["party-bjp", "party-inc"],
    electionIds: ["election-lok-sabha-2024"],
    sourceHistory: [
      historyRecord("state-up-source-1", "Varanasi affidavit mirror", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "state")], "Supports Modi's active office coverage."),
      historyRecord("state-up-source-2", "Rae Bareli affidavit mirror", [cite("evidence-rahul-rae-profile", "snapshot-myneta-rahul-rae-2024", "state")], "Supports Rahul Gandhi's active office coverage."),
      historyRecord("state-up-source-3", "Amethi archive transition", [cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "news")], "Supports inactive archive status for Smriti Irani.", [systemInactive, cite("evidence-news-smriti", "snapshot-ht-smriti-2024", "news")]),
    ],
  },
  {
    id: "state-telangana",
    slug: "telangana",
    entityType: "state",
    name: fact("Telangana", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "state")]),
    summary: fact("Seeded Telangana coverage currently centers on Hyderabad.", [systemCounts, cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "state")]),
    coverage: fact("1 tracked person in current seed", [systemCounts]),
    trackedRepresentatives: fact("Asaduddin Owaisi", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "state")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("Affidavit mirror + neutral result coverage", [adrFaq, cite("evidence-news-owaisi", "snapshot-ndtv-owaisi-2024", "news")]),
    verificationConfidence: fact("96%", [systemPolicy]),
    politicians: ["politician-owaisi"],
    parties: ["party-aimim"],
    electionIds: ["election-lok-sabha-2024"],
    sourceHistory: [
      historyRecord("state-telangana-source-1", "Hyderabad affidavit mirror", [cite("evidence-owaisi-profile", "snapshot-myneta-owaisi-2024", "state")], "Supports the current seeded Telangana view."),
    ],
  },
  {
    id: "state-gujarat",
    slug: "gujarat",
    entityType: "state",
    name: fact("Gujarat", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "state")]),
    summary: fact("Seeded Gujarat coverage currently centers on Gandhinagar.", [systemCounts, cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "state")]),
    coverage: fact("1 tracked person in current seed", [systemCounts]),
    trackedRepresentatives: fact("Amit Shah", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "state")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("Affidavit mirror + comparison chart", [adrFaq, cite("evidence-amit-cases", "snapshot-myneta-amit-2024", "comparison chart")]),
    verificationConfidence: fact("95%", [systemPolicy]),
    politicians: ["politician-amit"],
    parties: ["party-bjp"],
    electionIds: ["election-lok-sabha-2024"],
    sourceHistory: [
      historyRecord("state-gujarat-source-1", "Gandhinagar affidavit mirror", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "state")], "Supports the current seeded Gujarat view."),
    ],
  },
  {
    id: "state-rajasthan",
    slug: "rajasthan",
    entityType: "state",
    name: fact("Rajasthan", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "state"), sansadRs]),
    summary: fact("Seeded Rajasthan coverage currently centers on Sonia Gandhi's Rajya Sabha declaration.", [systemCounts, cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "state"), sansadRs]),
    coverage: fact("1 tracked person in current seed", [systemCounts]),
    trackedRepresentatives: fact("Sonia Gandhi", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "state"), sansadRs]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("Rajya Sabha declaration mirror + Digital Sansad bio-profile", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "RS declaration"), sansadRs]),
    verificationConfidence: fact("97%", [systemPolicy]),
    politicians: ["politician-sonia"],
    parties: ["party-inc"],
    electionIds: ["election-rajya-sabha-2024-rajasthan"],
    sourceHistory: [
      historyRecord("state-rajasthan-source-1", "Rajya Sabha declaration mirror", [cite("evidence-sonia-profile", "snapshot-myneta-sonia-rs-2024", "state")], "Supports Sonia Gandhi's Rajasthan seat context."),
      historyRecord("state-rajasthan-source-2", "Digital Sansad Rajya Sabha bio-profile", [sansadRs], "Verifies current Rajya Sabha office context."),
    ],
  },
  {
    id: "state-kerala",
    slug: "kerala",
    entityType: "state",
    name: fact("Kerala", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "state")]),
    summary: fact("Seeded Kerala coverage currently preserves Rahul Gandhi's Wayanad 2024 contest as historical election evidence.", [systemCounts, cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "state")]),
    coverage: fact("1 tracked historical candidacy in current seed", [systemCounts]),
    trackedRepresentatives: fact("Rahul Gandhi (historical Wayanad contest)", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "state"), cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "seat timeline")]),
    lastRefreshed: fact("20 Apr 2026", [systemPolicy]),
    sourceChecked: fact("Wayanad affidavit mirror + seat decision coverage", [adrFaq, cite("evidence-news-rahul", "snapshot-ie-rahul-2024", "news")]),
    verificationConfidence: fact("95%", [systemPolicy]),
    politicians: ["politician-rahul"],
    parties: ["party-inc"],
    electionIds: ["election-lok-sabha-2024"],
    sourceHistory: [
      historyRecord("state-kerala-source-1", "Wayanad affidavit mirror", [cite("evidence-rahul-wayanad-profile", "snapshot-myneta-rahul-wayanad-2024", "state")], "Preserves the historical Wayanad contest."),
    ],
  },
];

function createRosterStateRecord(stateId: string, members: ParliamentRosterMember[]): StateRecord {
  const sources = rosterSourcesFor(members);
  const stateName = members[0]?.stateName ?? stateId.replace(/^state-/, "");
  const hasLokSabha = members.some((member) => member.chamber === "Lok Sabha");

  return {
    id: stateId,
    slug: stateId.replace(/^state-/, ""),
    entityType: "state",
    name: fact(stateName, sources),
    summary: fact("State/UT roster page generated from current Digital Sansad parliamentary member directories.", sources),
    coverage: fact(`${members.length} current parliamentary member${members.length === 1 ? "" : "s"} in roster`, sources),
    trackedRepresentatives: fact(firstNames(members), sources),
    lastRefreshed: fact("2 May 2026", sources),
    sourceChecked: fact("Digital Sansad Lok Sabha/Rajya Sabha roster APIs", sources),
    verificationConfidence: fact("High for roster membership; affidavit disclosures pending where not otherwise linked", [...sources, systemSourcePriority]),
    politicians: unique(rosterPoliticianIdsByStateId.get(stateId) ?? []),
    parties: unique(rosterPartyIdsByStateId.get(stateId) ?? []),
    electionIds: hasLokSabha ? ["election-lok-sabha-2024"] : [],
    sourceHistory: [
      historyRecord(`state-${stateId}-source-roster`, "Digital Sansad parliamentary roster", sources, "Current representatives are generated from roster APIs."),
    ],
  };
}

function enrichCuratedState(state: StateRecord): StateRecord {
  const rosterMembers = rosterMembersByStateId.get(state.id) ?? [];
  const rosterSources = rosterSourcesFor(rosterMembers);
  const mergedPoliticians = unique([...(rosterPoliticianIdsByStateId.get(state.id) ?? []), ...state.politicians]);
  const mergedParties = unique([...(rosterPartyIdsByStateId.get(state.id) ?? []), ...state.parties]);

  if (rosterMembers.length === 0) {
    return state;
  }

  return {
    ...state,
    summary: fact(`${state.summary.value} Current parliamentary roster rows are also linked from Digital Sansad.`, [
      ...state.summary.sources,
      ...rosterSources,
    ]),
    coverage: fact(`${mergedPoliticians.length} tracked people including current roster and curated history`, [
      ...state.coverage.sources,
      ...rosterSources,
    ]),
    trackedRepresentatives: fact(firstNames(rosterMembers), [
      ...state.trackedRepresentatives.sources,
      ...rosterSources,
    ]),
    lastRefreshed: fact("2 May 2026", [...state.lastRefreshed.sources, ...rosterSources]),
    sourceChecked: fact(`${state.sourceChecked.value} + Digital Sansad roster APIs`, [
      ...state.sourceChecked.sources,
      ...rosterSources,
    ]),
    politicians: mergedPoliticians,
    parties: mergedParties,
    sourceHistory: [
      historyRecord(`state-${state.id}-source-roster`, "Digital Sansad parliamentary roster", rosterSources, "Current representatives are generated from roster APIs."),
      ...state.sourceHistory,
    ],
  };
}

const curatedStateIds = new Set(curatedStates.map((state) => state.id));
const generatedStates = Array.from(rosterMembersByStateId.entries())
  .filter(([stateId]) => !curatedStateIds.has(stateId))
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([stateId, members]) => createRosterStateRecord(stateId, members));

const states: StateRecord[] = [...curatedStates.map(enrichCuratedState), ...generatedStates];

const curatedPartyFinancialFilings: PartyFinancialFilingRecord[] = [
  {
    id: "filing-bjp-2022-23",
    partyId: "party-bjp",
    filingYear: fact("FY 2022-23", [bjpFinanceEvidence]),
    filingType: fact("Contribution report", [bjpFinanceEvidence]),
    declaredIncome: fact("Official contribution report available", [bjpFinanceEvidence]),
    declaredExpenditure: fact("Detailed expenditure statements to be linked in follow-on parser work", [systemPolicy]),
    sourceDocument: fact("Open official ECI filing", [bjpFinanceEvidence]),
    notes: fact("This first pass anchors the finance page to the official filing and uses secondary ADR layers only for bond comparison views.", [bjpFinanceEvidence, systemSourcePriority]),
  },
  {
    id: "filing-inc-2022-23",
    partyId: "party-inc",
    filingYear: fact("FY 2022-23", [incFinanceEvidence]),
    filingType: fact("Contribution report", [incFinanceEvidence]),
    declaredIncome: fact("Official contribution report available", [incFinanceEvidence]),
    declaredExpenditure: fact("Detailed expenditure statements to be linked in follow-on parser work", [systemPolicy]),
    sourceDocument: fact("Open official ECI filing", [incFinanceEvidence]),
    notes: fact("This first pass anchors the finance page to the official filing and uses secondary ADR layers only for bond comparison views.", [incFinanceEvidence, systemSourcePriority]),
  },
  {
    id: "filing-aimim-pending",
    partyId: "party-aimim",
    filingYear: fact("Pending official filing link", [systemPolicy]),
    filingType: fact("Contribution report placeholder", [systemPolicy, systemSourcePriority]),
    declaredIncome: fact("Official contribution report not yet linked in the current seed", [systemPolicy]),
    declaredExpenditure: fact("Official expenditure statement not yet linked in the current seed", [systemPolicy]),
    sourceDocument: fact("Awaiting official ECI party-finance source link", [systemPolicy, systemSourcePriority]),
    notes: fact("Seeded as an explicit completeness placeholder so the AIMIM party page carries the same finance sections as the other parties without overstating source coverage.", [systemPolicy, systemSourcePriority]),
  },
];

const generatedPartyFinancialFilings: PartyFinancialFilingRecord[] = generatedParties.map((party) => ({
  id: `filing-${party.slug}-pending`,
  partyId: party.id,
  filingYear: fact("Pending official filing link", [systemPolicy]),
  filingType: fact("Contribution report placeholder", [systemPolicy, systemSourcePriority]),
  declaredIncome: fact("Official party-finance filing not yet linked in the current seed", [systemPolicy]),
  declaredExpenditure: fact("Official expenditure statement not yet linked in the current seed", [systemPolicy]),
  sourceDocument: fact("Awaiting official ECI party-finance source link", [systemPolicy, systemSourcePriority]),
  notes: fact("Placeholder keeps generated party roster pages structurally complete without overstating finance coverage.", [systemPolicy, systemSourcePriority]),
}));

const partyFinancialFilings: PartyFinancialFilingRecord[] = [
  ...curatedPartyFinancialFilings,
  ...generatedPartyFinancialFilings,
];

const curatedPartyLargeDonations: PartyLargeDonationRecord[] = [
  {
    id: "donation-bjp-1",
    partyId: "party-bjp",
    donorName: fact("Panchratna Plastics", [bjpFinanceEvidence]),
    amount: fact("Rs 25,000", [bjpFinanceEvidence]),
    donatedAt: fact("FY 2022-23 filing row", [bjpFinanceEvidence]),
    route: fact("Official contribution report", [bjpFinanceEvidence]),
    notes: fact("Seeded directly from the official BJP contribution report row.", [bjpFinanceEvidence]),
  },
  {
    id: "donation-bjp-2",
    partyId: "party-bjp",
    donorName: fact("N D Corporation", [bjpFinanceEvidence]),
    amount: fact("Rs 50,000", [bjpFinanceEvidence]),
    donatedAt: fact("FY 2022-23 filing row", [bjpFinanceEvidence]),
    route: fact("Official contribution report", [bjpFinanceEvidence]),
    notes: fact("Seeded directly from the official BJP contribution report row.", [bjpFinanceEvidence]),
  },
  {
    id: "donation-inc-1",
    partyId: "party-inc",
    donorName: fact("Contribution report donor rows loaded from ECI filing", [incFinanceEvidence]),
    amount: fact("Row-level detail available in official filing", [incFinanceEvidence]),
    donatedAt: fact("FY 2022-23 filing", [incFinanceEvidence]),
    route: fact("Official contribution report", [incFinanceEvidence]),
    notes: fact("Current seed stores a minimal card while the wider parser for large-donor extraction is built out.", [incFinanceEvidence, systemPolicy]),
  },
  {
    id: "donation-aimim-pending",
    partyId: "party-aimim",
    donorName: fact("No official donor row linked in current seed", [systemPolicy]),
    amount: fact("Pending official contribution-report extraction", [systemPolicy, systemSourcePriority]),
    donatedAt: fact("Pending official filing link", [systemPolicy]),
    route: fact("Contribution report placeholder", [systemPolicy]),
    notes: fact("Placeholder keeps the party-watch data shape complete until official AIMIM donor rows are imported.", [systemPolicy, systemSourcePriority]),
  },
];

const generatedPartyLargeDonations: PartyLargeDonationRecord[] = generatedParties.map((party) => ({
  id: `donation-${party.slug}-pending`,
  partyId: party.id,
  donorName: fact("No official donor row linked in current seed", [systemPolicy]),
  amount: fact("Pending official contribution-report extraction", [systemPolicy, systemSourcePriority]),
  donatedAt: fact("Pending official filing link", [systemPolicy]),
  route: fact("Contribution report placeholder", [systemPolicy]),
  notes: fact("Placeholder keeps generated party roster pages structurally complete until official donor rows are imported.", [systemPolicy, systemSourcePriority]),
}));

const partyLargeDonations: PartyLargeDonationRecord[] = [
  ...curatedPartyLargeDonations,
  ...generatedPartyLargeDonations,
];

const curatedElectoralBondRecords: ElectoralBondRecord[] = [
  {
    id: "bond-bjp-1",
    partyId: "party-bjp",
    donorName: fact("Matched through ADR compiled backfill", [adrBondsEvidence]),
    purchaser: fact("ECI/SBI disclosed dataset + ADR comparison", [eciBondsEvidence, adrBondsEvidence]),
    amount: fact("Approx. Rs 8,251.75 crore (FY 2017-18 to FY 2022-23 aggregate)", [adrBondsEvidence]),
    redeemedAt: fact("2018-2024 aggregate bond windows", [eciBondsEvidence, adrBondsEvidence]),
    tranche: fact("Aggregate across all disclosed phases", [adrBondsEvidence]),
    crossMatchConfidence: fact("Secondary compiled match; verify against primary ECI uploads for row-level use", [systemSourcePriority, eciBondsEvidence, adrBondsEvidence]),
    notes: fact("Public display keeps the source distinction explicit: ECI disclosure note as primary, ADR aggregation as the comparison layer.", [eciBondsEvidence, adrBondsEvidence]),
  },
  {
    id: "bond-inc-1",
    partyId: "party-inc",
    donorName: fact("Matched through ADR compiled backfill", [adrBondsEvidence]),
    purchaser: fact("ECI/SBI disclosed dataset + ADR comparison", [eciBondsEvidence, adrBondsEvidence]),
    amount: fact("Approx. Rs 1,123.32 crore (FY 2017-18 to FY 2022-23 aggregate)", [adrBondsEvidence]),
    redeemedAt: fact("2018-2024 aggregate bond windows", [eciBondsEvidence, adrBondsEvidence]),
    tranche: fact("Aggregate across all disclosed phases", [adrBondsEvidence]),
    crossMatchConfidence: fact("Secondary compiled match; verify against primary ECI uploads for row-level use", [systemSourcePriority, eciBondsEvidence, adrBondsEvidence]),
    notes: fact("Public display keeps the source distinction explicit: ECI disclosure note as primary, ADR aggregation as the comparison layer.", [eciBondsEvidence, adrBondsEvidence]),
  },
  {
    id: "bond-aimim-pending",
    partyId: "party-aimim",
    donorName: fact("No compiled donor match linked in current seed", [systemPolicy]),
    purchaser: fact("ECI/SBI disclosed dataset not yet cross-matched for this party", [systemPolicy, eciBondsEvidence]),
    amount: fact("No compiled bond aggregate linked in current seed", [systemPolicy]),
    redeemedAt: fact("Pending primary/secondary reconciliation", [systemPolicy, systemSourcePriority]),
    tranche: fact("Pending row-level import", [systemPolicy]),
    crossMatchConfidence: fact("Not matched yet; placeholder row only", [systemPolicy, systemSourcePriority]),
    notes: fact("Seeded as a completeness placeholder so every party has an explicit bond-data status rather than an empty finance section.", [systemPolicy, eciBondsEvidence, systemSourcePriority]),
  },
];

const generatedElectoralBondRecords: ElectoralBondRecord[] = generatedParties.map((party) => ({
  id: `bond-${party.slug}-pending`,
  partyId: party.id,
  donorName: fact("No compiled donor match linked in current seed", [systemPolicy]),
  purchaser: fact("ECI/SBI disclosed dataset not yet cross-matched for this party", [systemPolicy, eciBondsEvidence]),
  amount: fact("No compiled bond aggregate linked in current seed", [systemPolicy]),
  redeemedAt: fact("Pending primary/secondary reconciliation", [systemPolicy, systemSourcePriority]),
  tranche: fact("Pending row-level import", [systemPolicy]),
  crossMatchConfidence: fact("Not matched yet; placeholder row only", [systemPolicy, systemSourcePriority]),
  notes: fact("Placeholder keeps generated party roster pages structurally complete until bond rows are reconciled.", [systemPolicy, eciBondsEvidence, systemSourcePriority]),
}));

const electoralBondRecords: ElectoralBondRecord[] = [
  ...curatedElectoralBondRecords,
  ...generatedElectoralBondRecords,
];

const ministerAssetDeclarations: MinisterAssetRecord[] = [
  {
    id: "minister-assets-modi-2024",
    politicianId: "politician-modi",
    office: fact("Current union executive watch seeded from 2024 affidavit disclosure", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile"), systemPolicy]),
    declarationYear: fact("2024", [cite("evidence-modi-profile", "snapshot-myneta-modi-2024", "affidavit profile")]),
    totalAssets: fact("Rs 3,02,06,889", [cite("evidence-modi-assets", "snapshot-myneta-modi-2024", "assets")]),
    notes: fact("This view is seeded from election affidavits until a dedicated minister-asset source family is linked.", [systemPolicy]),
  },
  {
    id: "minister-assets-amit-2024",
    politicianId: "politician-amit",
    office: fact("Current union executive watch seeded from 2024 affidavit disclosure", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile"), systemPolicy]),
    declarationYear: fact("2024", [cite("evidence-amit-profile", "snapshot-myneta-amit-2024", "affidavit profile")]),
    totalAssets: fact("Rs 65,67,12,498", [cite("evidence-amit-assets", "snapshot-myneta-amit-2024", "assets")]),
    notes: fact("This view is seeded from election affidavits until a dedicated minister-asset source family is linked.", [systemPolicy]),
  },
];

const curatedSearchDocuments: SearchDocument[] = [
  {
    id: "doc-politician-modi-profile",
    ownerType: "politician",
    ownerId: "politician-modi",
    documentType: "profile",
    text: "Narendra Modi BJP Varanasi Uttar Pradesh Lok Sabha active profile post graduate assets liabilities affidavit",
    tags: ["varanasi", "uttar pradesh", "bjp", "active"],
    reasonLabel: "profile match",
    evidenceIds: ["evidence-modi-profile"],
    weight: 14,
  },
  {
    id: "doc-politician-modi-assets",
    ownerType: "politician",
    ownerId: "politician-modi",
    documentType: "asset",
    text: "Narendra Modi assets 30206889 liabilities nil PAN education post graduate",
    tags: ["assets", "liabilities", "finance"],
    reasonLabel: "asset declaration",
    evidenceIds: ["evidence-modi-assets"],
    weight: 9,
  },
  {
    id: "doc-politician-rahul-profile",
    ownerType: "politician",
    ownerId: "politician-rahul",
    documentType: "profile",
    text: "Rahul Gandhi INC Rae Bareli Wayanad Uttar Pradesh Kerala active profile member of parliament",
    tags: ["rae bareli", "wayanad", "inc", "active"],
    reasonLabel: "profile match",
    evidenceIds: ["evidence-rahul-rae-profile", "evidence-rahul-wayanad-profile"],
    weight: 14,
  },
  {
    id: "doc-politician-rahul-case",
    ownerType: "politician",
    ownerId: "politician-rahul",
    documentType: "case",
    text: "Rahul Gandhi declared cases defamation breach of trust cheating identity disclosure sections 406 420 499 500 120B 403 228A 465",
    tags: ["defamation", "breach of trust", "cheating", "identity disclosure", "sexual offence"],
    reasonLabel: "declared criminal section",
    evidenceIds: ["evidence-rahul-cases"],
    weight: 18,
  },
  {
    id: "doc-politician-rahul-education",
    ownerType: "politician",
    ownerId: "politician-rahul",
    documentType: "education",
    text: "Rahul Gandhi MPhil Development Studies Trinity College Cambridge post graduate",
    tags: ["education", "post graduate"],
    reasonLabel: "education disclosure",
    evidenceIds: ["evidence-rahul-wayanad-assets"],
    weight: 8,
  },
  {
    id: "doc-politician-owaisi-profile",
    ownerType: "politician",
    ownerId: "politician-owaisi",
    documentType: "profile",
    text: "Asaduddin Owaisi AIMIM Hyderabad Telangana active profile politician graduate professional",
    tags: ["hyderabad", "telangana", "aimim", "active"],
    reasonLabel: "profile match",
    evidenceIds: ["evidence-owaisi-profile"],
    weight: 14,
  },
  {
    id: "doc-politician-owaisi-case",
    ownerType: "politician",
    ownerId: "politician-owaisi",
    documentType: "case",
    text: "Asaduddin Owaisi declared cases intimidation public order religious speech enmity sections 506 153A 295A 505 188",
    tags: ["intimidation", "public order", "religious speech", "enmity"],
    reasonLabel: "declared criminal section",
    evidenceIds: ["evidence-owaisi-cases"],
    weight: 17,
  },
  {
    id: "doc-politician-amit-profile",
    ownerType: "politician",
    ownerId: "politician-amit",
    documentType: "profile",
    text: "Amit Shah BJP Gandhinagar Gujarat active profile 12th pass social work agriculture",
    tags: ["gandhinagar", "gujarat", "bjp", "active"],
    reasonLabel: "profile match",
    evidenceIds: ["evidence-amit-profile"],
    weight: 13,
  },
  {
    id: "doc-politician-amit-case",
    ownerType: "politician",
    ownerId: "politician-amit",
    documentType: "case",
    text: "Amit Shah declared cases enmity property intimidation defamation sections 153A 436 506 188 427 499 500",
    tags: ["enmity", "property", "intimidation", "defamation"],
    reasonLabel: "declared criminal section",
    evidenceIds: ["evidence-amit-cases"],
    weight: 16,
  },
  {
    id: "doc-politician-smriti-profile",
    ownerType: "politician",
    ownerId: "politician-smriti",
    documentType: "profile",
    text: "Smriti Irani BJP Amethi Uttar Pradesh inactive archive 12th pass public servant no criminal cases",
    tags: ["amethi", "uttar pradesh", "bjp", "inactive"],
    reasonLabel: "profile match",
    evidenceIds: ["evidence-smriti-profile", "evidence-news-smriti"],
    weight: 12,
  },
  {
    id: "doc-politician-sonia-profile",
    ownerType: "politician",
    ownerId: "politician-sonia",
    documentType: "profile",
    text: "Sonia Gandhi INC Rajasthan Rajya Sabha active profile assets liabilities one case",
    tags: ["rajasthan", "rajya sabha", "inc", "active"],
    reasonLabel: "profile match",
    evidenceIds: ["evidence-sonia-profile", "evidence-sansad-rs-sonia"],
    weight: 13,
  },
  {
    id: "doc-politician-sonia-case",
    ownerType: "politician",
    ownerId: "politician-sonia",
    documentType: "case",
    text: "Sonia Gandhi declared case cheating breach of trust property sections 420 120B 403 406",
    tags: ["cheating", "breach of trust", "property"],
    reasonLabel: "declared criminal section",
    evidenceIds: ["evidence-sonia-cases"],
    weight: 15,
  },
  {
    id: "doc-party-bjp-finance",
    ownerType: "party",
    ownerId: "party-bjp",
    documentType: "party_finance",
    text: "BJP party finance contribution report electoral bonds donors Narendra Modi Amit Shah",
    tags: ["party finance", "bonds", "bjp"],
    reasonLabel: "party finance",
    evidenceIds: ["evidence-bjp-finance", "evidence-adr-bonds"],
    weight: 12,
  },
  {
    id: "doc-party-inc-finance",
    ownerType: "party",
    ownerId: "party-inc",
    documentType: "party_finance",
    text: "INC party finance contribution report electoral bonds donors Rahul Gandhi Sonia Gandhi",
    tags: ["party finance", "bonds", "inc"],
    reasonLabel: "party finance",
    evidenceIds: ["evidence-inc-finance", "evidence-adr-bonds"],
    weight: 12,
  },
  {
    id: "doc-party-aimim-finance",
    ownerType: "party",
    ownerId: "party-aimim",
    documentType: "party_finance",
    text: "AIMIM party finance contribution report placeholder Asaduddin Owaisi Hyderabad",
    tags: ["party finance", "aimim", "placeholder"],
    reasonLabel: "party finance",
    evidenceIds: ["evidence-system-refresh-policy", "evidence-system-source-priority"],
    weight: 10,
  },
  {
    id: "doc-party-bjp-bonds",
    ownerType: "party",
    ownerId: "party-bjp",
    documentType: "bond_transaction",
    text: "BJP electoral bonds party wise donations redeemed aggregate",
    tags: ["bonds", "party finance"],
    reasonLabel: "bond transaction",
    evidenceIds: ["evidence-eci-bonds-note", "evidence-adr-bonds"],
    weight: 10,
  },
  {
    id: "doc-party-inc-bonds",
    ownerType: "party",
    ownerId: "party-inc",
    documentType: "bond_transaction",
    text: "INC electoral bonds party wise donations redeemed aggregate",
    tags: ["bonds", "party finance"],
    reasonLabel: "bond transaction",
    evidenceIds: ["evidence-eci-bonds-note", "evidence-adr-bonds"],
    weight: 10,
  },
  {
    id: "doc-party-aimim-bonds",
    ownerType: "party",
    ownerId: "party-aimim",
    documentType: "bond_transaction",
    text: "AIMIM electoral bonds party wise placeholder no compiled aggregate linked",
    tags: ["bonds", "party finance", "aimim", "placeholder"],
    reasonLabel: "bond transaction",
    evidenceIds: ["evidence-system-refresh-policy", "evidence-eci-bonds-note"],
    weight: 8,
  },
  {
    id: "doc-state-up",
    ownerType: "state",
    ownerId: "state-uttar-pradesh",
    documentType: "profile",
    text: "Uttar Pradesh Varanasi Rae Bareli Amethi Narendra Modi Rahul Gandhi Smriti Irani",
    tags: ["uttar pradesh", "state"],
    reasonLabel: "state match",
    evidenceIds: ["evidence-modi-profile", "evidence-rahul-rae-profile", "evidence-smriti-profile"],
    weight: 8,
  },
  {
    id: "doc-state-telangana",
    ownerType: "state",
    ownerId: "state-telangana",
    documentType: "profile",
    text: "Telangana Hyderabad Asaduddin Owaisi AIMIM",
    tags: ["telangana", "state"],
    reasonLabel: "state match",
    evidenceIds: ["evidence-owaisi-profile"],
    weight: 8,
  },
  {
    id: "doc-election-ls2024",
    ownerType: "election",
    ownerId: "election-lok-sabha-2024",
    documentType: "election",
    text: "Lok Sabha 2024 winners recontesting candidates affidavit election hub",
    tags: ["election", "lok sabha", "2024"],
    reasonLabel: "election match",
    evidenceIds: ["evidence-system-election-slice", "evidence-eci-affidavit-root"],
    weight: 11,
  },
  {
    id: "doc-election-rs2024",
    ownerType: "election",
    ownerId: "election-rajya-sabha-2024-rajasthan",
    documentType: "election",
    text: "Rajya Sabha Rajasthan 2024 Sonia Gandhi declaration election hub",
    tags: ["election", "rajya sabha", "2024", "rajasthan"],
    reasonLabel: "election match",
    evidenceIds: ["evidence-sonia-profile", "evidence-sansad-rs-sonia"],
    weight: 10,
  },
  {
    id: "doc-candidacy-rahul-wayanad",
    ownerType: "candidacy",
    ownerId: "candidacy-rahul-wayanad-2024",
    documentType: "candidacy",
    text: "Rahul Gandhi Wayanad Lok Sabha 2024 winner vacated seat candidacy",
    tags: ["wayanad", "candidacy", "winner", "recontesting"],
    reasonLabel: "candidacy match",
    evidenceIds: ["evidence-rahul-wayanad-profile", "evidence-news-rahul"],
    weight: 10,
  },
  {
    id: "doc-candidacy-smriti-amethi",
    ownerType: "candidacy",
    ownerId: "candidacy-smriti-amethi-2024",
    documentType: "candidacy",
    text: "Smriti Irani Amethi Lok Sabha 2024 defeated inactive archive candidacy",
    tags: ["amethi", "candidacy", "inactive"],
    reasonLabel: "candidacy match",
    evidenceIds: ["evidence-smriti-profile", "evidence-news-smriti"],
    weight: 10,
  },
  {
    id: "doc-candidacy-sonia-rs",
    ownerType: "candidacy",
    ownerId: "candidacy-sonia-rajasthan-rs-2024",
    documentType: "candidacy",
    text: "Sonia Gandhi Rajasthan Rajya Sabha 2024 declaration candidacy",
    tags: ["rajasthan", "candidacy", "rajya sabha"],
    reasonLabel: "candidacy match",
    evidenceIds: ["evidence-sonia-profile", "evidence-sansad-rs-sonia"],
    weight: 10,
  },
];

const generatedRosterSearchDocuments: SearchDocument[] = generatedRosterPoliticians.map((politician) => ({
  id: `doc-${politician.id}-profile`,
  ownerType: "politician",
  ownerId: politician.id,
  documentType: "profile",
  text: `${politician.name.value} ${politician.currentRole.value} ${politician.party.value} ${politician.state.value} ${politician.age.value} ${politician.education.value} ${politician.profession.value} Digital Sansad roster`,
  tags: [politician.partyId, politician.stateId, politician.chamber.value.toLowerCase(), "roster"],
  reasonLabel: "Digital Sansad roster profile",
  evidenceIds: politician.chamber.value === "Lok Sabha"
    ? ["evidence-sansad-ls-roster"]
    : ["evidence-sansad-rs-roster"],
  weight: 9,
}));

const generatedPartySearchDocuments: SearchDocument[] = generatedParties.map((party) => ({
  id: `doc-${party.id}-profile`,
  ownerType: "party",
  ownerId: party.id,
  documentType: "profile",
  text: `${party.name.value} ${party.summary.value} ${party.trackedLeaders.value} ${party.coverage.value}`,
  tags: ["party", "roster", party.slug],
  reasonLabel: "party roster",
  evidenceIds: ["evidence-sansad-ls-roster", "evidence-sansad-rs-roster"],
  weight: 10,
}));

const generatedStateSearchDocuments: SearchDocument[] = generatedStates.map((state) => ({
  id: `doc-${state.id}-profile`,
  ownerType: "state",
  ownerId: state.id,
  documentType: "profile",
  text: `${state.name.value} ${state.summary.value} ${state.trackedRepresentatives.value} ${state.coverage.value}`,
  tags: ["state", "roster", state.slug],
  reasonLabel: "state roster",
  evidenceIds: ["evidence-sansad-ls-roster", "evidence-sansad-rs-roster"],
  weight: 8,
}));

const searchDocuments: SearchDocument[] = [
  ...curatedSearchDocuments,
  ...generatedRosterSearchDocuments,
  ...generatedPartySearchDocuments,
  ...generatedStateSearchDocuments,
];

const refreshRuns: RefreshRun[] = [
  {
    id: "refresh-2026-04-20-source-myneta",
    scope: "source:myneta-lok-sabha-2024",
    status: "completed",
    startedAt: "2026-04-20T13:20:00.000Z",
    finishedAt: "2026-04-20T13:37:00.000Z",
    changedFields: 94,
    reviewedFields: 94,
    notes: "Pulled MyNeta affidavit mirrors for the seeded public figures and appended immutable snapshots.",
  },
  {
    id: "refresh-2026-04-20-election-ls2024",
    scope: "election:lok-sabha-2024",
    status: "completed",
    startedAt: "2026-04-20T13:38:00.000Z",
    finishedAt: "2026-04-20T14:02:00.000Z",
    changedFields: 46,
    reviewedFields: 44,
    notes: "Built candidate, winners, re-contesting, and inactive-archive slices for Lok Sabha 2024.",
  },
  {
    id: "refresh-2026-04-20-case-followup",
    scope: "politician:rahul-gandhi",
    status: "needs_review",
    startedAt: "2026-04-20T14:05:00.000Z",
    changedFields: 3,
    reviewedFields: 3,
    notes: "Published one inferred case-status card with confidence labeling; broader court automation remains review-heavy.",
  },
  {
    id: "refresh-2026-05-02-parliament-rosters",
    scope: "source:digital-sansad-parliament-rosters",
    status: "completed",
    startedAt: "2026-05-02T16:00:00.000Z",
    finishedAt: "2026-05-02T16:05:00.000Z",
    changedFields: lokSabhaRosterMembers.length + rajyaSabhaRosterMembers.length,
    reviewedFields: lokSabhaRosterMembers.length + rajyaSabhaRosterMembers.length,
    notes: "Seeded current Lok Sabha and Rajya Sabha roster rows into party, state, person, and search views.",
  },
];

const importRuns: ImportRun[] = [
  {
    id: "import-2026-04-20-candidate-mirrors",
    source: "MyNeta / ADR candidate mirrors",
    status: "completed",
    startedAt: "2026-04-20T13:20:00.000Z",
    finishedAt: "2026-04-20T13:37:00.000Z",
    snapshotsSaved: 7,
    entitiesTouched: 12,
    notes: "Imported seeded candidate and Rajya Sabha declaration mirrors, preserving both canonical people and contest history.",
  },
  {
    id: "import-2026-04-20-party-watch",
    source: "ECI party finance + ADR bond backfill",
    status: "completed",
    startedAt: "2026-04-20T13:45:00.000Z",
    finishedAt: "2026-04-20T13:55:00.000Z",
    snapshotsSaved: 4,
    entitiesTouched: 2,
    notes: "Anchored party-watch views to official contribution reports and attached ADR aggregate bond comparison data.",
  },
  {
    id: "import-2026-05-02-parliament-rosters",
    source: "Digital Sansad parliamentary rosters",
    status: "completed",
    startedAt: "2026-05-02T16:00:00.000Z",
    finishedAt: "2026-05-02T16:05:00.000Z",
    snapshotsSaved: 2,
    entitiesTouched: lokSabhaRosterMembers.length + rajyaSabhaRosterMembers.length,
    notes: "Imported current Lok Sabha and Rajya Sabha member directories as lightweight party-member profiles with affidavit fields marked pending.",
  },
];

const parserIssues: ParserIssue[] = [
  {
    id: "parser-issue-amit-assets",
    title: "Amit Shah asset schedules not yet split into movable/immovable rows",
    severity: "medium",
    status: "open",
    sourceSnapshotId: "snapshot-myneta-amit-2024",
    summary: "Headline totals are published, but the detailed asset-table parser still needs a dedicated pass.",
  },
  {
    id: "parser-issue-form20",
    title: "Detailed Form 20 result arithmetic not yet backfilled",
    severity: "medium",
    status: "triaged",
    sourceSnapshotId: "snapshot-system-audit-2026-04-20",
    summary: "Winner states and one margin card are published, but full vote counts are intentionally partial in the current seed.",
  },
];

const mergeCandidates: MergeCandidate[] = [
  {
    id: "merge-rahul-wayanad-rae",
    primaryLabel: "Rahul Gandhi",
    duplicateLabel: "Rahul Gandhi contest aliases",
    reason: "Multiple 2024 candidacies already point to one canonical person and should remain merged under that durable ID.",
    status: "approved",
  },
];

export const dataset: AppDataset = {
  sourceSnapshots,
  evidenceItems,
  trackedSources,
  politicians,
  parties,
  states,
  elections,
  constituencies,
  candidacies,
  partyFinancialFilings,
  partyLargeDonations,
  electoralBondRecords,
  ministerAssetDeclarations,
  searchDocuments,
  refreshRuns,
  importRuns,
  parserIssues,
  mergeCandidates,
};
