import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldWithSources } from "@/components/field-with-sources";
import { SourceBadge } from "@/components/source-badge";
import { getPartyPageData } from "@/lib/repository";

type PartyPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function PartyPage({ params }: PartyPageProps) {
  const { slug } = await params;
  const data = getPartyPageData(slug);

  if (!data) {
    notFound();
  }

  const { bonds, donations, elections, filings, party, politicians } = data;
  const statusFact =
    party.status === "inactive" && party.inactiveReason
      ? { value: `inactive | ${party.inactiveReason.value}`, sources: party.inactiveReason.sources }
      : { value: "active", sources: party.lastSeenAt.sources };

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Party profile</p>
          <h1>{party.name.value}</h1>
          <p>{party.summary.value}</p>
          <div className="chip-row">
            <span className="pill">{party.status}</span>
            <span className="pill">{party.coverage.value}</span>
            <span className="pill">{party.trackedLeaders.value}</span>
          </div>
        </div>
        <div className="hero-stats">
          <div className="metric-card">
            <p className="metric-label">Finance posture</p>
            <p className="metric-value small">{party.financeSummary.declaredIncome.value}</p>
            <SourceBadge sources={party.financeSummary.declaredIncome.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Bond view</p>
            <p className="metric-value small">{party.financeSummary.electoralBondReceipts.value}</p>
            <SourceBadge sources={party.financeSummary.electoralBondReceipts.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Leaders</p>
            <p className="metric-value small">{politicians.length}</p>
            <SourceBadge sources={party.trackedLeaders.sources} />
          </div>
          <div className="metric-card">
            <p className="metric-label">Election hubs</p>
            <p className="metric-value small">{elections.length}</p>
            <SourceBadge sources={party.lastRefreshed.sources} />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Published facts</p>
            <h2>Party watch overview</h2>
          </div>
        </div>
        <dl className="field-list">
          <FieldWithSources label="Lifecycle status" fact={statusFact} />
          <FieldWithSources label="Summary" fact={party.summary} />
          <FieldWithSources label="Coverage" fact={party.coverage} />
          <FieldWithSources label="Tracked leaders" fact={party.trackedLeaders} />
          <FieldWithSources label="Source checked" fact={party.sourceChecked} />
          <FieldWithSources label="Verification confidence" fact={party.verificationConfidence} />
          <FieldWithSources label="Declared income" fact={party.financeSummary.declaredIncome} />
          <FieldWithSources label="Declared expenditure" fact={party.financeSummary.declaredExpenditure} />
          <FieldWithSources label="Electoral bonds" fact={party.financeSummary.electoralBondReceipts} />
          <FieldWithSources label="Large donors" fact={party.financeSummary.largeDonors} />
        </dl>
        <div className="button-row">
          <Link className="inline-link" href={`/parties/${party.slug}/finance`}>
            Open finance page
          </Link>
          <Link className="inline-link" href="/bonds">
            Open bond dataset
          </Link>
        </div>
      </section>

      <section className="two-column">
        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Tracked people</p>
              <h2>Canonical members and archive links</h2>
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
              <p className="eyebrow">Election hubs</p>
              <h2>Linked contest views</h2>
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
      </section>

      <section className="two-column">
        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Filings</p>
              <h2>Official party-watch documents</h2>
            </div>
          </div>
          {filings.length === 0 ? (
            <div className="empty-panel">
              <p>No finance filing has been linked yet.</p>
            </div>
          ) : (
            <div className="stack-list">
              {filings.map((filing) => (
                <article className="mini-card" key={filing.id}>
                  <h3>{filing.filingYear.value}</h3>
                  <dl className="field-list">
                    <FieldWithSources label="Filing type" fact={filing.filingType} />
                    <FieldWithSources label="Declared income" fact={filing.declaredIncome} />
                    <FieldWithSources label="Declared expenditure" fact={filing.declaredExpenditure} />
                    <FieldWithSources label="Source document" fact={filing.sourceDocument} />
                  </dl>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Source history</p>
              <h2>How this party page is built</h2>
            </div>
          </div>
          <div className="stack-list">
            {party.sourceHistory.map((item) => (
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
        </div>
      </section>

      <section className="two-column">
        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Donors</p>
              <h2>Seeded large-donor view</h2>
            </div>
          </div>
          {donations.length === 0 ? (
            <div className="empty-panel">
              <p>No large donor is linked in the current seed.</p>
            </div>
          ) : (
            <div className="stack-list">
              {donations.map((donation) => (
                <article className="mini-card" key={donation.id}>
                  <h3>{donation.donorName.value}</h3>
                  <dl className="field-list">
                    <FieldWithSources label="Amount" fact={donation.amount} />
                    <FieldWithSources label="Route" fact={donation.route} />
                    <FieldWithSources label="Date / filing" fact={donation.donatedAt} />
                  </dl>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Bond view</p>
              <h2>Compiled electoral-bond entries</h2>
            </div>
          </div>
          {bonds.length === 0 ? (
            <div className="empty-panel">
              <p>No bond record is linked in the current seed.</p>
            </div>
          ) : (
            <div className="stack-list">
              {bonds.map((bond) => (
                <article className="mini-card" key={bond.id}>
                  <h3>{bond.amount.value}</h3>
                  <dl className="field-list">
                    <FieldWithSources label="Purchaser / source" fact={bond.purchaser} />
                    <FieldWithSources label="Redeemed at" fact={bond.redeemedAt} />
                    <FieldWithSources label="Confidence" fact={bond.crossMatchConfidence} />
                  </dl>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
