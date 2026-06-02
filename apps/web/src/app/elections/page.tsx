import Link from "next/link";
import { SourceBadge } from "@/components/source-badge";
import { getElectionsPageData } from "@/lib/repository";

export default function ElectionsPage() {
  const { elections } = getElectionsPageData();

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Election watch</p>
            <h1>Election hubs and declaration cycles</h1>
          </div>
          <p>
            These hubs keep all-candidates, winners, re-contesting, and declaration-linked views
            tied back to the same canonical people and source registry.
          </p>
        </div>
        <div className="stack-list">
          {elections.map((election) => (
            <article className="entity-card" key={election.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">{election.body.value}</p>
                  <h3>{election.name.value}</h3>
                </div>
                <SourceBadge sources={election.name.sources} />
              </div>
              <p>{election.summary.value}</p>
              <div className="chip-row">
                <span className="pill">{election.year.value}</span>
                <span className="pill">{election.candidateCount.value}</span>
                <span className="pill">{election.recontestingCount.value}</span>
              </div>
              <div className="button-row">
                <Link className="inline-link" href={`/elections/${election.slug}`}>
                  Open hub
                </Link>
                <Link className="inline-link" href={`/elections/${election.slug}/candidates`}>
                  Candidates
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
