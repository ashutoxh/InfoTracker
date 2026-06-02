import Link from "next/link";
import { FieldWithSources } from "@/components/field-with-sources";
import { getMinisterAssetsPageData } from "@/lib/repository";

export default function MinisterAssetsPage() {
  const { records } = getMinisterAssetsPageData();

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Minister assets</p>
            <h1>Seeded minister-watch dataset</h1>
          </div>
          <p>
            This first cut is seeded from 2024 election affidavits and keeps the source limitation
            explicit until a dedicated minister disclosure source family is added.
          </p>
        </div>
        <div className="stack-list">
          {records.map((record) => (
            <article className="entity-card" key={record.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">Minister asset watch</p>
                  <h3>{record.politician?.name.value ?? "Unknown person"}</h3>
                </div>
                {record.politician ? (
                  <Link className="inline-link" href={`/politicians/${record.politician.slug}`}>
                    Canonical profile
                  </Link>
                ) : null}
              </div>
              <dl className="field-list">
                <FieldWithSources label="Office basis" fact={record.office} />
                <FieldWithSources label="Declaration year" fact={record.declarationYear} />
                <FieldWithSources label="Total assets" fact={record.totalAssets} />
                <FieldWithSources label="Notes" fact={record.notes} />
              </dl>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
