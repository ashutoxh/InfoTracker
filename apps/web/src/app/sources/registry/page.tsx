import Link from "next/link";
import { SourceBadge } from "@/components/source-badge";
import { getSourceRegistryPageData } from "@/lib/repository";

export default function SourceRegistryPage() {
  const { sources } = getSourceRegistryPageData();

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Source registry</p>
            <h1>Primary, mirror, and enrichment source families</h1>
          </div>
          <p>
            MyNeta is tracked as a secondary ADR mirror. Official ECI affidavits and official
            legislature directories remain the canonical upstream sources when conflicts arise.
          </p>
        </div>
        <div className="stack-list">
          {sources.map((source) => (
            <article className="entity-card" key={source.id}>
              <div className="card-header">
                <div>
                  <p className="entity-kind">{source.sourceFamily}</p>
                  <h2>{source.name.value}</h2>
                </div>
                <SourceBadge sources={source.name.sources} />
              </div>
              <p>{source.notes.value}</p>
              <div className="chip-row">
                <span className="pill">{source.primaryRank.value}</span>
                <span className="pill">{source.refreshStrategy.value}</span>
                <span className="pill">{source.activityStatus.value}</span>
              </div>
              <p className="subtle-text">{source.publishesTo.value}</p>
              <Link className="inline-link" href={`/sources/registry/${source.slug}`}>
                Open source details
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
