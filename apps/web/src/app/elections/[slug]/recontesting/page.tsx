import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldWithSources } from "@/components/field-with-sources";
import { SourceBadge } from "@/components/source-badge";
import { getElectionCandidateListPageData } from "@/lib/repository";

type ElectionRecontestingPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ElectionRecontestingPage({
  params,
}: ElectionRecontestingPageProps) {
  const { slug } = await params;
  const data = getElectionCandidateListPageData(slug, "recontesting");

  if (!data) {
    notFound();
  }

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Re-contesting</p>
            <h1>{data.election.name.value}</h1>
          </div>
          <p>Tracked candidacies explicitly marked as re-contesting in the seeded election graph.</p>
        </div>
        <div className="stack-list">
          {data.candidates.map((candidate) => (
            <article className="entity-card" key={candidate.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">Re-contesting</p>
                  <h3>{candidate.name.value}</h3>
                </div>
                <SourceBadge sources={candidate.name.sources} />
              </div>
              <dl className="field-list">
                <FieldWithSources label="Constituency" fact={candidate.constituency} />
                <FieldWithSources label="Result" fact={candidate.result} />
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
