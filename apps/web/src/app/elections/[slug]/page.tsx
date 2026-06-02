import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldWithSources } from "@/components/field-with-sources";
import { SourceBadge } from "@/components/source-badge";
import { getElectionPageData } from "@/lib/repository";

type ElectionPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ElectionPage({ params }: ElectionPageProps) {
  const { slug } = await params;
  const data = getElectionPageData(slug);

  if (!data) {
    notFound();
  }

  const { candidates, election, recontesting, trackedSources, winners } = data;

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Election hub</p>
          <h1>{election.name.value}</h1>
          <p>{election.summary.value}</p>
          <div className="chip-row">
            <span className="pill">{election.body.value}</span>
            <span className="pill">{election.year.value}</span>
            <span className="pill">{election.status.value}</span>
          </div>
        </div>
        <div className="hero-stats">
          <div className="metric-card">
            <p className="metric-label">Candidates</p>
            <p className="metric-value small">{candidates.length}</p>
            <SourceBadge sources={election.candidateCount.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Winners</p>
            <p className="metric-value small">{winners.length}</p>
            <SourceBadge sources={election.winnerCount.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Re-contesting</p>
            <p className="metric-value small">{recontesting.length}</p>
            <SourceBadge sources={election.recontestingCount.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Verification</p>
            <p className="metric-value small">{election.verificationConfidence.value}</p>
            <SourceBadge sources={election.verificationConfidence.sources} />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Published facts</p>
            <h2>Election posture</h2>
          </div>
        </div>
        <dl className="field-list">
          <FieldWithSources label="Summary" fact={election.summary} />
          <FieldWithSources label="Election type" fact={election.electionType} />
          <FieldWithSources label="Body" fact={election.body} />
          <FieldWithSources label="Year" fact={election.year} />
          <FieldWithSources label="Phase" fact={election.phase} />
          <FieldWithSources label="State scope" fact={election.state} />
          <FieldWithSources label="Official URL" fact={election.officialUrl} />
          <FieldWithSources label="Source checked" fact={election.sourceChecked} />
          <FieldWithSources label="Last refreshed" fact={election.lastRefreshed} />
        </dl>
        <div className="button-row">
          <Link className="inline-link" href={`/elections/${election.slug}/candidates`}>
            All candidates
          </Link>
          <Link className="inline-link" href={`/elections/${election.slug}/winners`}>
            Winners
          </Link>
          <Link className="inline-link" href={`/elections/${election.slug}/recontesting`}>
            Re-contesting
          </Link>
        </div>
      </section>

      <section className="two-column">
        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Seeded candidates</p>
              <h2>All tracked entries</h2>
            </div>
          </div>
          <div className="stack-list">
            {candidates.map((candidate) => (
              <Link className="list-link" href={`/candidacies/${candidate.id}`} key={candidate.id}>
                <div>
                  <strong>{candidate.name.value}</strong>
                  <p>{candidate.summary.value}</p>
                </div>
                <SourceBadge sources={candidate.name.sources} />
              </Link>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Tracked sources</p>
              <h2>Why this hub looks the way it does</h2>
            </div>
          </div>
          <div className="stack-list">
            {trackedSources.map((source) => (
              <article className="mini-card" key={source.id}>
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
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
