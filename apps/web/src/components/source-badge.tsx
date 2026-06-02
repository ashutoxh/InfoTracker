"use client";

import { useEvidenceDrawer } from "@/components/evidence-drawer";
import type { ProvenanceLink } from "@/lib/types";

export function SourceBadge({
  sources,
  label,
}: {
  sources: ProvenanceLink[];
  label?: string;
}) {
  const { openDrawer } = useEvidenceDrawer();

  return (
    <button
      type="button"
      className="source-badge"
      onClick={() => openDrawer(sources)}
      aria-label={`Open ${sources.length} evidence item${sources.length === 1 ? "" : "s"}`}
    >
      {label ?? `${sources.length} source${sources.length === 1 ? "" : "s"}`}
    </button>
  );
}

