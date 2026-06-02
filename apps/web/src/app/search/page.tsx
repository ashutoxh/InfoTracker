import Link from "next/link";
import { SourceBadge } from "@/components/source-badge";
import { getSearchPageData } from "@/lib/repository";

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
    party?: string;
    state?: string;
    type?: "all" | "politician" | "party" | "state" | "election" | "candidacy";
    status?: "all" | "active" | "inactive";
    election?: string;
    year?: string;
    body?: string;
    winner?: "all" | "yes" | "no";
    recontesting?: "all" | "yes" | "no";
  }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const data = getSearchPageData(params);

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Search</p>
            <h1>Hybrid search across people, elections, candidacies, and party-watch data</h1>
          </div>
          <p>
            Sensitive queries still require structured support from affidavit-backed sections. News
            metadata and finance records can assist ranking, but they do not create unsupported
            allegation labels on their own.
          </p>
        </div>
        <form className="filter-grid" action="/search">
          <input
            type="search"
            name="q"
            defaultValue={data.query}
            placeholder="Try Rahul Gandhi, Lok Sabha 2024, inactive BJP, defamation, bonds..."
          />
          <select name="type" defaultValue={data.selectedType}>
            <option value="all">All entity types</option>
            <option value="politician">Politicians</option>
            <option value="party">Parties</option>
            <option value="state">States</option>
            <option value="election">Elections</option>
            <option value="candidacy">Candidacies</option>
          </select>
          <select name="status" defaultValue={data.selectedStatus}>
            <option value="all">All statuses</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
          <select name="party" defaultValue={data.selectedParty}>
            <option value="">All parties</option>
            {data.parties.map((party) => (
              <option value={party.id} key={party.id}>
                {party.name.value}
              </option>
            ))}
          </select>
          <select name="state" defaultValue={data.selectedState}>
            <option value="">All states</option>
            {data.states.map((state) => (
              <option value={state.id} key={state.id}>
                {state.name.value}
              </option>
            ))}
          </select>
          <select name="election" defaultValue={data.selectedElection}>
            <option value="">All elections</option>
            {data.elections.map((election) => (
              <option value={election.id} key={election.id}>
                {election.name.value}
              </option>
            ))}
          </select>
          <input name="year" defaultValue={data.selectedYear} placeholder="Year or cycle" />
          <input name="body" defaultValue={data.selectedBody} placeholder="Lok Sabha, Rajya Sabha..." />
          <select name="winner" defaultValue={data.selectedWinner}>
            <option value="all">All outcomes</option>
            <option value="yes">Winners only</option>
            <option value="no">Non-winners only</option>
          </select>
          <select name="recontesting" defaultValue={data.selectedRecontesting}>
            <option value="all">All re-contesting states</option>
            <option value="yes">Re-contesting only</option>
            <option value="no">First-time / not marked</option>
          </select>
          <button className="action-button" type="submit">
            Run search
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Results</p>
            <h2>{data.results.length} matched entities</h2>
          </div>
        </div>
        {data.results.length === 0 ? (
          <div className="empty-panel">
            <p>
              No result cleared the current evidence threshold. Try an exact name, an election, a
              party, an archive status, or a structured category like <code>defamation</code>.
            </p>
          </div>
        ) : (
          <div className="stack-list">
            {data.results.map((result) => (
              <article className="entity-card" key={`${result.ownerType}-${result.id}`}>
                <div className="card-header">
                  <div>
                    <p className="entity-kind">{result.ownerType}</p>
                    <h3>{result.title}</h3>
                  </div>
                  <div className="score-chip">score {Math.round(result.score)}</div>
                </div>
                <p className="entity-summary">{result.summary}</p>
                <div className="chip-row">
                  {result.metrics.map((metric) => (
                    <span className="pill" key={metric}>
                      {metric}
                    </span>
                  ))}
                </div>
                <div className="reason-list">
                  {result.reasons.map((reason, index) => (
                    <div className="reason-row" key={`${reason.label}-${index}`}>
                      <div>
                        <strong>{reason.label}</strong>
                        <p>{reason.summary}</p>
                      </div>
                      <SourceBadge sources={reason.sources} />
                    </div>
                  ))}
                </div>
                <Link className="inline-link" href={result.href}>
                  Open matched entity
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
