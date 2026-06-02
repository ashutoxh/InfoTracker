import Link from "next/link";
import { FieldWithSources } from "@/components/field-with-sources";
import { SourceBadge } from "@/components/source-badge";
import { formatDateTime, pluralize } from "@/lib/format";
import { getHomepageData } from "@/lib/repository";

export default function HomePage() {
  const {
    elections,
    inactivePoliticians,
    parties,
    politicians,
    refreshRuns,
    snapshots,
    states,
    stats,
    trackedSources,
  } = getHomepageData();
  const systemSources = politicians[0]?.lastRefreshed.sources ?? trackedSources[0]?.lastSynced.sources ?? [];

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Accuracy-first political archive</p>
          <h1>Track canonical people, election history, finance, and sources in one reference graph.</h1>
          <p>
            InfoTracker now models people and contests separately, keeps inactive public figures in
            the archive instead of deleting them, and treats source precedence as a first-class part
            of the UI.
          </p>
          <form className="search-hero" action="/search">
            <input
              type="search"
              name="q"
              placeholder="Search Rahul Gandhi, Lok Sabha 2024, bonds, defamation, inactive BJP..."
            />
            <button className="action-button" type="submit">
              Search the tracker
            </button>
          </form>
          <div className="chip-row">
            <Link className="pill" href="/elections/lok-sabha-2024">
              Open election watch
            </Link>
            <Link className="pill" href="/archive/people">
              Browse archive
            </Link>
            <Link className="pill" href="/bonds">
              View bonds
            </Link>
          </div>
        </div>
        <div className="hero-stats">
          <div className="metric-card">
            <p className="metric-label">Canonical people</p>
            <p className="metric-value">{stats.politicians}</p>
            <p className="subtle-text">
              {stats.activePoliticians} active | {stats.inactivePoliticians} inactive
            </p>
            <SourceBadge sources={systemSources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Tracked elections</p>
            <p className="metric-value">{stats.elections}</p>
            <p className="subtle-text">{pluralize(stats.candidacies, "candidacy")}</p>
            <SourceBadge sources={systemSources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Tracked source families</p>
            <p className="metric-value">{stats.sources}</p>
            <p className="subtle-text">{stats.snapshots} immutable snapshots</p>
            <SourceBadge sources={systemSources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Coverage by geography</p>
            <p className="metric-value">{stats.states}</p>
            <p className="subtle-text">{stats.parties} parties linked</p>
            <SourceBadge sources={systemSources} />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Current people</p>
            <h2>Active canonical profiles</h2>
          </div>
          <p>
            Each profile joins office, affidavit history, criminal disclosures, finance summaries,
            and a full source trail without collapsing multiple contests into one row.
          </p>
        </div>
        <div className="card-grid">
          {politicians.map((politician) => (
            <article className="entity-card" key={politician.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">{politician.status}</p>
                  <h3>{politician.name.value}</h3>
                </div>
                <SourceBadge sources={politician.name.sources} />
              </div>
              <p className="entity-summary">{politician.overview.value}</p>
              <dl className="field-list">
                <FieldWithSources label="Current role" fact={politician.currentRole} />
                <FieldWithSources label="Party" fact={politician.party} />
                <FieldWithSources label="Declared assets" fact={politician.declaredAssets} />
                <FieldWithSources label="Declared cases" fact={politician.declaredCases} />
                <FieldWithSources label="Contest history" fact={politician.lastSeenAt} />
              </dl>
              <Link className="inline-link" href={`/politicians/${politician.slug}`}>
                Open profile
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="two-column">
        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Election watch</p>
              <h2>Seeded hubs</h2>
            </div>
          </div>
          <div className="stack-list">
            {elections.map((election) => (
              <Link className="list-link" href={`/elections/${election.slug}`} key={election.id}>
                <div>
                  <strong>{election.name.value}</strong>
                  <p>{election.summary.value}</p>
                </div>
                <SourceBadge sources={election.name.sources} />
              </Link>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Source registry</p>
              <h2>Primary vs mirror inputs</h2>
            </div>
          </div>
          <div className="stack-list">
            {trackedSources.slice(0, 5).map((source) => (
              <Link className="mini-card" href={`/sources/registry/${source.slug}`} key={source.id}>
                <div className="card-header">
                  <div>
                    <p className="entity-kind">{source.sourceFamily}</p>
                    <h3>{source.name.value}</h3>
                  </div>
                  <SourceBadge sources={source.name.sources} />
                </div>
                <p>{source.notes.value}</p>
                <div className="chip-row">
                  <span className="pill">{source.primaryRank.value}</span>
                  <span className="pill">{source.refreshStrategy.value}</span>
                  <span className="pill">{source.activityStatus.value}</span>
                </div>
              </Link>
            ))}
          </div>
          <Link className="inline-link" href="/sources/registry">
            Open full source registry
          </Link>
        </div>
      </section>

      <section className="two-column">
        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Party watch</p>
              <h2>Finance-aware party pages</h2>
            </div>
          </div>
          <div className="stack-list">
            {parties.map((party) => (
              <Link className="list-link" href={`/parties/${party.slug}/finance`} key={party.id}>
                <div>
                  <strong>{party.name.value}</strong>
                  <p>{party.financeSummary.electoralBondReceipts.value}</p>
                </div>
                <SourceBadge sources={party.name.sources} />
              </Link>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Archive</p>
              <h2>Inactive people stay referenceable</h2>
            </div>
          </div>
          {inactivePoliticians.length === 0 ? (
            <div className="empty-panel">
              <p>No inactive people are currently in the seeded archive.</p>
            </div>
          ) : (
            <div className="stack-list">
              {inactivePoliticians.map((politician) => (
                <Link className="list-link" href={`/politicians/${politician.slug}`} key={politician.id}>
                  <div>
                    <strong>{politician.name.value}</strong>
                    <p>{politician.inactiveReason?.value ?? "Inactive archive profile"}</p>
                  </div>
                  <SourceBadge
                    sources={
                      politician.inactiveReason?.sources ?? politician.lastSeenAt.sources
                    }
                  />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="two-column">
        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">State views</p>
              <h2>Current seeded geography</h2>
            </div>
          </div>
          <div className="stack-list">
            {states.map((state) => (
              <Link className="list-link" href={`/states/${state.slug}`} key={state.id}>
                <div>
                  <strong>{state.name.value}</strong>
                  <p>{state.summary.value}</p>
                </div>
                <SourceBadge sources={state.name.sources} />
              </Link>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Special datasets</p>
              <h2>Public sidecars</h2>
            </div>
          </div>
          <div className="stack-list">
            <Link className="list-link" href="/bonds">
              <div>
                <strong>Electoral bonds</strong>
                <p>Primary ECI note plus ADR aggregate comparison view.</p>
              </div>
              <SourceBadge sources={trackedSources.find((source) => source.slug === "eci-electoral-bonds")?.name.sources ?? systemSources} />
            </Link>
            <Link className="list-link" href="/ministers/assets">
              <div>
                <strong>Minister assets</strong>
                <p>Seeded from 2024 affidavits until a dedicated minister disclosure source is linked.</p>
              </div>
              <SourceBadge sources={systemSources} />
            </Link>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Refresh posture</p>
            <h2>Manual, observable, non-destructive</h2>
          </div>
          <p>
            Refreshes can target a source, election, person, party, or state. Missing current-office
            rows become inactive instead of disappearing from public history.
          </p>
        </div>
        <div className="timeline-list">
          {refreshRuns.map((run) => (
            <article className="timeline-item" key={run.id}>
              <div className="timeline-marker" />
              <div>
                <div className="timeline-heading">
                  <strong>{run.scope}</strong>
                  <span className={`status-pill status-${run.status}`}>{run.status}</span>
                </div>
                <p>{run.notes}</p>
                <p className="subtle-text">
                  {formatDateTime(run.startedAt)}
                  {run.finishedAt ? ` -> ${formatDateTime(run.finishedAt)}` : ""}
                </p>
                <p className="subtle-text">
                  {pluralize(run.changedFields, "changed field")} |{" "}
                  {pluralize(run.reviewedFields, "reviewed field")}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Recent snapshots</p>
            <h2>Immutable source history</h2>
          </div>
          <p>
            Snapshot pages expose source family, precedence, refresh strategy, parser key, checksum,
            and linked evidence cards.
          </p>
        </div>
        <div className="stack-list">
          {snapshots.slice(0, 8).map((snapshot) => (
            <Link className="list-link" href={`/sources/${snapshot.id}`} key={snapshot.id}>
              <div>
                <strong>{snapshot.title}</strong>
                <p>{snapshot.description}</p>
              </div>
              <span className="subtle-text">{snapshot.recordCount} records</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
