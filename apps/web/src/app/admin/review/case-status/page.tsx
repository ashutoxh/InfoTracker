import { AdminActionPanel } from "@/components/admin-action-panel";
import { getAdminActionTargets } from "@/lib/repository";

export default function AdminCaseStatusReviewPage() {
  const targets = getAdminActionTargets();
  const actions = targets.criminalCase
    ? [
        {
          label: `Approve ${targets.criminalCase.label}`,
          endpoint: "/api/admin/case-status/review",
          payload: { decision: "approve", caseId: targets.criminalCase.id },
        },
        {
          label: "Keep internal only",
          endpoint: "/api/admin/case-status/review",
          payload: { decision: "internal_only", caseId: targets.criminalCase.id },
        },
      ]
    : [];

  return (
    <div className="stack-list">
      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Case-status review</p>
            <h2>Inference labels and confidence controls</h2>
          </div>
          <p>
            The seeded graph already demonstrates inferred case-status publication with visible
            labeling. This page keeps the admin contract ready for broader review queues.
          </p>
        </div>
        <div className="empty-panel">
          <p>
            No broader court-status backlog is fixture-backed yet; the current sample is one
            published inference card on Rahul Gandhi.
          </p>
        </div>
      </section>
      <AdminActionPanel
        title="Submit case-status review decisions"
        description="Sensitive status changes remain review-aware even when publication is faster than the original v1 plan."
        actions={actions}
      />
    </div>
  );
}
