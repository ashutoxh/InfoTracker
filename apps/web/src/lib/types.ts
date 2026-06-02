export type ReviewStatus = "reviewed" | "pending" | "rejected";

export type LifecycleStatus = "active" | "inactive";

export type SourceKind =
  | "official_affidavit"
  | "myneta_mirror"
  | "parliament_directory"
  | "legislature_directory"
  | "news_article"
  | "party_finance_filing"
  | "electoral_bond_dataset"
  | "court_portal"
  | "system_audit";

export type SourceFamily =
  | "eci"
  | "myneta"
  | "sansad"
  | "state_legislature"
  | "adr_party_watch"
  | "eci_party_finance"
  | "eci_electoral_bonds"
  | "news"
  | "court"
  | "internal";

export type RefreshStrategy = "manual" | "review-heavy" | "scheduled";

export type ActivityStatus = "active" | "inactive" | "archived";

export type EntityType =
  | "politician"
  | "party"
  | "state"
  | "election"
  | "candidacy";

export type SearchDocumentType =
  | "profile"
  | "election"
  | "candidacy"
  | "case"
  | "asset"
  | "education"
  | "profession"
  | "party_finance"
  | "bond_transaction"
  | "news";

export type ProvenanceLink = {
  evidenceItemId: string;
  snapshotId: string;
  confidence: number;
  reviewStatus: ReviewStatus;
  label: string;
  inferred?: boolean;
};

export type AuditValue = {
  value: string;
  sources: ProvenanceLink[];
  inferred?: boolean;
  reviewStatus?: ReviewStatus;
  confidence?: number;
};

export type SourceSnapshot = {
  id: string;
  title: string;
  sourceName: string;
  sourceUrl: string;
  sourceKind: SourceKind;
  sourceFamily: SourceFamily;
  authority: string;
  coverageScope: string;
  primaryRank: number;
  refreshStrategy: RefreshStrategy;
  parserKey: string;
  activityStatus: ActivityStatus;
  fetchedAt: string;
  publicationDate?: string;
  parserVersion: string;
  checksum: string;
  description: string;
  recordCount: number;
};

export type EvidenceItem = {
  id: string;
  snapshotId: string;
  sourceKind: SourceKind;
  sourceLabel: string;
  sourceUrl: string;
  fetchedAt: string;
  publicationDate?: string;
  rawLocator: string;
  excerpt: string;
  extractedValue: string;
  parserVersion: string;
  checksum: string;
  notes?: string;
  reviewStatus: ReviewStatus;
};

export type AliasRecord = {
  id: string;
  label: AuditValue;
};

export type OfficeRecord = {
  id: string;
  role: AuditValue;
  period: AuditValue;
  notes: AuditValue;
};

export type FamilyMemberRecord = {
  id: string;
  relation: AuditValue;
  name: AuditValue;
  notes: AuditValue;
};

export type CaseRecord = {
  id: string;
  title: AuditValue;
  status: AuditValue;
  sections: AuditValue;
  summary: AuditValue;
  court?: AuditValue;
  caseNumber?: AuditValue;
  filingYear?: AuditValue;
  stage?: AuditValue;
  categoryTags: string[];
};

export type CaseStatusInferenceRecord = {
  id: string;
  title: AuditValue;
  status: AuditValue;
  note: AuditValue;
  lastCheckedAt: AuditValue;
};

export type NewsMention = {
  id: string;
  title: AuditValue;
  publisher: AuditValue;
  publishedAt: AuditValue;
  summary: AuditValue;
  link: string;
  reasonLabel: string;
};

export type SourceHistoryRecord = {
  id: string;
  label: AuditValue;
  status: AuditValue;
  fetchedAt: AuditValue;
  notes: AuditValue;
};

export type TrackedSourceRecord = {
  id: string;
  slug: string;
  name: AuditValue;
  sourceKind: SourceKind;
  sourceFamily: SourceFamily;
  authority: AuditValue;
  coverageScope: AuditValue;
  primaryRank: AuditValue;
  refreshStrategy: AuditValue;
  parserKey: AuditValue;
  activityStatus: AuditValue;
  homepageUrl: AuditValue;
  notes: AuditValue;
  lastSynced: AuditValue;
  publishesTo: AuditValue;
  linkedSnapshotIds: string[];
  mirrorOf?: string;
};

export type ConstituencyRecord = {
  id: string;
  slug: string;
  name: AuditValue;
  summary: AuditValue;
  electionId: string;
  stateId: string;
  body: AuditValue;
  status: AuditValue;
};

export type AffidavitDisclosureRecord = {
  id: string;
  electionId: string;
  candidacyId: string;
  title: AuditValue;
  election: AuditValue;
  constituency: AuditValue;
  result: AuditValue;
  declaredOn: AuditValue;
  declaredAssets: AuditValue;
  declaredLiabilities: AuditValue;
  declaredCases: AuditValue;
  education: AuditValue;
  profession: AuditValue;
  spouseProfession: AuditValue;
  age: AuditValue;
  panStatus: AuditValue;
  notes: AuditValue;
  affidavitUrl: AuditValue;
};

export type PartyFinancialFilingRecord = {
  id: string;
  partyId: string;
  filingYear: AuditValue;
  filingType: AuditValue;
  declaredIncome: AuditValue;
  declaredExpenditure: AuditValue;
  sourceDocument: AuditValue;
  notes: AuditValue;
};

export type PartyLargeDonationRecord = {
  id: string;
  partyId: string;
  donorName: AuditValue;
  amount: AuditValue;
  donatedAt: AuditValue;
  route: AuditValue;
  notes: AuditValue;
};

export type ElectoralBondRecord = {
  id: string;
  partyId: string;
  donorName: AuditValue;
  purchaser: AuditValue;
  amount: AuditValue;
  redeemedAt: AuditValue;
  tranche: AuditValue;
  crossMatchConfidence: AuditValue;
  notes: AuditValue;
};

export type MinisterAssetRecord = {
  id: string;
  politicianId: string;
  office: AuditValue;
  declarationYear: AuditValue;
  totalAssets: AuditValue;
  notes: AuditValue;
};

export type ElectionRecord = {
  id: string;
  slug: string;
  entityType: "election";
  name: AuditValue;
  summary: AuditValue;
  electionType: AuditValue;
  body: AuditValue;
  year: AuditValue;
  phase: AuditValue;
  stateId?: string;
  state: AuditValue;
  officialUrl: AuditValue;
  status: AuditValue;
  lastRefreshed: AuditValue;
  sourceChecked: AuditValue;
  verificationConfidence: AuditValue;
  candidateCount: AuditValue;
  winnerCount: AuditValue;
  recontestingCount: AuditValue;
  trackedSourceIds: string[];
  candidateIds: string[];
};

export type CandidacyRecord = {
  id: string;
  slug: string;
  entityType: "candidacy";
  name: AuditValue;
  summary: AuditValue;
  politicianId: string;
  electionId: string;
  constituencyId: string;
  partyId: string;
  stateId: string;
  politician: AuditValue;
  election: AuditValue;
  constituency: AuditValue;
  party: AuditValue;
  state: AuditValue;
  result: AuditValue;
  rank: AuditValue;
  votes: AuditValue;
  voteShare: AuditValue;
  margin: AuditValue;
  winner: AuditValue;
  reContesting: AuditValue;
  declaredAssets: AuditValue;
  declaredLiabilities: AuditValue;
  declaredCases: AuditValue;
  age: AuditValue;
  education: AuditValue;
  profession: AuditValue;
  spouseProfession: AuditValue;
  panStatus: AuditValue;
  affidavitUrl: AuditValue;
  lastRefreshed: AuditValue;
  criminalDisclosures: CaseRecord[];
  sourceHistory: SourceHistoryRecord[];
};

export type PoliticianRecord = {
  id: string;
  slug: string;
  entityType: "politician";
  status: LifecycleStatus;
  inactiveReason?: AuditValue;
  inactiveAt?: AuditValue;
  firstSeenAt: AuditValue;
  lastSeenAt: AuditValue;
  name: AuditValue;
  currentRole: AuditValue;
  overview: AuditValue;
  chamber: AuditValue;
  constituency: AuditValue;
  partyId: string;
  party: AuditValue;
  stateId: string;
  state: AuditValue;
  declaredAssets: AuditValue;
  declaredLiabilities: AuditValue;
  declaredCases: AuditValue;
  age: AuditValue;
  education: AuditValue;
  profession: AuditValue;
  spouseProfession: AuditValue;
  panStatus: AuditValue;
  lastRefreshed: AuditValue;
  sourceChecked: AuditValue;
  verificationConfidence: AuditValue;
  reviewPending: AuditValue;
  aliases: AliasRecord[];
  officeHistory: OfficeRecord[];
  partyHistory: OfficeRecord[];
  familyMembers: FamilyMemberRecord[];
  assetBreakdown: {
    total: AuditValue;
    liabilities: AuditValue;
    movable?: AuditValue;
    immovable?: AuditValue;
    notes?: AuditValue;
  };
  criminalCases: CaseRecord[];
  caseStatusInferences: CaseStatusInferenceRecord[];
  newsMentions: NewsMention[];
  sourceHistory: SourceHistoryRecord[];
  candidacies: string[];
  affidavitDisclosures: AffidavitDisclosureRecord[];
  declaredAssetsTotalInr: number;
  declaredLiabilitiesTotalInr: number;
  declaredCasesCount: number;
};

export type PartyRecord = {
  id: string;
  slug: string;
  entityType: "party";
  status: LifecycleStatus;
  inactiveReason?: AuditValue;
  inactiveAt?: AuditValue;
  firstSeenAt: AuditValue;
  lastSeenAt: AuditValue;
  name: AuditValue;
  summary: AuditValue;
  coverage: AuditValue;
  trackedLeaders: AuditValue;
  lastRefreshed: AuditValue;
  sourceChecked: AuditValue;
  verificationConfidence: AuditValue;
  politicians: string[];
  electionIds: string[];
  sourceHistory: SourceHistoryRecord[];
  newsMentions: NewsMention[];
  financeSummary: {
    declaredIncome: AuditValue;
    declaredExpenditure: AuditValue;
    electoralBondReceipts: AuditValue;
    largeDonors: AuditValue;
  };
};

export type StateRecord = {
  id: string;
  slug: string;
  entityType: "state";
  name: AuditValue;
  summary: AuditValue;
  coverage: AuditValue;
  trackedRepresentatives: AuditValue;
  lastRefreshed: AuditValue;
  sourceChecked: AuditValue;
  verificationConfidence: AuditValue;
  politicians: string[];
  parties: string[];
  electionIds: string[];
  sourceHistory: SourceHistoryRecord[];
};

export type SearchDocument = {
  id: string;
  ownerType: EntityType;
  ownerId: string;
  documentType: SearchDocumentType;
  text: string;
  tags: string[];
  reasonLabel: string;
  evidenceIds: string[];
  weight: number;
};

export type SearchFilters = {
  q?: string;
  party?: string;
  state?: string;
  type?: EntityType | "all";
  status?: LifecycleStatus | "all";
  election?: string;
  year?: string;
  body?: string;
  winner?: "all" | "yes" | "no";
  recontesting?: "all" | "yes" | "no";
};

export type SearchResult = {
  id: string;
  ownerType: EntityType;
  slug: string;
  title: string;
  summary: string;
  href: string;
  score: number;
  reasons: Array<{
    label: string;
    summary: string;
    sources: ProvenanceLink[];
  }>;
  metrics: string[];
};

export type RefreshRun = {
  id: string;
  scope: string;
  status: "completed" | "running" | "needs_review";
  startedAt: string;
  finishedAt?: string;
  changedFields: number;
  reviewedFields: number;
  notes: string;
};

export type ImportRun = {
  id: string;
  source: string;
  status: "completed" | "running" | "warning";
  startedAt: string;
  finishedAt?: string;
  snapshotsSaved: number;
  entitiesTouched: number;
  notes: string;
};

export type ParserIssue = {
  id: string;
  title: string;
  severity: "low" | "medium" | "high";
  status: "open" | "triaged" | "resolved";
  sourceSnapshotId: string;
  summary: string;
};

export type MergeCandidate = {
  id: string;
  primaryLabel: string;
  duplicateLabel: string;
  reason: string;
  status: "needs_review" | "approved";
};

export type AppDataset = {
  sourceSnapshots: SourceSnapshot[];
  evidenceItems: EvidenceItem[];
  trackedSources: TrackedSourceRecord[];
  politicians: PoliticianRecord[];
  parties: PartyRecord[];
  states: StateRecord[];
  elections: ElectionRecord[];
  constituencies: ConstituencyRecord[];
  candidacies: CandidacyRecord[];
  partyFinancialFilings: PartyFinancialFilingRecord[];
  partyLargeDonations: PartyLargeDonationRecord[];
  electoralBondRecords: ElectoralBondRecord[];
  ministerAssetDeclarations: MinisterAssetRecord[];
  searchDocuments: SearchDocument[];
  refreshRuns: RefreshRun[];
  importRuns: ImportRun[];
  parserIssues: ParserIssue[];
  mergeCandidates: MergeCandidate[];
};
