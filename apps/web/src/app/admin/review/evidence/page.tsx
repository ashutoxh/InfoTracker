import { AdminActionPanel } from "@/components/admin-action-panel";
import { getAdminActionTargets, getAdminPageData } from "@/lib/repository";

export default function AdminEvidenceReviewPage() {
  const data = getAdminPageData();
  const targets = getAdminActionTargets();
  const actions = targets.evidence
    ? [
        {
          label: `Approve ${targets.evidence.label}`,
          endpoint: "/api/admin/articles/review",
          payload: { decision: "approve", evidenceId: targets.evidence.id },
        },
        {
          label: "Reject sample evidence",
          endpoint: "/api/admin/articles/review",
          payload: { decision: "reject", evidenceId: targets.evidence.id },
        },
      ]
    : [];

  return (
    <div className="stack-list">
      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Evidence review</p>
            <h2>Parser blockers and source cleanup</h2>
          </div>
        </div>
        <div className="stack-list">
          {data.parserIssues.map((issue) => (
            <article className="mini-card" key={issue.id}>
              <strong>{issue.title}</strong>
              <p>{issue.summary}</p>
              <p className="subtle-text">
                Status: {issue.status} | Severity: {issue.severity}
              </p>
            </article>
          ))}
        </div>
      </section>
      <AdminActionPanel
        title="Submit evidence review decisions"
        description="Evidence review now covers richer source families, but the API stays intentionally simple while the queue is fixture-backed."
        actions={actions}
      />
    </div>
  );
}
