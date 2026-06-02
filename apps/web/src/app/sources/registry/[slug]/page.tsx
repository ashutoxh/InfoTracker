import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldWithSources } from "@/components/field-with-sources";
import { SourceBadge } from "@/components/source-badge";
import { getSourceRegistryDetailPageData } from "@/lib/repository";

type SourceDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function SourceDetailPage({ params }: SourceDetailPageProps) {
  const { slug } = await params;
  const data = getSourceRegistryDetailPageData(slug);

  if (!data) {
    notFound();
  }

  const { linkedElections, linkedSnapshots, refreshRecipe, source, upstream } = data;

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Tracked source</p>
          <h1>{source.name.value}</h1>
          <p>{source.notes.value}</p>
          <div className="chip-row">
            <span className="pill">{source.sourceFamily}</span>
            <span className="pill">{source.primaryRank.value}</span>
            <span className="pill">{source.refreshStrategy.value}</span>
          </div>
        </div>
        <div className="hero-stats">
          <div className="metric-card">
            <p className="metric-label">Authority</p>
            <p className="metric-value small">{source.authority.value}</p>
            <SourceBadge sources={source.authority.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Coverage</p>
            <p className="metric-value small">{source.coverageScope.value}</p>
            <SourceBadge sources={source.coverageScope.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Last synced</p>
            <p className="metric-value small">{source.lastSynced.value}</p>
            <SourceBadge sources={source.lastSynced.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Snapshots linked</p>
            <p className="metric-value">{linkedSnapshots.length}</p>
            <SourceBadge sources={source.name.sources} />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Refresh recipe</p>
            <h2>Manual source refresh command</h2>
          </div>
          <p>
            This is the first-pass operator path for refreshing a source family on demand without
            deleting historical records or snapshots.
          </p>
        </div>
        <pre className="json-panel">{refreshRecipe.command}</pre>
        <div className="chip-row">
          {refreshRecipe.notes.map((note) => (
            <span className="pill" key={note}>
              {note}
            </span>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Publication posture</p>
            <h2>Why this source is ranked this way</h2>
          </div>
        </div>
        <dl className="field-list">
          <FieldWithSources label="Authority" fact={source.authority} />
          <FieldWithSources label="Coverage scope" fact={source.coverageScope} />
          <FieldWithSources label="Primary rank" fact={source.primaryRank} />
          <FieldWithSources label="Refresh strategy" fact={source.refreshStrategy} />
          <FieldWithSources label="Parser key" fact={source.parserKey} />
          <FieldWithSources label="Publishes to" fact={source.publishesTo} />
        </dl>
        {upstream ? (
          <article className="mini-card">
            <p className="entity-kind">Upstream source</p>
            <h3>{upstream.name.value}</h3>
            <p>{upstream.notes.value}</p>
            <SourceBadge sources={upstream.name.sources} />
          </article>
        ) : null}
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Linked snapshots</p>
            <h2>Immutable refresh history</h2>
          </div>
        </div>
        <div className="stack-list">
          {linkedSnapshots.map((snapshot) => (
            <article className="mini-card" key={snapshot.id}>
              <h3>{snapshot.title}</h3>
              <p>{snapshot.description}</p>
              <div className="chip-row">
                <span className="pill">{snapshot.sourceKind}</span>
                <span className="pill">{snapshot.fetchedAt}</span>
              </div>
              <Link className="inline-link" href={`/sources/${snapshot.id}`}>
                Open snapshot
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Linked election hubs</p>
            <h2>Where this source currently publishes</h2>
          </div>
        </div>
        {linkedElections.length === 0 ? (
          <div className="empty-panel">
            <p>No election hub is linked to this source in the current seed yet.</p>
          </div>
        ) : (
          <div className="stack-list">
            {linkedElections.map((election) => (
              <Link className="list-link" href={`/elections/${election.slug}`} key={election.id}>
                <div>
                  <strong>{election.name.value}</strong>
                  <p>{election.summary.value}</p>
                </div>
                <SourceBadge sources={election.name.sources} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
