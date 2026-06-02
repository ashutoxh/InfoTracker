import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldWithSources } from "@/components/field-with-sources";
import { SourceBadge } from "@/components/source-badge";
import { getElectionCandidateListPageData } from "@/lib/repository";

type ElectionWinnersPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ElectionWinnersPage({ params }: ElectionWinnersPageProps) {
  const { slug } = await params;
  const data = getElectionCandidateListPageData(slug, "winners");

  if (!data) {
    notFound();
  }

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Winners</p>
            <h1>{data.election.name.value}</h1>
          </div>
          <p>Only candidacies currently marked as winners in the seeded election slice.</p>
        </div>
        <div className="stack-list">
          {data.candidates.map((candidate) => (
            <article className="entity-card" key={candidate.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">Winner</p>
                  <h3>{candidate.name.value}</h3>
                </div>
                <SourceBadge sources={candidate.name.sources} />
              </div>
              <dl className="field-list">
                <FieldWithSources label="Result" fact={candidate.result} />
                <FieldWithSources label="Winner" fact={candidate.winner} />
                <FieldWithSources label="Re-contesting" fact={candidate.reContesting} />
              </dl>
              <Link className="inline-link" href={`/candidacies/${candidate.id}`}>
                Open candidacy page
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
