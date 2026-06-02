import { notFound } from "next/navigation";
import { FieldWithSources } from "@/components/field-with-sources";
import { getPartyFinancePageData } from "@/lib/repository";

type PartyFinancePageProps = {
  params: Promise<{ slug: string }>;
};

export default async function PartyFinancePage({ params }: PartyFinancePageProps) {
  const { slug } = await params;
  const data = getPartyFinancePageData(slug);

  if (!data) {
    notFound();
  }

  const { bonds, donations, filings, party } = data;

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Party finance</p>
            <h1>{party.name.value}</h1>
          </div>
          <p>
            Official contribution reports are treated as primary. Comparative bond views are shown
            with explicit source distinction and confidence notes.
          </p>
        </div>
        <dl className="field-list">
          <FieldWithSources label="Declared income" fact={party.financeSummary.declaredIncome} />
          <FieldWithSources label="Declared expenditure" fact={party.financeSummary.declaredExpenditure} />
          <FieldWithSources label="Electoral bonds" fact={party.financeSummary.electoralBondReceipts} />
          <FieldWithSources label="Large donors" fact={party.financeSummary.largeDonors} />
        </dl>
      </section>

      <section className="two-column">
        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Official filings</p>
              <h2>Contribution reports</h2>
            </div>
          </div>
          {filings.length === 0 ? (
            <div className="empty-panel">
              <p>No filing has been published for this party yet.</p>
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
                    <FieldWithSources label="Notes" fact={filing.notes} />
                  </dl>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="section-heading compact">
            <div>
              <p className="eyebrow">Large donors</p>
              <h2>Seeded donor cards</h2>
            </div>
          </div>
          {donations.length === 0 ? (
            <div className="empty-panel">
              <p>No donor card is published for this party yet.</p>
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
                    <FieldWithSources label="Notes" fact={donation.notes} />
                  </dl>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Electoral bonds</p>
            <h2>Compiled bond rows</h2>
          </div>
        </div>
        {bonds.length === 0 ? (
          <div className="empty-panel">
            <p>No bond row is published for this party yet.</p>
          </div>
        ) : (
          <div className="stack-list">
            {bonds.map((bond) => (
              <article className="entity-card" key={bond.id}>
                <h3>{bond.amount.value}</h3>
                <dl className="field-list">
                  <FieldWithSources label="Purchaser / source" fact={bond.purchaser} />
                  <FieldWithSources label="Redeemed at" fact={bond.redeemedAt} />
                  <FieldWithSources label="Tranche" fact={bond.tranche} />
                  <FieldWithSources label="Cross-match confidence" fact={bond.crossMatchConfidence} />
                  <FieldWithSources label="Notes" fact={bond.notes} />
                </dl>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
