import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldWithSources } from "@/components/field-with-sources";
import { SourceBadge } from "@/components/source-badge";
import { getPoliticianPageData } from "@/lib/repository";

type PoliticianPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function PoliticianPage({ params }: PoliticianPageProps) {
  const { slug } = await params;
  const data = getPoliticianPageData(slug);

  if (!data) {
    notFound();
  }

  const { candidacies, politician, relatedElections } = data;
  const lifecycleFact =
    politician.status === "inactive" && politician.inactiveReason
      ? {
          value: `inactive | ${politician.inactiveReason.value}`,
          sources: politician.inactiveReason.sources,
        }
      : {
          value: "active",
          sources: politician.lastSeenAt.sources,
        };

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Canonical person</p>
          <h1>{politician.name.value}</h1>
          <p>{politician.overview.value}</p>
          <div className="chip-row">
            <span className="pill">{politician.currentRole.value}</span>
            <span className="pill">{politician.party.value}</span>
            <span className="pill">{politician.state.value}</span>
            <span className="pill">{politician.status}</span>
          </div>
        </div>
        <div className="hero-stats">
          <div className="metric-card">
            <p className="metric-label">Declared assets</p>
            <p className="metric-value small">{politician.declaredAssets.value}</p>
            <SourceBadge sources={politician.declaredAssets.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Declared liabilities</p>
            <p className="metric-value small">{politician.declaredLiabilities.value}</p>
            <SourceBadge sources={politician.declaredLiabilities.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Declared cases</p>
            <p className="metric-value small">{politician.declaredCases.value}</p>
            <SourceBadge sources={politician.declaredCases.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Tracked candidacies</p>
            <p className="metric-value small">{politician.candidacies.length}</p>
            <SourceBadge sources={politician.lastSeenAt.sources} />
          </div>
        </div>
      </section>

      <nav className="anchor-nav">
        <a href="#identity">Identity</a>
        <a href="#family">Family</a>
        <a href="#elections">Election history</a>
        <a href="#affidavits">Affidavits</a>
        <a href="#assets">Assets</a>
        <a href="#cases">Cases</a>
        <a href="#status">Case status</a>
        <a href="#news">News</a>
        <a href="#sources">Sources</a>
      </nav>

      <section className="panel" id="identity">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Identity and lifecycle</p>
            <h2>Published canonical facts</h2>
          </div>
        </div>
        <dl className="field-list">
          <FieldWithSources label="Name" fact={politician.name} />
          <FieldWithSources label="Lifecycle status" fact={lifecycleFact} />
          <FieldWithSources label="Current role" fact={politician.currentRole} />
          <FieldWithSources label="Chamber" fact={politician.chamber} />
          <FieldWithSources label="Constituency" fact={politician.constituency} />
          <FieldWithSources label="Party" fact={politician.party} />
          <FieldWithSources label="State" fact={politician.state} />
          <FieldWithSources label="Age" fact={politician.age} />
          <FieldWithSources label="Education" fact={politician.education} />
          <FieldWithSources label="Profession" fact={politician.profession} />
          <FieldWithSources label="Spouse profession" fact={politician.spouseProfession} />
          <FieldWithSources label="PAN status" fact={politician.panStatus} />
          <FieldWithSources label="First seen" fact={politician.firstSeenAt} />
          <FieldWithSources label="Last seen" fact={politician.lastSeenAt} />
          <FieldWithSources label="Source checked" fact={politician.sourceChecked} />
          <FieldWithSources label="Verification confidence" fact={politician.verificationConfidence} />
          <FieldWithSources label="Review pending" fact={politician.reviewPending} />
        </dl>

        <div className="stack-list">
          <article className="mini-card">
            <p className="entity-kind">Aliases</p>
            {politician.aliases.length === 0 ? (
              <p>No alias has been published for this person yet.</p>
            ) : (
              <div className="chip-row">
                {politician.aliases.map((entry) => (
                  <span key={entry.id}>
                    <span className="pill">{entry.label.value}</span> <SourceBadge sources={entry.label.sources} />
                  </span>
                ))}
              </div>
            )}
          </article>
          <article className="mini-card">
            <p className="entity-kind">Office history</p>
            <div className="stack-list">
              {politician.officeHistory.map((office) => (
                <div key={office.id}>
                  <strong>{office.role.value}</strong>
                  <p>{office.period.value}</p>
                  <p>{office.notes.value}</p>
                  <div className="chip-row">
                    <SourceBadge sources={office.role.sources} />
                    <SourceBadge sources={office.notes.sources} label="notes" />
                  </div>
                </div>
              ))}
            </div>
          </article>
          <article className="mini-card">
            <p className="entity-kind">Party timeline</p>
            <div className="stack-list">
              {politician.partyHistory.map((entry) => (
                <div key={entry.id}>
                  <strong>{entry.role.value}</strong>
                  <p>{entry.period.value}</p>
                  <p>{entry.notes.value}</p>
                  <div className="chip-row">
                    <SourceBadge sources={entry.role.sources} />
                    <SourceBadge sources={entry.notes.sources} label="notes" />
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="panel" id="family">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Immediate family</p>
            <h2>Declared family details</h2>
          </div>
        </div>
        {politician.familyMembers.length === 0 ? (
          <div className="empty-panel">
            <p>No family member has been published in the current seeded slice.</p>
          </div>
        ) : (
          <div className="stack-list">
            {politician.familyMembers.map((member) => (
              <article className="mini-card" key={member.id}>
                <p className="entity-kind">{member.relation.value}</p>
                <h3>{member.name.value}</h3>
                <p>{member.notes.value}</p>
                <div className="chip-row">
                  <SourceBadge sources={member.relation.sources} />
                  <SourceBadge sources={member.notes.sources} label="notes" />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="panel" id="elections">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Election history</p>
            <h2>Candidacies and linked election hubs</h2>
          </div>
        </div>
        <div className="stack-list">
          {candidacies.map((candidacy) => (
            <article className="entity-card" key={candidacy.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">Candidacy</p>
                  <h3>{candidacy.name.value}</h3>
                </div>
                <SourceBadge sources={candidacy.name.sources} />
              </div>
              <p>{candidacy.summary.value}</p>
              <dl className="field-list">
                <FieldWithSources label="Result" fact={candidacy.result} />
                <FieldWithSources label="Winner" fact={candidacy.winner} />
                <FieldWithSources label="Re-contesting" fact={candidacy.reContesting} />
                <FieldWithSources label="Declared assets" fact={candidacy.declaredAssets} />
                <FieldWithSources label="Declared cases" fact={candidacy.declaredCases} />
              </dl>
              <div className="button-row">
                <Link className="inline-link" href={`/candidacies/${candidacy.id}`}>
                  Open candidacy page
                </Link>
                <Link className="inline-link" href={`/elections/${candidacy.electionId}`}>
                  Open election hub
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="chip-row">
          {relatedElections.map((election) => (
            <Link className="pill" href={`/elections/${election.slug}`} key={election.id}>
              {election.name.value}
            </Link>
          ))}
        </div>
      </section>

      <section className="panel" id="affidavits">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Affidavit history</p>
            <h2>Disclosure-by-disclosure timeline</h2>
          </div>
        </div>
        <div className="stack-list">
          {politician.affidavitDisclosures.map((entry) => (
            <article className="entity-card" key={entry.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">Affidavit</p>
                  <h3>{entry.title.value}</h3>
                </div>
                <SourceBadge sources={entry.title.sources} />
              </div>
              <dl className="field-list">
                <FieldWithSources label="Election" fact={entry.election} />
                <FieldWithSources label="Constituency" fact={entry.constituency} />
                <FieldWithSources label="Result" fact={entry.result} />
                <FieldWithSources label="Declared assets" fact={entry.declaredAssets} />
                <FieldWithSources label="Declared liabilities" fact={entry.declaredLiabilities} />
                <FieldWithSources label="Declared cases" fact={entry.declaredCases} />
                <FieldWithSources label="Education" fact={entry.education} />
                <FieldWithSources label="Profession" fact={entry.profession} />
                <FieldWithSources label="PAN status" fact={entry.panStatus} />
                <FieldWithSources label="Note" fact={entry.notes} />
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="panel" id="assets">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Assets and liabilities</p>
            <h2>Affidavit-backed financial disclosure</h2>
          </div>
        </div>
        <dl className="field-list">
          <FieldWithSources label="Declared total assets" fact={politician.assetBreakdown.total} />
          <FieldWithSources label="Declared liabilities" fact={politician.assetBreakdown.liabilities} />
          {politician.assetBreakdown.movable ? (
            <FieldWithSources label="Movable assets" fact={politician.assetBreakdown.movable} />
          ) : null}
          {politician.assetBreakdown.immovable ? (
            <FieldWithSources label="Immovable assets" fact={politician.assetBreakdown.immovable} />
          ) : null}
          {politician.assetBreakdown.notes ? (
            <FieldWithSources label="Publication note" fact={politician.assetBreakdown.notes} />
          ) : null}
        </dl>
      </section>

      <section className="panel" id="cases">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Declared criminal cases</p>
            <h2>Structured affidavit-backed records</h2>
          </div>
          <p>
            These entries stay tied to the affidavit or declaration source. Search may use these
            records for structured matching, but article language is not promoted into a public
            accusation label on its own.
          </p>
        </div>
        {politician.criminalCases.length === 0 ? (
          <div className="empty-panel">
            <p>No criminal case is published for this person in the current seeded slice.</p>
          </div>
        ) : (
          <div className="stack-list">
            {politician.criminalCases.map((entry) => (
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
                  {entry.court ? <FieldWithSources label="Court" fact={entry.court} /> : null}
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

      <section className="panel" id="status">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Case-status enrichment</p>
            <h2>Inferred status cards stay visibly labeled</h2>
          </div>
        </div>
        {politician.caseStatusInferences.length === 0 ? (
          <div className="empty-panel">
            <p>No inferred case-status card is public for this profile yet.</p>
          </div>
        ) : (
          <div className="stack-list">
            {politician.caseStatusInferences.map((entry) => (
              <article className="mini-card" key={entry.id}>
                <h3>{entry.title.value}</h3>
                <dl className="field-list">
                  <FieldWithSources label="Status" fact={entry.status} />
                  <FieldWithSources label="Last checked" fact={entry.lastCheckedAt} />
                  <FieldWithSources label="Note" fact={entry.note} />
                </dl>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="panel" id="news">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">News and timeline</p>
            <h2>Metadata-first references</h2>
          </div>
        </div>
        {politician.newsMentions.length === 0 ? (
          <div className="empty-panel">
            <p>No reviewed news reference is linked to this profile yet.</p>
          </div>
        ) : (
          <div className="stack-list">
            {politician.newsMentions.map((mention) => (
              <article className="mini-card" key={mention.id}>
                <p className="entity-kind">{mention.reasonLabel}</p>
                <h3>{mention.title.value}</h3>
                <p>{mention.summary.value}</p>
                <div className="chip-row">
                  <span className="pill">{mention.publisher.value}</span>
                  <span className="pill">{mention.publishedAt.value}</span>
                </div>
                <div className="button-row">
                  <a href={mention.link} rel="noreferrer" target="_blank" className="inline-link">
                    Open article
                  </a>
                  <SourceBadge sources={mention.title.sources} />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="panel" id="sources">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Sources</p>
            <h2>Snapshot history</h2>
          </div>
        </div>
        <div className="stack-list">
          {politician.sourceHistory.map((item) => (
            <article className="mini-card" key={item.id}>
              <h3>{item.label.value}</h3>
              <p>{item.notes.value}</p>
              <div className="chip-row">
                <span className="pill">{item.status.value}</span>
                <span className="pill">{item.fetchedAt.value}</span>
              </div>
              <div className="button-row">
                <SourceBadge sources={item.label.sources} />
                <Link className="inline-link" href={`/sources/${item.label.sources[0]?.snapshotId}`}>
                  Open snapshot
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
