import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldWithSources } from "@/components/field-with-sources";
import { SourceBadge } from "@/components/source-badge";
import { getCandidacyPageData } from "@/lib/repository";

type CandidacyPageProps = {
  params: Promise<{ id: string }>;
};

export default async function CandidacyPage({ params }: CandidacyPageProps) {
  const { id } = await params;
  const data = getCandidacyPageData(id);

  if (!data) {
    notFound();
  }

  const { candidacy, election, politician } = data;

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Candidacy profile</p>
          <h1>{candidacy.name.value}</h1>
          <p>{candidacy.summary.value}</p>
          <div className="chip-row">
            <span className="pill">{candidacy.result.value}</span>
            <span className="pill">{candidacy.party.value}</span>
            <span className="pill">{candidacy.state.value}</span>
          </div>
        </div>
        <div className="hero-stats">
          <div className="metric-card">
            <p className="metric-label">Declared assets</p>
            <p className="metric-value small">{candidacy.declaredAssets.value}</p>
            <SourceBadge sources={candidacy.declaredAssets.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Declared liabilities</p>
            <p className="metric-value small">{candidacy.declaredLiabilities.value}</p>
            <SourceBadge sources={candidacy.declaredLiabilities.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Declared cases</p>
            <p className="metric-value small">{candidacy.declaredCases.value}</p>
            <SourceBadge sources={candidacy.declaredCases.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Re-contesting</p>
            <p className="metric-value small">{candidacy.reContesting.value}</p>
            <SourceBadge sources={candidacy.reContesting.sources} />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Published facts</p>
            <h2>MyNeta-style contest record</h2>
          </div>
        </div>
        <dl className="field-list">
          <FieldWithSources label="Candidate" fact={candidacy.politician} />
          <FieldWithSources label="Election" fact={candidacy.election} />
          <FieldWithSources label="Constituency" fact={candidacy.constituency} />
          <FieldWithSources label="Party" fact={candidacy.party} />
          <FieldWithSources label="State" fact={candidacy.state} />
          <FieldWithSources label="Result" fact={candidacy.result} />
          <FieldWithSources label="Rank" fact={candidacy.rank} />
          <FieldWithSources label="Votes" fact={candidacy.votes} />
          <FieldWithSources label="Vote share" fact={candidacy.voteShare} />
          <FieldWithSources label="Margin" fact={candidacy.margin} />
          <FieldWithSources label="Winner" fact={candidacy.winner} />
          <FieldWithSources label="Re-contesting" fact={candidacy.reContesting} />
          <FieldWithSources label="Age" fact={candidacy.age} />
          <FieldWithSources label="Education" fact={candidacy.education} />
          <FieldWithSources label="Profession" fact={candidacy.profession} />
          <FieldWithSources label="Spouse profession" fact={candidacy.spouseProfession} />
          <FieldWithSources label="PAN status" fact={candidacy.panStatus} />
          <FieldWithSources label="Affidavit link" fact={candidacy.affidavitUrl} />
          <FieldWithSources label="Last refreshed" fact={candidacy.lastRefreshed} />
        </dl>
        <div className="button-row">
          {politician ? (
            <Link className="inline-link" href={`/politicians/${politician.slug}`}>
              Canonical person
            </Link>
          ) : null}
          {election ? (
            <Link className="inline-link" href={`/elections/${election.slug}`}>
              Election hub
            </Link>
          ) : null}
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Criminal disclosures</p>
            <h2>Structured case cards</h2>
          </div>
        </div>
        {candidacy.criminalDisclosures.length === 0 ? (
          <div className="empty-panel">
            <p>No criminal disclosure is published for this candidacy.</p>
          </div>
        ) : (
          <div className="stack-list">
            {candidacy.criminalDisclosures.map((entry) => (
              <article className="entity-card" key={entry.id}>
                <div className="card-header">
                  <div>
                    <p className="entity-kind">Case record</p>
                    <h3>{entry.title.value}</h3>
                  </div>
                  <SourceBadge sources={entry.title.sources} />
                </div>
                <dl className="field-list">
                  <FieldWithSources label="Status" fact={entry.status} />
                  <FieldWithSources label="Sections / acts" fact={entry.sections} />
                  <FieldWithSources label="Summary" fact={entry.summary} />
                </dl>
                <div className="chip-row">
                  {entry.categoryTags.map((tag) => (
                    <span className="pill" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Source history</p>
            <h2>Snapshot trail for this contest</h2>
          </div>
        </div>
        <div className="stack-list">
          {candidacy.sourceHistory.map((item) => (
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
