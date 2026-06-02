import { dataset } from "@/lib/fixtures";
import type {
  AppDataset,
  CandidacyRecord,
  ElectionRecord,
  EntityType,
  PartyRecord,
  PoliticianRecord,
  SearchDocument,
  SearchFilters,
  SearchResult,
  StateRecord,
} from "@/lib/types";

type DatasetOwner =
  | PoliticianRecord
  | PartyRecord
  | StateRecord
  | ElectionRecord
  | CandidacyRecord;

type SearchLookup = {
  politicianById: Map<string, PoliticianRecord>;
  partyById: Map<string, PartyRecord>;
  stateById: Map<string, StateRecord>;
  electionById: Map<string, ElectionRecord>;
  candidacyById: Map<string, CandidacyRecord>;
  evidenceById: Map<string, AppDataset["evidenceItems"][number]>;
};

const semanticCategoryMap: Record<string, string[]> = {
  rape: ["sexual offence"],
  rapist: ["sexual offence"],
  murder: ["homicide", "violent crime"],
  corruption: ["corruption", "breach of trust", "cheating"],
  scam: ["cheating", "breach of trust", "property"],
  defamation: ["defamation"],
  hate: ["religious speech", "public order", "enmity"],
  enmity: ["enmity", "religious speech", "public order"],
};

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function tokenize(text: string) {
  return normalize(text).split(" ").filter(Boolean);
}

function createSearchLookup(datasetInput: AppDataset): SearchLookup {
  return {
    politicianById: new Map(datasetInput.politicians.map((item) => [item.id, item])),
    partyById: new Map(datasetInput.parties.map((item) => [item.id, item])),
    stateById: new Map(datasetInput.states.map((item) => [item.id, item])),
    electionById: new Map(datasetInput.elections.map((item) => [item.id, item])),
    candidacyById: new Map(datasetInput.candidacies.map((item) => [item.id, item])),
    evidenceById: new Map(datasetInput.evidenceItems.map((item) => [item.id, item])),
  };
}

function resolveOwner(
  lookup: SearchLookup,
  ownerType: EntityType,
  ownerId: string,
): DatasetOwner | undefined {
  if (ownerType === "politician") {
    return lookup.politicianById.get(ownerId);
  }
  if (ownerType === "party") {
    return lookup.partyById.get(ownerId);
  }
  if (ownerType === "state") {
    return lookup.stateById.get(ownerId);
  }
  if (ownerType === "election") {
    return lookup.electionById.get(ownerId);
  }
  return lookup.candidacyById.get(ownerId);
}

function ownerHref(owner: DatasetOwner) {
  if (owner.entityType === "politician") {
    return `/politicians/${owner.slug}`;
  }
  if (owner.entityType === "party") {
    return `/parties/${owner.slug}`;
  }
  if (owner.entityType === "state") {
    return `/states/${owner.slug}`;
  }
  if (owner.entityType === "election") {
    return `/elections/${owner.slug}`;
  }
  return `/candidacies/${owner.id}`;
}

function ownerSummary(owner: DatasetOwner) {
  if (owner.entityType === "politician") {
    return `${owner.currentRole.value} | ${owner.party.value}`;
  }
  if (owner.entityType === "party") {
    return owner.summary.value;
  }
  if (owner.entityType === "state") {
    return owner.summary.value;
  }
  if (owner.entityType === "election") {
    return `${owner.body.value} | ${owner.candidateCount.value}`;
  }
  return `${owner.result.value} | ${owner.party.value}`;
}

function ownerMetrics(owner: DatasetOwner, lookup: SearchLookup) {
  if (owner.entityType === "politician") {
    return [owner.status, owner.state.value, owner.declaredAssets.value, owner.declaredCases.value];
  }
  if (owner.entityType === "party") {
    return [owner.coverage.value, owner.trackedLeaders.value, owner.financeSummary.electoralBondReceipts.value];
  }
  if (owner.entityType === "state") {
    return [owner.coverage.value, owner.trackedRepresentatives.value];
  }
  if (owner.entityType === "election") {
    return [owner.year.value, owner.body.value, owner.candidateCount.value, owner.recontestingCount.value];
  }

  const politician = lookup.politicianById.get(owner.politicianId);

  return [
    politician?.status ?? "active",
    owner.constituency.value,
    owner.winner.value === "Yes" ? "winner" : "not winner",
    owner.declaredCases.value,
  ];
}

function ownerOverview(owner: DatasetOwner) {
  if (owner.entityType === "politician") {
    return owner.overview;
  }
  return owner.summary;
}

function reasonSummary(document: SearchDocument, owner: DatasetOwner) {
  if (
    (owner.entityType === "politician" || owner.entityType === "candidacy") &&
    document.documentType === "case"
  ) {
    const caseRecord =
      owner.entityType === "politician"
        ? owner.criminalCases[0]
        : owner.criminalDisclosures[0];
    return caseRecord ? caseRecord.sections.value : "Affidavit-backed criminal section match.";
  }

  if (document.documentType === "asset") {
    if (owner.entityType === "candidacy") {
      return `${owner.declaredAssets.value} declared assets`;
    }
    if (owner.entityType === "politician") {
      return `${owner.declaredAssets.value} declared assets`;
    }
  }

  if (document.documentType === "education") {
    if (owner.entityType === "politician") {
      return owner.education.value;
    }
    if (owner.entityType === "candidacy") {
      return owner.education.value;
    }
  }

  if (document.documentType === "party_finance") {
    if (owner.entityType === "party") {
      return owner.financeSummary.declaredIncome.value;
    }
  }

  if (document.documentType === "bond_transaction") {
    if (owner.entityType === "party") {
      return owner.financeSummary.electoralBondReceipts.value;
    }
  }

  if (document.documentType === "news") {
    return "Timeline article metadata attached to the entity.";
  }

  return ownerSummary(owner);
}

function matchedSources(lookup: SearchLookup, evidenceIds: string[]) {
  return evidenceIds
    .map((evidenceId) => {
      const item = lookup.evidenceById.get(evidenceId);
      if (!item) {
        return null;
      }

      return {
        evidenceItemId: item.id,
        snapshotId: item.snapshotId,
        confidence: 0.98,
        reviewStatus: item.reviewStatus,
        label: item.sourceLabel,
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
}

function ownerText(owner: DatasetOwner) {
  if (owner.entityType === "politician") {
    return `${owner.name.value} ${owner.currentRole.value} ${owner.constituency.value} ${owner.party.value}`;
  }
  if (owner.entityType === "party") {
    return `${owner.name.value} ${owner.trackedLeaders.value} ${owner.summary.value}`;
  }
  if (owner.entityType === "state") {
    return `${owner.name.value} ${owner.summary.value} ${owner.trackedRepresentatives.value}`;
  }
  if (owner.entityType === "election") {
    return `${owner.name.value} ${owner.summary.value} ${owner.body.value}`;
  }
  return `${owner.name.value} ${owner.constituency.value} ${owner.party.value} ${owner.result.value}`;
}

function ownerYear(owner: DatasetOwner) {
  if (owner.entityType === "election") {
    return owner.year.value;
  }
  if (owner.entityType === "candidacy") {
    return owner.election.value;
  }
  return "";
}

function matchesBody(owner: DatasetOwner, body: string, lookup: SearchLookup) {
  const normalizedBody = normalize(body);
  if (!normalizedBody) {
    return true;
  }

  if (owner.entityType === "politician") {
    return normalize(owner.chamber.value).includes(normalizedBody);
  }
  if (owner.entityType === "election") {
    return normalize(owner.body.value).includes(normalizedBody);
  }
  if (owner.entityType === "candidacy") {
    const election = lookup.electionById.get(owner.electionId);
    return normalize(election?.body.value ?? owner.election.value).includes(normalizedBody);
  }

  return false;
}

function matchesWinnerFilter(owner: DatasetOwner, winner: SearchFilters["winner"], lookup: SearchLookup) {
  if (!winner || winner === "all") {
    return true;
  }

  const expected = winner === "yes" ? "Yes" : "No";

  if (owner.entityType === "candidacy") {
    return owner.winner.value === expected;
  }

  if (owner.entityType === "politician") {
    return owner.candidacies.some((candidacyId) => {
      const candidacy = lookup.candidacyById.get(candidacyId);
      return candidacy?.winner.value === expected;
    });
  }

  return false;
}

function matchesRecontestingFilter(
  owner: DatasetOwner,
  recontesting: SearchFilters["recontesting"],
  lookup: SearchLookup,
) {
  if (!recontesting || recontesting === "all") {
    return true;
  }

  const expected = recontesting === "yes" ? "Yes" : "No";

  if (owner.entityType === "candidacy") {
    return owner.reContesting.value === expected;
  }

  if (owner.entityType === "politician") {
    return owner.candidacies.some((candidacyId) => {
      const candidacy = lookup.candidacyById.get(candidacyId);
      return candidacy?.reContesting.value === expected;
    });
  }

  if (owner.entityType === "election") {
    const hasRecontesting =
      owner.recontestingCount.value !== "0 marked as re-contesting in current seed";
    return expected === "Yes" ? hasRecontesting : !hasRecontesting;
  }

  return false;
}

function matchesStatus(owner: DatasetOwner, status: SearchFilters["status"], lookup: SearchLookup) {
  if (!status || status === "all") {
    return true;
  }

  if (owner.entityType === "politician" || owner.entityType === "party") {
    return owner.status === status;
  }

  if (owner.entityType === "candidacy") {
    return lookup.politicianById.get(owner.politicianId)?.status === status;
  }

  return true;
}

function matchesYear(owner: DatasetOwner, year: string) {
  if (!year) {
    return true;
  }

  return normalize(ownerYear(owner)).includes(normalize(year));
}

function matchesFilters(owner: DatasetOwner, filters: SearchFilters | undefined, lookup: SearchLookup) {
  if (filters?.type && filters.type !== "all" && owner.entityType !== filters.type) {
    return false;
  }

  if (!matchesStatus(owner, filters?.status, lookup)) {
    return false;
  }

  if (!matchesBody(owner, filters?.body ?? "", lookup)) {
    return false;
  }

  if (!matchesWinnerFilter(owner, filters?.winner, lookup)) {
    return false;
  }

  if (!matchesRecontestingFilter(owner, filters?.recontesting, lookup)) {
    return false;
  }

  if (!matchesYear(owner, filters?.year ?? "")) {
    return false;
  }

  if (filters?.election) {
    if (owner.entityType === "election" && owner.id !== filters.election) {
      return false;
    }
    if (owner.entityType === "candidacy" && owner.electionId !== filters.election) {
      return false;
    }
  }

  if (filters?.party) {
    if (owner.entityType === "politician" && owner.partyId !== filters.party) {
      return false;
    }
    if (owner.entityType === "candidacy" && owner.partyId !== filters.party) {
      return false;
    }
    if (owner.entityType === "party" && owner.id !== filters.party) {
      return false;
    }
  }

  if (filters?.state) {
    if (owner.entityType === "politician" && owner.stateId !== filters.state) {
      return false;
    }
    if (owner.entityType === "candidacy" && owner.stateId !== filters.state) {
      return false;
    }
    if (owner.entityType === "state" && owner.id !== filters.state) {
      return false;
    }
    if (owner.entityType === "election" && owner.stateId && owner.stateId !== filters.state) {
      return false;
    }
  }

  return true;
}

export function searchEntities(
  query: string,
  filters?: SearchFilters,
  datasetInput: AppDataset = dataset,
): SearchResult[] {
  const lookup = createSearchLookup(datasetInput);
  const trimmed = query.trim();
  const tokens = tokenize(trimmed);
  const semanticTags = tokens.flatMap((token) => semanticCategoryMap[token] ?? []);
  const usesSensitiveSemanticSearch = semanticTags.length > 0;
  const scores = new Map<
    string,
    {
      ownerType: EntityType;
      ownerId: string;
      score: number;
      documents: SearchDocument[];
      structuredCaseMatch: boolean;
    }
  >();

  for (const document of datasetInput.searchDocuments) {
    const owner = resolveOwner(lookup, document.ownerType, document.ownerId);
    if (!owner) {
      continue;
    }

    const text = normalize(document.text);
    let score = 0;
    const exactOwnerTokens = tokenize(ownerText(owner));

    for (const token of tokens) {
      if (text.includes(token)) {
        score += document.weight;
      }

      if (exactOwnerTokens.includes(token)) {
        score += 8;
      }
    }

    if (semanticTags.length > 0 && document.tags.some((tag) => semanticTags.includes(tag))) {
      if (document.documentType === "case") {
        score += document.weight + 10;
      } else {
        score += document.weight;
      }
    }

    if (score === 0 && trimmed.length === 0) {
      continue;
    }

    const key = `${document.ownerType}:${document.ownerId}`;
    const current = scores.get(key) ?? {
      ownerType: document.ownerType,
      ownerId: document.ownerId,
      score: 0,
      documents: [],
      structuredCaseMatch: false,
    };

    current.score += score;
    if (score > 0) {
      current.documents.push(document);
    }
    if (document.documentType === "case" && score > 0) {
      current.structuredCaseMatch = true;
    }
    scores.set(key, current);
  }

  const results = Array.from(scores.values())
    .filter((entry) => entry.score > 0)
    .filter((entry) => {
      const owner = resolveOwner(lookup, entry.ownerType, entry.ownerId);
      if (!owner) {
        return false;
      }

      if (!matchesFilters(owner, filters, lookup)) {
        return false;
      }

      if (usesSensitiveSemanticSearch && !entry.structuredCaseMatch) {
        return false;
      }

      return true;
    })
    .map((entry) => {
      const owner = resolveOwner(lookup, entry.ownerType, entry.ownerId);
      if (!owner) {
        return null;
      }

      const distinctDocuments = entry.documents
        .sort((left, right) => right.weight - left.weight)
        .slice(0, 3);

      return {
        id: entry.ownerId,
        ownerType: entry.ownerType,
        slug: owner.slug,
        title: owner.name.value,
        summary: ownerSummary(owner),
        href: ownerHref(owner),
        score: entry.score,
        reasons: distinctDocuments.map((document) => ({
          label: document.reasonLabel,
          summary: reasonSummary(document, owner),
          sources: matchedSources(lookup, document.evidenceIds),
        })),
        metrics: ownerMetrics(owner, lookup),
      } satisfies SearchResult;
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .sort((left, right) => right.score - left.score);

  if (trimmed.length === 0) {
    const shouldRespectFilters =
      Boolean(filters?.party || filters?.state || filters?.election || filters?.year || filters?.body) ||
      Boolean(filters?.status && filters.status !== "all") ||
      Boolean(filters?.winner && filters.winner !== "all") ||
      Boolean(filters?.recontesting && filters.recontesting !== "all") ||
      Boolean(filters?.type && filters.type !== "all");

    const allOwners: DatasetOwner[] = [
      ...datasetInput.politicians,
      ...datasetInput.parties,
      ...datasetInput.states,
      ...datasetInput.elections,
      ...datasetInput.candidacies,
    ];

    const owners: DatasetOwner[] = shouldRespectFilters
      ? allOwners.filter((owner) => matchesFilters(owner, filters, lookup))
      : datasetInput.politicians.filter((owner) => owner.status === "active");

    return owners.map((owner) => ({
      id: owner.id,
      ownerType: owner.entityType,
      slug: owner.slug,
      title: owner.name.value,
      summary: ownerSummary(owner),
      href: ownerHref(owner),
      score: 1,
      reasons: [
        {
          label: "seeded profile",
          summary: ownerOverview(owner).value,
          sources: ownerOverview(owner).sources,
        },
      ],
      metrics: ownerMetrics(owner, lookup),
    }));
  }

  return results;
}

export { semanticCategoryMap };
