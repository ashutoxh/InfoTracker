import { AdminActionPanel } from "@/components/admin-action-panel";
import { getAdminPageData } from "@/lib/repository";

export default function AdminImportsPage() {
  const data = getAdminPageData();
  const sourceActions = data.trackedSources.slice(0, 3).map((source) => ({
    label: `Import ${source.name.value}`,
    endpoint: "/api/admin/import",
    payload: { source: source.slug, scope: "manual" },
  }));

  return (
    <div className="stack-list">
      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Import runs</p>
            <h2>Observed import history</h2>
          </div>
        </div>
        <div className="stack-list">
          {data.importRuns.map((run) => (
            <article className="mini-card" key={run.id}>
              <div className="timeline-heading">
                <strong>{run.source}</strong>
                <span className={`status-pill status-${run.status}`}>{run.status}</span>
              </div>
              <p>{run.notes}</p>
              <p className="subtle-text">
                Snapshots saved: {run.snapshotsSaved} | Entities touched: {run.entitiesTouched}
              </p>
            </article>
          ))}
        </div>
      </section>

      <AdminActionPanel
        title="Queue source imports"
        description="Imports are now shaped around tracked sources instead of generic affidavit/news placeholders."
        actions={sourceActions}
      />

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Tracked sources</p>
            <h2>Primary and mirror registry</h2>
          </div>
        </div>
        <div className="stack-list">
          {data.trackedSources.map((source) => (
            <article className="mini-card" key={source.id}>
              <div className="timeline-heading">
                <strong>{source.name.value}</strong>
                <span className="pill">{source.primaryRank.value}</span>
              </div>
              <p>{source.notes.value}</p>
              <p className="subtle-text">
                {source.coverageScope.value} | {source.refreshStrategy.value}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Parser issues</p>
            <h2>Triage queue</h2>
          </div>
        </div>
        <div className="stack-list">
          {data.parserIssues.map((issue) => (
            <article className="mini-card" key={issue.id}>
              <div className="timeline-heading">
                <strong>{issue.title}</strong>
                <span className={`status-pill status-${issue.status}`}>{issue.status}</span>
              </div>
              <p>{issue.summary}</p>
              <p className="subtle-text">Severity: {issue.severity}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
