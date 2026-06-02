import { dataset } from "@/lib/fixtures";
import { searchEntities } from "@/lib/search";
import { buildSourceRefreshRecipe } from "@/lib/source-ops";
import type {
  CandidacyRecord,
  LifecycleStatus,
  PoliticianRecord,
  SearchFilters,
} from "@/lib/types";

const politicianById = new Map(dataset.politicians.map((record) => [record.id, record]));
const politicianBySlug = new Map(dataset.politicians.map((record) => [record.slug, record]));
const partyById = new Map(dataset.parties.map((record) => [record.id, record]));
const partyBySlug = new Map(dataset.parties.map((record) => [record.slug, record]));
const stateById = new Map(dataset.states.map((record) => [record.id, record]));
const stateBySlug = new Map(dataset.states.map((record) => [record.slug, record]));
const electionById = new Map(dataset.elections.map((record) => [record.id, record]));
const electionBySlug = new Map(dataset.elections.map((record) => [record.slug, record]));
const candidacyById = new Map(dataset.candidacies.map((record) => [record.id, record]));
const candidacyBySlug = new Map(dataset.candidacies.map((record) => [record.slug, record]));
const constituencyById = new Map(dataset.constituencies.map((record) => [record.id, record]));
const snapshotById = new Map(dataset.sourceSnapshots.map((record) => [record.id, record]));
const trackedSourceById = new Map(dataset.trackedSources.map((record) => [record.id, record]));
const trackedSourceBySlug = new Map(dataset.trackedSources.map((record) => [record.slug, record]));

function isDefined<T>(value: T | undefined): value is T {
  return value !== undefined;
}

function comparePoliticians(left: PoliticianRecord, right: PoliticianRecord) {
  if (left.status !== right.status) {
    return left.status === "active" ? -1 : 1;
  }

  return left.name.value.localeCompare(right.name.value);
}

function compareCandidacies(left: CandidacyRecord, right: CandidacyRecord) {
  return left.name.value.localeCompare(right.name.value);
}

function activeStatusCount(status: LifecycleStatus) {
  return dataset.politicians.filter((politician) => politician.status === status).length;
}

function resolvePoliticians(ids: string[]) {
  return ids.map((id) => politicianById.get(id)).filter(isDefined).sort(comparePoliticians);
}

function resolveParties(ids: string[]) {
  return ids
    .map((id) => partyById.get(id))
    .filter(isDefined)
    .sort((left, right) => left.name.value.localeCompare(right.name.value));
}

function resolveElections(ids: string[]) {
  return ids
    .map((id) => electionById.get(id))
    .filter(isDefined)
    .sort((left, right) => right.year.value.localeCompare(left.year.value));
}

function resolveCandidacies(ids: string[]) {
  return ids.map((id) => candidacyById.get(id)).filter(isDefined).sort(compareCandidacies);
}

export function getDataset() {
  return dataset;
}

export function getChromeStats() {
  return {
    politicians: dataset.politicians.length,
    activePoliticians: activeStatusCount("active"),
    inactivePoliticians: activeStatusCount("inactive"),
    parties: dataset.parties.length,
    states: dataset.states.length,
    elections: dataset.elections.length,
    candidacies: dataset.candidacies.length,
    snapshots: dataset.sourceSnapshots.length,
    sources: dataset.trackedSources.length,
  };
}

export function getDrawerData() {
  return {
    evidenceItems: dataset.evidenceItems,
    snapshots: dataset.sourceSnapshots,
  };
}

export function getHomepageData() {
  return {
    stats: getChromeStats(),
    politicians: dataset.politicians
      .filter((politician) => politician.status === "active")
      .slice(0, 12),
    inactivePoliticians: dataset.politicians.filter((politician) => politician.status === "inactive"),
    elections: dataset.elections,
    trackedSources: dataset.trackedSources,
    parties: dataset.parties,
    states: dataset.states,
    refreshRuns: dataset.refreshRuns,
    snapshots: dataset.sourceSnapshots,
  };
}

export function getSearchPageData(filters: SearchFilters) {
  return {
    results: searchEntities(filters.q ?? "", filters),
    parties: dataset.parties,
    states: dataset.states,
    elections: dataset.elections,
    query: filters.q ?? "",
    selectedParty: filters.party ?? "",
    selectedState: filters.state ?? "",
    selectedType: filters.type ?? "all",
    selectedStatus: filters.status ?? "all",
    selectedElection: filters.election ?? "",
    selectedYear: filters.year ?? "",
    selectedBody: filters.body ?? "",
    selectedWinner: filters.winner ?? "all",
    selectedRecontesting: filters.recontesting ?? "all",
  };
}

export function getPoliticianPageData(slug: string) {
  const politician = politicianBySlug.get(slug);
  if (!politician) {
    return null;
  }

  return {
    politician,
    party: partyById.get(politician.partyId),
    state: stateById.get(politician.stateId),
    candidacies: resolveCandidacies(politician.candidacies),
    relatedElections: resolveElections(
      politician.candidacies
        .map((candidacyId) => candidacyById.get(candidacyId)?.electionId)
        .filter(isDefined),
    ),
  };
}

export function getPartyPageData(slug: string) {
  const party = partyBySlug.get(slug);
  if (!party) {
    return null;
  }

  return {
    party,
    politicians: resolvePoliticians(party.politicians),
    elections: resolveElections(party.electionIds),
    filings: dataset.partyFinancialFilings.filter((filing) => filing.partyId === party.id),
    donations: dataset.partyLargeDonations.filter((donation) => donation.partyId === party.id),
    bonds: dataset.electoralBondRecords.filter((record) => record.partyId === party.id),
  };
}

export function getPartyFinancePageData(slug: string) {
  const base = getPartyPageData(slug);
  if (!base) {
    return null;
  }

  return base;
}

export function getStatePageData(slug: string) {
  const state = stateBySlug.get(slug);
  if (!state) {
    return null;
  }

  return {
    state,
    politicians: resolvePoliticians(state.politicians),
    parties: resolveParties(state.parties),
    elections: resolveElections(state.electionIds),
  };
}

export function getElectionsPageData() {
  return {
    elections: [...dataset.elections].sort((left, right) =>
      `${right.year.value}-${right.name.value}`.localeCompare(`${left.year.value}-${left.name.value}`),
    ),
  };
}

export function getElectionPageData(slug: string) {
  const election = electionBySlug.get(slug);
  if (!election) {
    return null;
  }

  const candidacies = resolveCandidacies(election.candidateIds);

  return {
    election,
    candidates: candidacies,
    winners: candidacies.filter((record) => record.winner.value === "Yes"),
    recontesting: candidacies.filter((record) => record.reContesting.value === "Yes"),
    trackedSources: election.trackedSourceIds
      .map((sourceId) => trackedSourceById.get(sourceId))
      .filter(isDefined),
    state: election.stateId ? stateById.get(election.stateId) : null,
  };
}

export function getElectionCandidateListPageData(
  slug: string,
  mode: "all" | "winners" | "recontesting",
) {
  const data = getElectionPageData(slug);
  if (!data) {
    return null;
  }

  const candidates =
    mode === "winners"
      ? data.winners
      : mode === "recontesting"
        ? data.recontesting
        : data.candidates;

  return {
    election: data.election,
    candidates,
    mode,
  };
}

export function getCandidacyPageData(id: string) {
  const candidacy = candidacyById.get(id) ?? candidacyBySlug.get(id);
  if (!candidacy) {
    return null;
  }

  return {
    candidacy,
    politician: politicianById.get(candidacy.politicianId),
    party: partyById.get(candidacy.partyId),
    state: stateById.get(candidacy.stateId),
    election: electionById.get(candidacy.electionId),
    constituency: constituencyById.get(candidacy.constituencyId),
  };
}

export function getArchivePeoplePageData() {
  return {
    politicians: dataset.politicians
      .filter((politician) => politician.status === "inactive")
      .sort(comparePoliticians),
  };
}

export function getBondsPageData() {
  return {
    records: dataset.electoralBondRecords.map((record) => ({
      ...record,
      party: partyById.get(record.partyId),
    })),
  };
}

export function getMinisterAssetsPageData() {
  return {
    records: dataset.ministerAssetDeclarations.map((record) => ({
      ...record,
      politician: politicianById.get(record.politicianId),
    })),
  };
}

export function getSnapshotPageData(snapshotId: string) {
  const snapshot = snapshotById.get(snapshotId);
  if (!snapshot) {
    return null;
  }

  return {
    snapshot,
    evidenceItems: dataset.evidenceItems.filter((item) => item.snapshotId === snapshotId),
  };
}

export function getSourceRegistryPageData() {
  return {
    sources: dataset.trackedSources,
  };
}

export function getSourceRegistryDetailPageData(slug: string) {
  const source = trackedSourceBySlug.get(slug);
  if (!source) {
    return null;
  }

  return {
    source,
    upstream: source.mirrorOf ? trackedSourceById.get(source.mirrorOf) ?? null : null,
    linkedSnapshots: source.linkedSnapshotIds
      .map((snapshotId) => snapshotById.get(snapshotId))
      .filter(isDefined),
    linkedElections: dataset.elections.filter((election) => election.trackedSourceIds.includes(source.id)),
    refreshRecipe: buildSourceRefreshRecipe(source),
  };
}

export function getAdminPageData() {
  return {
    importRuns: dataset.importRuns,
    refreshRuns: dataset.refreshRuns,
    parserIssues: dataset.parserIssues,
    mergeCandidates: dataset.mergeCandidates,
    trackedSources: dataset.trackedSources,
    elections: dataset.elections,
    activeCount: activeStatusCount("active"),
    inactiveCount: activeStatusCount("inactive"),
  };
}

export function getAdminActionTargets() {
  const firstPolitician = dataset.politicians[0];
  const firstState = dataset.states[0];
  const firstParty = dataset.parties[0];
  const firstElection = dataset.elections[0];
  const firstSource = dataset.trackedSources[0];
  const firstMergeCandidate = dataset.mergeCandidates[0];
  const firstNewsEvidence =
    dataset.evidenceItems.find((item) => item.sourceKind === "news_article") ?? dataset.evidenceItems[0];
  const firstCriminalCase = dataset.politicians
    .flatMap((politician) => politician.criminalCases)
    .find((record) => record.id);

  return {
    politician: firstPolitician
      ? { slug: firstPolitician.slug, label: firstPolitician.name.value }
      : null,
    state: firstState ? { slug: firstState.slug, label: firstState.name.value } : null,
    party: firstParty ? { slug: firstParty.slug, label: firstParty.name.value } : null,
    election: firstElection ? { slug: firstElection.slug, label: firstElection.name.value } : null,
    source: firstSource ? { slug: firstSource.slug, label: firstSource.name.value } : null,
    mergeCandidate: firstMergeCandidate
      ? {
          id: firstMergeCandidate.id,
          label: `${firstMergeCandidate.primaryLabel} <- ${firstMergeCandidate.duplicateLabel}`,
        }
      : null,
    evidence: firstNewsEvidence
      ? { id: firstNewsEvidence.id, label: firstNewsEvidence.sourceLabel }
      : null,
    criminalCase: firstCriminalCase
      ? { id: firstCriminalCase.id, label: firstCriminalCase.title.value }
      : null,
  };
}
