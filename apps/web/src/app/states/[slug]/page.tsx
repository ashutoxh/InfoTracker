import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldWithSources } from "@/components/field-with-sources";
import { SourceBadge } from "@/components/source-badge";
import { getStatePageData } from "@/lib/repository";

type StatePageProps = {
  params: Promise<{ slug: string }>;
};

export default async function StatePage({ params }: StatePageProps) {
  const { slug } = await params;
  const data = getStatePageData(slug);

  if (!data) {
    notFound();
  }

  const { elections, parties, politicians, state } = data;

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">State view</p>
          <h1>{state.name.value}</h1>
          <p>{state.summary.value}</p>
          <div className="chip-row">
            <span className="pill">{state.coverage.value}</span>
            <span className="pill">{state.trackedRepresentatives.value}</span>
          </div>
        </div>
        <div className="hero-stats">
          <div className="metric-card">
            <p className="metric-label">Tracked people</p>
            <p className="metric-value small">{politicians.length}</p>
            <SourceBadge sources={state.trackedRepresentatives.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Parties</p>
            <p className="metric-value small">{parties.length}</p>
            <SourceBadge sources={state.name.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Election hubs</p>
            <p className="metric-value small">{elections.length}</p>
            <SourceBadge sources={state.lastRefreshed.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Source checked</p>
            <p className="metric-value small">{state.sourceChecked.value}</p>
            <SourceBadge sources={state.sourceChecked.sources} />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Published facts</p>
            <h2>State coverage posture</h2>
          </div>
        </div>
        <dl className="field-list">
          <FieldWithSources label="Summary" fact={state.summary} />
          <FieldWithSources label="Coverage" fact={state.coverage} />
          <FieldWithSources label="Tracked representatives" fact={state.trackedRepresentatives} />
          <FieldWithSources label="Last refreshed" fact={state.lastRefreshed} />
          <FieldWithSources label="Source checked" fact={state.sourceChecked} />
          <FieldWithSources label="Verification confidence" fact={state.verificationConfidence} />
        </dl>
      </section>

      <section className="two-column">
        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">People</p>
              <h2>Canonical profiles linked to this state</h2>
            </div>
          </div>
          <div className="stack-list">
            {politicians.map((politician) => (
              <Link className="list-link" href={`/politicians/${politician.slug}`} key={politician.id}>
                <div>
                  <strong>{politician.name.value}</strong>
                  <p>{politician.currentRole.value}</p>
                </div>
                <SourceBadge sources={politician.name.sources} />
              </Link>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Parties</p>
              <h2>Party-watch links</h2>
            </div>
          </div>
          <div className="stack-list">
            {parties.map((party) => (
              <Link className="list-link" href={`/parties/${party.slug}`} key={party.id}>
                <div>
                  <strong>{party.name.value}</strong>
                  <p>{party.summary.value}</p>
                </div>
                <SourceBadge sources={party.name.sources} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Election hubs</p>
            <h2>State-linked contests and declarations</h2>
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
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Source history</p>
            <h2>How this state page is assembled</h2>
          </div>
        </div>
        <div className="stack-list">
          {state.sourceHistory.map((item) => (
            <article className="mini-card" key={item.id}>
              <h3>{item.label.value}</h3>
              <p>{item.notes.value}</p>
              <div className="chip-row">
                <span className="pill">{item.status.value}</span>
                <span className="pill">{item.fetchedAt.value}</span>
              </div>
              <SourceBadge sources={item.label.sources} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
