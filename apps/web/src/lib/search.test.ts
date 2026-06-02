import { describe, expect, it } from "vitest";
import { dataset } from "@/lib/fixtures";
import { searchEntities } from "@/lib/search";
import type {
  AffidavitDisclosureRecord,
  AppDataset,
  AuditValue,
  PoliticianRecord,
  ProvenanceLink,
} from "@/lib/types";

function source(label: string): ProvenanceLink {
  return {
    evidenceItemId: `${label}-evidence`,
    snapshotId: `${label}-snapshot`,
    confidence: 0.99,
    reviewStatus: "reviewed",
    label,
  };
}

function fact(value: string, label: string): AuditValue {
  return { value, sources: [source(label)] };
}

function testAffidavit(id: string): AffidavitDisclosureRecord {
  return {
    id: `${id}-affidavit`,
    electionId: "election-test",
    candidacyId: `${id}-candidacy`,
    title: fact("Synthetic affidavit", id),
    election: fact("Synthetic election", id),
    constituency: fact("Synthetic constituency", id),
    result: fact("Winner", id),
    declaredOn: fact("20 Apr 2026", id),
    declaredAssets: fact("Rs 1", id),
    declaredLiabilities: fact("Nil", id),
    declaredCases: fact("0 declared cases", id),
    education: fact("Graduate", id),
    profession: fact("Public service", id),
    spouseProfession: fact("Not applicable", id),
    age: fact("42", id),
    panStatus: fact("PAN given", id),
    notes: fact("Synthetic affidavit", id),
    affidavitUrl: fact("https://example.com", id),
  };
}

function testPolitician(overrides: Partial<PoliticianRecord>): PoliticianRecord {
  const label = overrides.id ?? "test-politician";

  return {
    id: "test-politician",
    slug: "test-politician",
    entityType: "politician",
    status: "active",
    firstSeenAt: fact("20 Apr 2026", label),
    lastSeenAt: fact("20 Apr 2026", label),
    name: fact("Test Politician", label),
    currentRole: fact("Member of Parliament", label),
    overview: fact("Synthetic profile for tests", label),
    chamber: fact("Lok Sabha", label),
    constituency: fact("Test Constituency", label),
    partyId: "party-test",
    party: fact("Test Party", label),
    stateId: "state-test",
    state: fact("Test State", label),
    declaredAssets: fact("Rs 1", label),
    declaredLiabilities: fact("Nil", label),
    declaredCases: fact("0 declared cases", label),
    age: fact("42", label),
    education: fact("Graduate", label),
    profession: fact("Public service", label),
    spouseProfession: fact("Not applicable", label),
    panStatus: fact("PAN given", label),
    lastRefreshed: fact("20 Apr 2026", label),
    sourceChecked: fact("Synthetic", label),
    verificationConfidence: fact("99%", label),
    reviewPending: fact("0", label),
    aliases: [],
    officeHistory: [],
    partyHistory: [],
    familyMembers: [],
    assetBreakdown: {
      total: fact("Rs 1", label),
      liabilities: fact("Nil", label),
    },
    criminalCases: [],
    caseStatusInferences: [],
    newsMentions: [],
    sourceHistory: [],
    candidacies: [],
    affidavitDisclosures: [testAffidavit(label)],
    declaredAssetsTotalInr: 1,
    declaredLiabilitiesTotalInr: 0,
    declaredCasesCount: 0,
    ...overrides,
  };
}

describe("searchEntities", () => {
  it("finds exact politicians by name", () => {
    const results = searchEntities("Rahul Gandhi", { type: "politician" });

    expect(results[0]?.title).toBe("Rahul Gandhi");
    expect(results[0]?.reasons[0]?.label).toBeDefined();
  });

  it("maps structured semantic categories for scam-like queries", () => {
    const results = searchEntities("scam", { type: "politician" });

    expect(results.some((item) => item.title === "Rahul Gandhi")).toBe(true);
    const rahul = results.find((item) => item.title === "Rahul Gandhi");
    expect(rahul?.reasons.some((reason) => reason.label === "declared criminal section")).toBe(
      true,
    );
  });

  it("ignores news-only sensitive matches when there is no structured case evidence", () => {
    const structuredCase = testPolitician({
      id: "structured-case",
      slug: "structured-case",
      name: fact("Structured Case", "structured"),
      declaredCases: fact("1 declared case", "structured"),
      criminalCases: [
        {
          id: "structured-case-entry",
          title: fact("Structured sexual offence case", "structured"),
          status: fact("Pending", "structured"),
          sections: fact("Section 376", "structured"),
          summary: fact("Synthetic test case", "structured"),
          categoryTags: ["sexual offence"],
        },
      ],
      declaredCasesCount: 1,
    });

    const newsOnly = testPolitician({
      id: "news-only",
      slug: "news-only",
      name: fact("News Only", "news-only"),
      newsMentions: [
        {
          id: "news-only-mention",
          title: fact("News item", "news-only"),
          publisher: fact("Test publisher", "news-only"),
          publishedAt: fact("1 Jan 2026", "news-only"),
          summary: fact("Synthetic article mentions rape in free text only.", "news-only"),
          link: "https://example.com",
          reasonLabel: "news mention",
        },
      ],
    });

    const syntheticDataset: AppDataset = {
      ...dataset,
      politicians: [...dataset.politicians, structuredCase, newsOnly],
      searchDocuments: [
        ...dataset.searchDocuments,
        {
          id: "structured-case-doc",
          ownerType: "politician",
          ownerId: "structured-case",
          documentType: "case",
          text: "structured case sexual offence rape section 376",
          tags: ["sexual offence"],
          reasonLabel: "declared criminal section",
          evidenceIds: [],
          weight: 30,
        },
        {
          id: "news-only-doc",
          ownerType: "politician",
          ownerId: "news-only",
          documentType: "news",
          text: "news only rape allegation text",
          tags: ["sexual offence"],
          reasonLabel: "news mention",
          evidenceIds: [],
          weight: 40,
        },
      ],
    };

    const results = searchEntities("rape", { type: "politician" }, syntheticDataset);

    expect(results.map((item) => item.title)).toContain("Structured Case");
    expect(results.map((item) => item.title)).not.toContain("News Only");
  });

  it("lets non-case semantic matches boost ranking when the entity also has a structured case match", () => {
    const boosted = testPolitician({
      id: "boosted",
      slug: "boosted",
      name: fact("Boosted Entity", "boosted"),
      declaredCases: fact("1 declared case", "boosted"),
      criminalCases: [
        {
          id: "boosted-case",
          title: fact("Boosted case", "boosted"),
          status: fact("Pending", "boosted"),
          sections: fact("Section 376", "boosted"),
          summary: fact("Boosted summary", "boosted"),
          categoryTags: ["sexual offence"],
        },
      ],
      declaredCasesCount: 1,
    });

    const baseline = testPolitician({
      id: "baseline",
      slug: "baseline",
      name: fact("Baseline Entity", "baseline"),
      declaredCases: fact("1 declared case", "baseline"),
      criminalCases: [
        {
          id: "baseline-case",
          title: fact("Baseline case", "baseline"),
          status: fact("Pending", "baseline"),
          sections: fact("Section 376", "baseline"),
          summary: fact("Baseline summary", "baseline"),
          categoryTags: ["sexual offence"],
        },
      ],
      declaredCasesCount: 1,
    });

    const syntheticDataset: AppDataset = {
      ...dataset,
      politicians: [...dataset.politicians, boosted, baseline],
      searchDocuments: [
        ...dataset.searchDocuments,
        {
          id: "boosted-case-doc",
          ownerType: "politician",
          ownerId: "boosted",
          documentType: "case",
          text: "boosted entity rape sexual offence",
          tags: ["sexual offence"],
          reasonLabel: "declared criminal section",
          evidenceIds: [],
          weight: 10,
        },
        {
          id: "boosted-asset-doc",
          ownerType: "politician",
          ownerId: "boosted",
          documentType: "asset",
          text: "boosted entity related structured tag",
          tags: ["sexual offence"],
          reasonLabel: "asset declaration",
          evidenceIds: [],
          weight: 20,
        },
        {
          id: "baseline-case-doc",
          ownerType: "politician",
          ownerId: "baseline",
          documentType: "case",
          text: "baseline entity rape sexual offence",
          tags: ["sexual offence"],
          reasonLabel: "declared criminal section",
          evidenceIds: [],
          weight: 10,
        },
      ],
    };

    const results = searchEntities("rape", { type: "politician" }, syntheticDataset);

    expect(results[0]?.title).toBe("Boosted Entity");
    expect(results[0]?.reasons.some((reason) => reason.label === "asset declaration")).toBe(
      true,
    );
  });

  it("respects type filters for empty queries", () => {
    const partyResults = searchEntities("", { type: "party" });
    const stateResults = searchEntities("", { type: "state" });
    const electionResults = searchEntities("", { type: "election" });

    expect(partyResults.every((result) => result.ownerType === "party")).toBe(true);
    expect(stateResults.every((result) => result.ownerType === "state")).toBe(true);
    expect(electionResults.every((result) => result.ownerType === "election")).toBe(true);
  });

  it("filters inactive people explicitly", () => {
    const results = searchEntities("", { type: "politician", status: "inactive" });

    expect(results.length).toBeGreaterThan(0);
    expect(results.every((result) => result.title === "Smriti Irani")).toBe(true);
  });

  it("filters winner candidacies", () => {
    const results = searchEntities("", { type: "candidacy", winner: "yes" });

    expect(results.length).toBeGreaterThan(0);
    expect(results.every((result) => result.ownerType === "candidacy")).toBe(true);
    expect(results.some((result) => result.title.includes("Smriti Irani"))).toBe(false);
  });
});
