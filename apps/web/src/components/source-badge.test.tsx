import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EvidenceDrawerProvider } from "@/components/evidence-drawer";
import { SourceBadge } from "@/components/source-badge";
import type { EvidenceItem, ProvenanceLink, SourceSnapshot } from "@/lib/types";

const snapshots: SourceSnapshot[] = [
  {
    id: "snapshot-1",
    title: "Snapshot 1",
    sourceName: "Test source",
    sourceUrl: "https://example.com/source",
    sourceKind: "system_audit",
    sourceFamily: "internal",
    authority: "Internal test harness",
    coverageScope: "component-test",
    primaryRank: 1,
    refreshStrategy: "manual",
    parserKey: "test.source",
    activityStatus: "active",
    fetchedAt: "2026-04-19T00:00:00.000Z",
    parserVersion: "test",
    checksum: "checksum",
    description: "Synthetic snapshot",
    recordCount: 1,
  },
];

const evidenceItems: EvidenceItem[] = [
  {
    id: "evidence-1",
    snapshotId: "snapshot-1",
    sourceKind: "system_audit",
    sourceLabel: "Synthetic evidence",
    sourceUrl: "https://example.com/source",
    fetchedAt: "2026-04-19T00:00:00.000Z",
    rawLocator: "field.path",
    excerpt: "Synthetic excerpt for drawer testing.",
    extractedValue: "Synthetic extracted value",
    parserVersion: "test",
    checksum: "checksum",
    reviewStatus: "reviewed",
  },
];

const sources: ProvenanceLink[] = [
  {
    evidenceItemId: "evidence-1",
    snapshotId: "snapshot-1",
    confidence: 0.99,
    reviewStatus: "reviewed",
    label: "test source",
  },
];

describe("SourceBadge", () => {
  it("opens the evidence drawer with snapshot metadata", () => {
    render(
      <EvidenceDrawerProvider evidenceItems={evidenceItems} snapshots={snapshots}>
        <SourceBadge sources={sources} />
      </EvidenceDrawerProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /open 1 evidence item/i }));

    expect(screen.getByText("Synthetic evidence")).toBeInTheDocument();
    expect(screen.getByText("Synthetic excerpt for drawer testing.")).toBeInTheDocument();
    expect(screen.getByText("snapshot-1")).toBeInTheDocument();
  });
});
