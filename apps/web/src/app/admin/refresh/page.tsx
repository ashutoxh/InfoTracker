import { AdminActionPanel } from "@/components/admin-action-panel";
import { getAdminActionTargets, getAdminPageData } from "@/lib/repository";

export default function AdminRefreshPage() {
  const data = getAdminPageData();
  const targets = getAdminActionTargets();
  const actions = [
    targets.source
      ? {
          label: `Refresh ${targets.source.label}`,
          endpoint: "/api/admin/refresh",
          payload: { scope: "source", slug: targets.source.slug },
        }
      : null,
    targets.election
      ? {
          label: `Refresh ${targets.election.label}`,
          endpoint: "/api/admin/refresh",
          payload: { scope: "election", slug: targets.election.slug },
        }
      : null,
    targets.politician
      ? {
          label: `Refresh ${targets.politician.label}`,
          endpoint: "/api/admin/refresh",
          payload: { scope: "politician", slug: targets.politician.slug },
        }
      : null,
    targets.party
      ? {
          label: `Refresh ${targets.party.label}`,
          endpoint: "/api/admin/refresh",
          payload: { scope: "party", slug: targets.party.slug },
        }
      : null,
    targets.state
      ? {
          label: `Refresh ${targets.state.label}`,
          endpoint: "/api/admin/refresh",
          payload: { scope: "state", slug: targets.state.slug },
        }
      : null,
  ].filter((action): action is NonNullable<typeof action> => Boolean(action));

  return (
    <div className="stack-list">
      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Refresh runs</p>
            <h2>Manual job ledger</h2>
          </div>
          <p>
            Refresh is now modeled at the source, election, person, party, and state levels. The
            public graph stays non-destructive.
          </p>
        </div>
        <div className="stack-list">
          {data.refreshRuns.map((run) => (
            <article className="mini-card" key={run.id}>
              <div className="timeline-heading">
                <strong>{run.scope}</strong>
                <span className={`status-pill status-${run.status}`}>{run.status}</span>
              </div>
              <p>{run.notes}</p>
              <p className="subtle-text">
                Changed fields: {run.changedFields} | Reviewed fields: {run.reviewedFields}
              </p>
            </article>
          ))}
        </div>
      </section>
      <AdminActionPanel
        title="Queue refresh jobs"
        description="The scaffolded refresh API already speaks the source/election/person/party/state contract used by the seed."
        actions={actions}
      />

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Current counts</p>
            <h2>Archive posture</h2>
          </div>
        </div>
        <div className="chip-row">
          <span className="pill">{data.activeCount} active people</span>
          <span className="pill">{data.inactiveCount} inactive people</span>
          <span className="pill">{data.elections.length} election hubs</span>
        </div>
      </section>
    </div>
  );
}
