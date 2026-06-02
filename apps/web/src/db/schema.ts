import {
  bigint as pgBigint,
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  vector,
  varchar,
} from "drizzle-orm/pg-core";

export const sourceKindEnum = pgEnum("source_kind", [
  "official_affidavit",
  "myneta_mirror",
  "parliament_directory",
  "legislature_directory",
  "news_article",
  "party_finance_filing",
  "electoral_bond_dataset",
  "court_portal",
  "system_audit",
]);

export const sourceFamilyEnum = pgEnum("source_family", [
  "eci",
  "myneta",
  "sansad",
  "state_legislature",
  "adr_party_watch",
  "eci_party_finance",
  "eci_electoral_bonds",
  "news",
  "court",
  "internal",
]);

export const refreshStrategyEnum = pgEnum("refresh_strategy", [
  "manual",
  "review-heavy",
  "scheduled",
]);

export const activityStatusEnum = pgEnum("activity_status", [
  "active",
  "inactive",
  "archived",
]);

export const lifecycleStatusEnum = pgEnum("lifecycle_status", [
  "active",
  "inactive",
]);

export const reviewStatusEnum = pgEnum("review_status", [
  "reviewed",
  "pending",
  "rejected",
]);

export const entityTypeEnum = pgEnum("entity_type", [
  "politician",
  "party",
  "state",
  "election",
  "candidacy",
]);

export const parties = pgTable("parties", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 128 }).notNull().unique(),
  name: text("name").notNull(),
  summary: text("summary"),
  status: lifecycleStatusEnum("status").default("active").notNull(),
  inactiveReason: text("inactive_reason"),
  inactiveAt: timestamp("inactive_at", { withTimezone: true }),
  firstSeenAt: timestamp("first_seen_at", { withTimezone: true }),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const states = pgTable("states", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 128 }).notNull().unique(),
  name: text("name").notNull(),
  summary: text("summary"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const politicians = pgTable(
  "politicians",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 128 }).notNull().unique(),
    fullName: text("full_name").notNull(),
    currentRole: text("current_role"),
    partyId: uuid("party_id").references(() => parties.id),
    stateId: uuid("state_id").references(() => states.id),
    constituency: text("constituency"),
    chamber: text("chamber"),
    status: lifecycleStatusEnum("status").default("active").notNull(),
    inactiveReason: text("inactive_reason"),
    inactiveAt: timestamp("inactive_at", { withTimezone: true }),
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
    age: integer("age"),
    education: text("education"),
    profession: text("profession"),
    spouseProfession: text("spouse_profession"),
    panStatus: text("pan_status"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    partyIdx: index("politicians_party_id_idx").on(table.partyId),
    stateIdx: index("politicians_state_id_idx").on(table.stateId),
    statusIdx: index("politicians_status_idx").on(table.status),
  }),
);

export const offices = pgTable("offices", {
  id: uuid("id").defaultRandom().primaryKey(),
  label: text("label").notNull(),
  officeType: text("office_type").notNull(),
  chamber: text("chamber"),
});

export const politicianOffices = pgTable(
  "politician_offices",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    politicianId: uuid("politician_id").notNull().references(() => politicians.id),
    officeId: uuid("office_id").notNull().references(() => offices.id),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    notes: text("notes"),
  },
  (table) => ({
    politicianIdx: index("politician_offices_politician_id_idx").on(table.politicianId),
    officeIdx: index("politician_offices_office_id_idx").on(table.officeId),
  }),
);

export const elections = pgTable(
  "elections",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 128 }).notNull().unique(),
    title: text("title").notNull(),
    electionType: text("election_type").notNull(),
    body: text("body").notNull(),
    year: integer("year").notNull(),
    phase: text("phase"),
    stateId: uuid("state_id").references(() => states.id),
    officialUrl: text("official_url"),
    status: activityStatusEnum("status").default("active").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    stateIdx: index("elections_state_id_idx").on(table.stateId),
    yearIdx: index("elections_year_idx").on(table.year),
  }),
);

export const constituencies = pgTable(
  "constituencies",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 128 }).notNull().unique(),
    electionId: uuid("election_id").notNull().references(() => elections.id),
    stateId: uuid("state_id").references(() => states.id),
    name: text("name").notNull(),
    body: text("body"),
    status: activityStatusEnum("status").default("active").notNull(),
    notes: text("notes"),
  },
  (table) => ({
    electionIdx: index("constituencies_election_id_idx").on(table.electionId),
    stateIdx: index("constituencies_state_id_idx").on(table.stateId),
  }),
);

export const candidacies = pgTable(
  "candidacies",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 160 }).notNull().unique(),
    politicianId: uuid("politician_id").notNull().references(() => politicians.id),
    electionId: uuid("election_id").notNull().references(() => elections.id),
    constituencyId: uuid("constituency_id").notNull().references(() => constituencies.id),
    partyId: uuid("party_id").references(() => parties.id),
    stateId: uuid("state_id").references(() => states.id),
    result: text("result"),
    rank: text("rank"),
    votes: pgBigint("votes", { mode: "number" }),
    voteShareBasisPoints: integer("vote_share_basis_points"),
    marginVotes: pgBigint("margin_votes", { mode: "number" }),
    winner: boolean("winner").default(false).notNull(),
    reContesting: boolean("recontesting").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    politicianIdx: index("candidacies_politician_id_idx").on(table.politicianId),
    electionIdx: index("candidacies_election_id_idx").on(table.electionId),
    constituencyIdx: index("candidacies_constituency_id_idx").on(table.constituencyId),
    partyIdx: index("candidacies_party_id_idx").on(table.partyId),
    winnerIdx: index("candidacies_winner_idx").on(table.winner),
  }),
);

export const affidavitDisclosures = pgTable(
  "affidavit_disclosures",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    candidacyId: uuid("candidacy_id").notNull().references(() => candidacies.id),
    sourceSnapshotId: uuid("source_snapshot_id"),
    age: integer("age"),
    education: text("education"),
    selfProfession: text("self_profession"),
    spouseProfession: text("spouse_profession"),
    panStatus: text("pan_status"),
    totalAssetsInr: pgBigint("total_assets_inr", { mode: "number" }),
    movableAssetsInr: pgBigint("movable_assets_inr", { mode: "number" }),
    immovableAssetsInr: pgBigint("immovable_assets_inr", { mode: "number" }),
    totalLiabilitiesInr: pgBigint("total_liabilities_inr", { mode: "number" }),
    criminalCaseCount: integer("criminal_case_count"),
    rawDisclosure: jsonb("raw_disclosure"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    candidacyIdx: index("affidavit_disclosures_candidacy_id_idx").on(table.candidacyId),
    snapshotIdx: index("affidavit_disclosures_source_snapshot_id_idx").on(table.sourceSnapshotId),
  }),
);

export const familyMembers = pgTable(
  "family_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    politicianId: uuid("politician_id").notNull().references(() => politicians.id),
    relation: text("relation").notNull(),
    fullName: text("full_name"),
    notes: text("notes"),
  },
  (table) => ({
    politicianIdx: index("family_members_politician_id_idx").on(table.politicianId),
  }),
);

export const assetDeclarations = pgTable(
  "asset_declarations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    politicianId: uuid("politician_id").notNull().references(() => politicians.id),
    totalAssetsInr: pgBigint("total_assets_inr", { mode: "number" }),
    movableAssetsInr: pgBigint("movable_assets_inr", { mode: "number" }),
    immovableAssetsInr: pgBigint("immovable_assets_inr", { mode: "number" }),
    disclosureYear: integer("disclosure_year"),
    notes: text("notes"),
  },
  (table) => ({
    politicianIdx: index("asset_declarations_politician_id_idx").on(table.politicianId),
  }),
);

export const liabilityDeclarations = pgTable(
  "liability_declarations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    politicianId: uuid("politician_id").notNull().references(() => politicians.id),
    totalLiabilitiesInr: pgBigint("total_liabilities_inr", { mode: "number" }),
    disclosureYear: integer("disclosure_year"),
    notes: text("notes"),
  },
  (table) => ({
    politicianIdx: index("liability_declarations_politician_id_idx").on(table.politicianId),
  }),
);

export const criminalCases = pgTable(
  "criminal_cases",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    politicianId: uuid("politician_id").notNull().references(() => politicians.id),
    candidacyId: uuid("candidacy_id").references(() => candidacies.id),
    title: text("title").notNull(),
    sections: text("sections"),
    summary: text("summary"),
    categoryTags: jsonb("category_tags").$type<string[]>().default([]).notNull(),
    declaredStatus: text("declared_status"),
    court: text("court"),
    caseNumber: text("case_number"),
    filingYear: integer("filing_year"),
    stage: text("stage"),
  },
  (table) => ({
    politicianIdx: index("criminal_cases_politician_id_idx").on(table.politicianId),
    candidacyIdx: index("criminal_cases_candidacy_id_idx").on(table.candidacyId),
  }),
);

export const criminalCaseSections = pgTable(
  "criminal_case_sections",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    criminalCaseId: uuid("criminal_case_id").notNull().references(() => criminalCases.id),
    sectionCode: text("section_code").notNull(),
    sectionLabel: text("section_label"),
    statute: text("statute"),
  },
  (table) => ({
    criminalCaseIdx: index("criminal_case_sections_case_id_idx").on(table.criminalCaseId),
  }),
);

export const caseStatusInferences = pgTable(
  "case_status_inferences",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    criminalCaseId: uuid("criminal_case_id").notNull().references(() => criminalCases.id),
    inferredStatus: text("inferred_status").notNull(),
    confidence: integer("confidence"),
    reviewStatus: reviewStatusEnum("review_status").default("pending").notNull(),
    lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
    reviewerNotes: text("reviewer_notes"),
  },
  (table) => ({
    criminalCaseIdx: index("case_status_inferences_case_id_idx").on(table.criminalCaseId),
  }),
);

export const newsArticles = pgTable("news_articles", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  publisher: text("publisher").notNull(),
  sourceUrl: text("source_url").notNull(),
  publicationDate: timestamp("publication_date", { withTimezone: true }),
  summary: text("summary"),
});

export const articleMentions = pgTable(
  "article_mentions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    articleId: uuid("article_id").notNull().references(() => newsArticles.id),
    entityType: entityTypeEnum("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    reasonLabel: text("reason_label"),
  },
  (table) => ({
    articleIdx: index("article_mentions_article_id_idx").on(table.articleId),
    entityIdx: index("article_mentions_entity_idx").on(table.entityType, table.entityId),
  }),
);

export const sourceRecords = pgTable("source_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  sourceKind: sourceKindEnum("source_kind").notNull(),
  sourceFamily: sourceFamilyEnum("source_family").notNull(),
  sourceLabel: text("source_label").notNull(),
  sourceUrl: text("source_url").notNull(),
  authority: text("authority"),
  coverageScope: text("coverage_scope"),
  primaryRank: integer("primary_rank"),
  refreshStrategy: refreshStrategyEnum("refresh_strategy").default("manual").notNull(),
  parserKey: varchar("parser_key", { length: 128 }),
  activityStatus: activityStatusEnum("activity_status").default("active").notNull(),
  canonicalKey: varchar("canonical_key", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sourceSnapshots = pgTable(
  "source_snapshots",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sourceRecordId: uuid("source_record_id").notNull().references(() => sourceRecords.id),
    fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull(),
    parserVersion: text("parser_version").notNull(),
    checksum: text("checksum").notNull(),
    rawPayload: jsonb("raw_payload"),
    reviewStatus: reviewStatusEnum("review_status").default("reviewed").notNull(),
  },
  (table) => ({
    sourceRecordIdx: index("source_snapshots_source_record_id_idx").on(table.sourceRecordId),
  }),
);

export const evidenceItems = pgTable(
  "evidence_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sourceRecordId: uuid("source_record_id").notNull().references(() => sourceRecords.id),
    snapshotId: uuid("snapshot_id").notNull().references(() => sourceSnapshots.id),
    sourceKind: sourceKindEnum("source_kind").notNull(),
    sourceUrl: text("source_url").notNull(),
    fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull(),
    publicationDate: timestamp("publication_date", { withTimezone: true }),
    rawLocator: text("raw_locator").notNull(),
    excerpt: text("excerpt").notNull(),
    extractedValue: text("extracted_value").notNull(),
    parserVersion: text("parser_version").notNull(),
    checksum: text("checksum").notNull(),
    notes: text("notes"),
  },
  (table) => ({
    snapshotIdx: index("evidence_items_snapshot_id_idx").on(table.snapshotId),
  }),
);

export const fieldProvenance = pgTable(
  "field_provenance",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    entityType: entityTypeEnum("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    fieldKey: text("field_key").notNull(),
    displayValue: text("display_value").notNull(),
    evidenceItemId: uuid("evidence_item_id").notNull().references(() => evidenceItems.id),
    snapshotId: uuid("snapshot_id").notNull().references(() => sourceSnapshots.id),
    confidence: integer("confidence").notNull(),
    reviewStatus: reviewStatusEnum("review_status").notNull(),
    inferred: boolean("inferred").default(false).notNull(),
  },
  (table) => ({
    entityFieldIdx: index("field_provenance_entity_field_idx").on(
      table.entityType,
      table.entityId,
      table.fieldKey,
    ),
    snapshotIdx: index("field_provenance_snapshot_id_idx").on(table.snapshotId),
  }),
);

export const searchDocuments = pgTable(
  "search_documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerType: entityTypeEnum("owner_type").notNull(),
    ownerId: uuid("owner_id").notNull(),
    documentType: text("document_type").notNull(),
    text: text("text").notNull(),
    tags: jsonb("tags").$type<string[]>().default([]).notNull(),
    embedding: vector("embedding", { dimensions: 1024 }),
  },
  (table) => ({
    ownerIdx: index("search_documents_owner_idx").on(table.ownerType, table.ownerId),
  }),
);

export const partyFinancialFilings = pgTable(
  "party_financial_filings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    partyId: uuid("party_id").notNull().references(() => parties.id),
    filingYear: integer("filing_year"),
    filingType: text("filing_type"),
    declaredIncomeInr: pgBigint("declared_income_inr", { mode: "number" }),
    declaredExpenditureInr: pgBigint("declared_expenditure_inr", { mode: "number" }),
    sourceDocumentUrl: text("source_document_url"),
    notes: text("notes"),
  },
  (table) => ({
    partyIdx: index("party_financial_filings_party_id_idx").on(table.partyId),
    filingYearIdx: index("party_financial_filings_filing_year_idx").on(table.filingYear),
  }),
);

export const partyLargeDonations = pgTable(
  "party_large_donations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    partyId: uuid("party_id").notNull().references(() => parties.id),
    donorName: text("donor_name").notNull(),
    amountInr: pgBigint("amount_inr", { mode: "number" }),
    donatedAt: timestamp("donated_at", { withTimezone: true }),
    route: text("route"),
    sourceDocumentUrl: text("source_document_url"),
    notes: text("notes"),
  },
  (table) => ({
    partyIdx: index("party_large_donations_party_id_idx").on(table.partyId),
  }),
);

export const electoralBondRecords = pgTable(
  "electoral_bond_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    partyId: uuid("party_id").notNull().references(() => parties.id),
    donorName: text("donor_name"),
    purchaser: text("purchaser"),
    amountInr: pgBigint("amount_inr", { mode: "number" }),
    redeemedAt: timestamp("redeemed_at", { withTimezone: true }),
    tranche: text("tranche"),
    crossMatchConfidence: integer("cross_match_confidence"),
    sourceDocumentUrl: text("source_document_url"),
    notes: text("notes"),
  },
  (table) => ({
    partyIdx: index("electoral_bond_records_party_id_idx").on(table.partyId),
  }),
);

export const ministerAssetDeclarations = pgTable(
  "minister_asset_declarations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    politicianId: uuid("politician_id").notNull().references(() => politicians.id),
    officeLabel: text("office_label").notNull(),
    declarationYear: integer("declaration_year"),
    totalAssetsInr: pgBigint("total_assets_inr", { mode: "number" }),
    sourceDocumentUrl: text("source_document_url"),
    notes: text("notes"),
  },
  (table) => ({
    politicianIdx: index("minister_asset_declarations_politician_id_idx").on(table.politicianId),
  }),
);

export const refreshRuns = pgTable("refresh_runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  scope: text("scope").notNull(),
  status: text("status").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  changedFields: integer("changed_fields").default(0).notNull(),
  reviewedFields: integer("reviewed_fields").default(0).notNull(),
  notes: text("notes"),
});

export const refreshEvents = pgTable(
  "refresh_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    refreshRunId: uuid("refresh_run_id").notNull().references(() => refreshRuns.id),
    level: text("level").notNull(),
    message: text("message").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    refreshRunIdx: index("refresh_events_refresh_run_id_idx").on(table.refreshRunId),
  }),
);

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  displayName: text("display_name").notNull(),
  role: text("role").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
