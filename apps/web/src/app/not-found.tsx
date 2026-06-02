import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-stack">
      <section className="panel empty-panel">
        <h1>Nothing published at this route yet.</h1>
        <p>
          Try the search page or return to the homepage to browse the current reviewed fixture
          records.
        </p>
        <Link className="inline-link" href="/">
          Back to homepage
        </Link>
      </section>
    </div>
  );
}

