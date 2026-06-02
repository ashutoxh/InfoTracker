import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Public_Sans } from "next/font/google";
import { EvidenceDrawerProvider } from "@/components/evidence-drawer";
import { SiteShell } from "@/components/site-shell";
import { getDrawerData } from "@/lib/repository";
import "./globals.css";

const headingFont = Fraunces({
  variable: "--font-heading",
  subsets: ["latin"],
});

const bodyFont = Public_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

const monoFont = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "InfoTracker",
  description: "Accuracy-first political reference tracking for India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const drawerData = getDrawerData();

  return (
    <html
      lang="en"
      className={`${headingFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
      suppressHydrationWarning
    >
      <body>
        <EvidenceDrawerProvider
          evidenceItems={drawerData.evidenceItems}
          snapshots={drawerData.snapshots}
        >
          <SiteShell>{children}</SiteShell>
        </EvidenceDrawerProvider>
      </body>
    </html>
  );
}
