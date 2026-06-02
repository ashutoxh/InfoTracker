import Link from "next/link";
import { getChromeStats } from "@/lib/repository";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const stats = getChromeStats();

  return (
    <div className="site-frame">
      <header className="topbar">
        <div className="brand-stack">
          <Link className="brand" href="/">
            InfoTracker
          </Link>
          <p className="brand-subtitle">
            Accuracy-first political reference tracking for India, with canonical people,
            contest history, party-watch data, and immutable source provenance.
          </p>
        </div>
        <nav className="topnav">
          <Link href="/search">Search</Link>
          <Link href="/elections">Elections</Link>
          <Link href="/search?type=party">Parties</Link>
          <Link href="/archive/people">Archive</Link>
          <Link href="/bonds">Bonds</Link>
          <Link href="/ministers/assets">Ministers</Link>
          <Link href="/sources/registry">Sources</Link>
          <Link href="/admin/imports">Admin</Link>
        </nav>
      </header>
      <div className="trust-strip">
        <span>{stats.politicians} canonical people tracked.</span>
        <span>{stats.elections} election hubs live.</span>
        <span>{stats.sources} tracked source families.</span>
        <span>{stats.snapshots} immutable snapshots loaded.</span>
      </div>
      <main className="page-shell">{children}</main>
    </div>
  );
}
