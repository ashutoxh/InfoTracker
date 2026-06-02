import Link from "next/link";
import { SourceBadge } from "@/components/source-badge";
import { getArchivePeoplePageData } from "@/lib/repository";

export default function ArchivePeoplePage() {
  const { politicians } = getArchivePeoplePageData();

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Archive</p>
            <h1>Inactive people</h1>
          </div>
          <p>
            People are never deleted from the public graph. When they leave the current elected
            roster, the canonical record moves here with contest history and source provenance
            intact.
          </p>
        </div>
        {politicians.length === 0 ? (
          <div className="empty-panel">
            <p>No inactive person is published in the current seed.</p>
          </div>
        ) : (
          <div className="stack-list">
            {politicians.map((politician) => (
              <article className="entity-card" key={politician.id}>
                <div className="card-header">
                  <div>
                    <p className="entity-kind">inactive</p>
                    <h3>{politician.name.value}</h3>
                  </div>
                  <SourceBadge
                    sources={politician.inactiveReason?.sources ?? politician.lastSeenAt.sources}
                  />
                </div>
                <p>{politician.inactiveReason?.value ?? "Inactive archive profile"}</p>
                <div className="chip-row">
                  <span className="pill">{politician.party.value}</span>
                  <span className="pill">{politician.constituency.value}</span>
                </div>
                <Link className="inline-link" href={`/politicians/${politician.slug}`}>
                  Open canonical profile
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
