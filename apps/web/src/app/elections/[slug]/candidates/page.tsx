import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldWithSources } from "@/components/field-with-sources";
import { SourceBadge } from "@/components/source-badge";
import { getElectionCandidateListPageData } from "@/lib/repository";

type ElectionCandidatesPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ElectionCandidatesPage({ params }: ElectionCandidatesPageProps) {
  const { slug } = await params;
  const data = getElectionCandidateListPageData(slug, "all");

  if (!data) {
    notFound();
  }

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Candidates</p>
            <h1>{data.election.name.value}</h1>
          </div>
          <p>All tracked candidacies currently published for this election hub.</p>
        </div>
        <div className="stack-list">
          {data.candidates.map((candidate) => (
            <article className="entity-card" key={candidate.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">Candidacy</p>
                  <h3>{candidate.name.value}</h3>
                </div>
                <SourceBadge sources={candidate.name.sources} />
              </div>
              <dl className="field-list">
                <FieldWithSources label="Result" fact={candidate.result} />
                <FieldWithSources label="Party" fact={candidate.party} />
                <FieldWithSources label="Constituency" fact={candidate.constituency} />
                <FieldWithSources label="Declared assets" fact={candidate.declaredAssets} />
                <FieldWithSources label="Declared cases" fact={candidate.declaredCases} />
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
