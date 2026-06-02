import { AdminActionPanel } from "@/components/admin-action-panel";
import { getAdminActionTargets, getAdminPageData } from "@/lib/repository";

export default function AdminEntitiesPage() {
  const data = getAdminPageData();
  const targets = getAdminActionTargets();
  const actions = targets.mergeCandidate
    ? [
        {
          label: `Approve ${targets.mergeCandidate.label}`,
          endpoint: "/api/admin/entities/merge",
          payload: { decision: "approve", mergeId: targets.mergeCandidate.id },
        },
        {
          label: "Reject merge",
          endpoint: "/api/admin/entities/merge",
          payload: { decision: "reject", mergeId: targets.mergeCandidate.id },
        },
      ]
    : [];

  return (
    <div className="stack-list">
      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Entity merge queue</p>
            <h2>Canonical identity maintenance</h2>
          </div>
          <p>
            Contest history can multiply candidate records quickly. This queue shows how duplicate
            or alias-like rows should stay under one durable canonical person.
          </p>
        </div>
        <div className="stack-list">
          {data.mergeCandidates.map((candidate) => (
            <article className="mini-card" key={candidate.id}>
              <div className="timeline-heading">
                <strong>{`${candidate.primaryLabel} <- ${candidate.duplicateLabel}`}</strong>
                <span className={`status-pill status-${candidate.status}`}>
                  {candidate.status}
                </span>
              </div>
              <p>{candidate.reason}</p>
            </article>
          ))}
        </div>
      </section>
      <AdminActionPanel
        title="Submit merge decisions"
        description="Canonical identity matters more now because candidacies, affidavits, and office history all fan out from the same person record."
        actions={actions}
      />
    </div>
  );
}
