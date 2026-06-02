import { describe, expect, it } from "vitest";
import { dataset } from "@/lib/fixtures";

describe("seeded party data", () => {
  it("has finance, donor, bond, and search rows for every party", () => {
    for (const party of dataset.parties) {
      expect(
        dataset.partyFinancialFilings.some((filing) => filing.partyId === party.id),
        `${party.id} is missing a financial filing row`,
      ).toBe(true);
      expect(
        dataset.partyLargeDonations.some((donation) => donation.partyId === party.id),
        `${party.id} is missing a donor row`,
      ).toBe(true);
      expect(
        dataset.electoralBondRecords.some((record) => record.partyId === party.id),
        `${party.id} is missing an electoral-bond row`,
      ).toBe(true);
      expect(
        dataset.searchDocuments.some((document) => document.ownerType === "party" && document.ownerId === party.id),
        `${party.id} is missing a party search document`,
      ).toBe(true);
    }
  });

  it("seeds current parliamentary roster members as source-backed profiles", () => {
    const bjp = dataset.parties.find((party) => party.id === "party-bjp");
    const inc = dataset.parties.find((party) => party.id === "party-inc");
    const rosterProfile = dataset.politicians.find(
      (politician) => politician.slug === "shri-brijmohan-agrawal-ls-5677",
    );

    expect(dataset.politicians.length).toBeGreaterThanOrEqual(785);
    expect(bjp?.politicians.length).toBeGreaterThan(300);
    expect(inc?.politicians.length).toBeGreaterThan(120);
    expect(rosterProfile?.partyId).toBe("party-bjp");
    expect(rosterProfile?.sourceChecked.value).toContain("Digital Sansad Lok Sabha roster");
  });

  it("keeps generated roster relationships resolvable", () => {
    const politicianIds = new Set(dataset.politicians.map((politician) => politician.id));
    const partyIds = new Set(dataset.parties.map((party) => party.id));

    for (const politician of dataset.politicians) {
      expect(partyIds.has(politician.partyId), `${politician.id} has missing party`).toBe(true);
    }

    for (const party of dataset.parties) {
      for (const politicianId of party.politicians) {
        expect(politicianIds.has(politicianId), `${party.id} references missing politician ${politicianId}`).toBe(true);
      }
    }
  });
});
