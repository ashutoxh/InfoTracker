import { notFound } from "next/navigation";
import { formatDateTime } from "@/lib/format";
import { getSnapshotPageData } from "@/lib/repository";

type SnapshotPageProps = {
  params: Promise<{ snapshotId: string }>;
};

export default async function SnapshotPage({ params }: SnapshotPageProps) {
  const { snapshotId } = await params;
  const data = getSnapshotPageData(snapshotId);

  if (!data) {
    notFound();
  }

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Snapshot</p>
            <h1>{data.snapshot.title}</h1>
          </div>
          <p>{data.snapshot.description}</p>
        </div>
        <dl className="field-list">
          <div className="field-row">
            <dt>Source name</dt>
            <dd>{data.snapshot.sourceName}</dd>
          </div>
          <div className="field-row">
            <dt>Fetched at</dt>
            <dd>{formatDateTime(data.snapshot.fetchedAt)}</dd>
          </div>
          <div className="field-row">
            <dt>Parser version</dt>
            <dd>{data.snapshot.parserVersion}</dd>
          </div>
          <div className="field-row">
            <dt>Checksum</dt>
            <dd>{data.snapshot.checksum}</dd>
          </div>
          <div className="field-row">
            <dt>Record count</dt>
            <dd>{data.snapshot.recordCount}</dd>
          </div>
          <div className="field-row">
            <dt>Source link</dt>
            <dd>
              <a href={data.snapshot.sourceUrl} target="_blank" rel="noreferrer">
                {data.snapshot.sourceUrl}
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Evidence items</p>
            <h2>Published extract set</h2>
          </div>
        </div>
        <div className="stack-list">
          {data.evidenceItems.map((item) => (
            <article className="entity-card" key={item.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">{item.sourceKind}</p>
                  <h3>{item.sourceLabel}</h3>
                </div>
                <span className="score-chip">{item.reviewStatus}</span>
              </div>
              <p>{item.excerpt}</p>
              <dl className="field-list">
                <div className="field-row">
                  <dt>Extracted value</dt>
                  <dd>{item.extractedValue}</dd>
                </div>
                <div className="field-row">
                  <dt>Raw locator</dt>
                  <dd>{item.rawLocator}</dd>
                </div>
                <div className="field-row">
                  <dt>Fetched at</dt>
                  <dd>{formatDateTime(item.fetchedAt)}</dd>
                </div>
                <div className="field-row">
                  <dt>Checksum</dt>
                  <dd>{item.checksum}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
