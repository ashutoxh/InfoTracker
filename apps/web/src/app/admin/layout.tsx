import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="page-stack">
      <section className="panel admin-shell">
        <div className="admin-nav">
          <p className="eyebrow">Protected admin</p>
          <h1>Operations console</h1>
          <p>
            Access to `/admin` and `/api/admin/*` is fail-closed and requires
            `ADMIN_BASIC_USER` plus `ADMIN_BASIC_PASSWORD`.
          </p>
          <nav className="stack-list">
            <Link className="list-link" href="/admin/imports">
              Import runs
            </Link>
            <Link className="list-link" href="/admin/refresh">
              Refresh runs
            </Link>
            <Link className="list-link" href="/admin/review/evidence">
              Evidence review
            </Link>
            <Link className="list-link" href="/admin/review/case-status">
              Case-status review
            </Link>
            <Link className="list-link" href="/admin/entities">
              Entity merges
            </Link>
          </nav>
        </div>
        <div>{children}</div>
      </section>
    </div>
  );
}
