import Link from "next/link";
import { FieldWithSources } from "@/components/field-with-sources";
import { getBondsPageData } from "@/lib/repository";

export default function BondsPage() {
  const { records } = getBondsPageData();

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Electoral bonds</p>
            <h1>Primary disclosures with compiled comparison notes</h1>
          </div>
          <p>
            The public view preserves the distinction between primary ECI disclosure notes and
            secondary ADR aggregate matching. Confidence stays visible at the row level.
          </p>
        </div>
        <div className="stack-list">
          {records.map((record) => (
            <article className="entity-card" key={record.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">Party bond view</p>
                  <h3>{record.party?.name.value ?? "Unknown party"}</h3>
                </div>
                <Link className="inline-link" href={`/parties/${record.party?.slug}/finance`}>
                  Party finance
                </Link>
              </div>
              <dl className="field-list">
                <FieldWithSources label="Amount" fact={record.amount} />
                <FieldWithSources label="Purchaser / source" fact={record.purchaser} />
                <FieldWithSources label="Redeemed at" fact={record.redeemedAt} />
                <FieldWithSources label="Tranche" fact={record.tranche} />
                <FieldWithSources label="Cross-match confidence" fact={record.crossMatchConfidence} />
                <FieldWithSources label="Notes" fact={record.notes} />
              </dl>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
