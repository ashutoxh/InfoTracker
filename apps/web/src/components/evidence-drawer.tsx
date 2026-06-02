"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { formatDateTime } from "@/lib/format";
import type { EvidenceItem, ProvenanceLink, SourceSnapshot } from "@/lib/types";

type EvidenceDrawerContextValue = {
  openDrawer: (links: ProvenanceLink[]) => void;
};

const EvidenceDrawerContext = createContext<EvidenceDrawerContextValue | null>(null);

export function EvidenceDrawerProvider({
  children,
  evidenceItems,
  snapshots,
}: {
  children: React.ReactNode;
  evidenceItems: EvidenceItem[];
  snapshots: SourceSnapshot[];
}) {
  const [activeLinks, setActiveLinks] = useState<ProvenanceLink[]>([]);
  const [open, setOpen] = useState(false);

  const evidenceById = useMemo(
    () => new Map(evidenceItems.map((item) => [item.id, item])),
    [evidenceItems],
  );
  const snapshotsById = useMemo(
    () => new Map(snapshots.map((item) => [item.id, item])),
    [snapshots],
  );

  const openDrawer = useCallback((links: ProvenanceLink[]) => {
    setActiveLinks(links);
    setOpen(true);
  }, []);

  const closeDrawer = () => {
    setOpen(false);
  };

  const contextValue = useMemo(() => ({ openDrawer }), [openDrawer]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <EvidenceDrawerContext.Provider value={contextValue}>
      {children}
      <aside className={`drawer-shell ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <div className="drawer-backdrop" onClick={closeDrawer} />
        <div className="drawer-panel" role="dialog" aria-label="Evidence drawer">
          <div className="drawer-header">
            <div>
              <p className="eyebrow">Evidence Drawer</p>
              <h2>Field provenance</h2>
            </div>
            <button className="ghost-button" onClick={closeDrawer} type="button">
              Close
            </button>
          </div>
          <div className="drawer-content">
            {activeLinks.map((link) => {
              const evidence = evidenceById.get(link.evidenceItemId);
              const snapshot = snapshotsById.get(link.snapshotId);

              if (!evidence || !snapshot) {
                return null;
              }

              return (
                <article className="drawer-card" key={`${link.evidenceItemId}-${link.snapshotId}`}>
                  <div className="drawer-card-header">
                    <span className="pill">{link.label}</span>
                    <span className="subtle-text">
                      {Math.round(link.confidence * 100)}% confidence
                    </span>
                  </div>
                  <h3>{evidence.sourceLabel}</h3>
                  <p>{evidence.excerpt}</p>
                  <dl className="drawer-grid">
                    <div>
                      <dt>Source type</dt>
                      <dd>{evidence.sourceKind}</dd>
                    </div>
                    <div>
                      <dt>Fetched</dt>
                      <dd>{formatDateTime(evidence.fetchedAt)}</dd>
                    </div>
                    <div>
                      <dt>Extracted value</dt>
                      <dd>{evidence.extractedValue}</dd>
                    </div>
                    <div>
                      <dt>Raw locator</dt>
                      <dd>{evidence.rawLocator}</dd>
                    </div>
                    <div>
                      <dt>Snapshot</dt>
                      <dd>
                        <Link href={`/sources/${snapshot.id}`}>{snapshot.id}</Link>
                      </dd>
                    </div>
                    <div>
                      <dt>Parser</dt>
                      <dd>{evidence.parserVersion}</dd>
                    </div>
                  </dl>
                  <div className="drawer-links">
                    <a href={evidence.sourceUrl} target="_blank" rel="noreferrer">
                      Open source
                    </a>
                    <Link href={`/sources/${snapshot.id}`}>View snapshot page</Link>
                  </div>
                  {evidence.notes ? <p className="subtle-text">{evidence.notes}</p> : null}
                </article>
              );
            })}
            {activeLinks.length === 0 ? (
              <div className="empty-panel">
                <p>Select a source badge to inspect provenance.</p>
              </div>
            ) : null}
          </div>
        </div>
      </aside>
    </EvidenceDrawerContext.Provider>
  );
}

export function useEvidenceDrawer() {
  const context = useContext(EvidenceDrawerContext);
  if (!context) {
    throw new Error("useEvidenceDrawer must be used inside EvidenceDrawerProvider");
  }

  return context;
}
