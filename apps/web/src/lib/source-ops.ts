import type { TrackedSourceRecord } from "@/lib/types";

export type SourceRefreshRecipe = {
  command: string;
  outputPath: string;
  refreshUrl: string;
  notes: string[];
};

const refreshUrlOverrides: Record<string, string> = {
  "eci-affidavit-portal": "https://affidavit.eci.gov.in/",
  "myneta-lok-sabha-2024":
    "https://www.myneta.info/LokSabha2024/candidate.php?candidate_id=8974",
  "digital-sansad-lok-sabha": "https://sansad.in/ls/members",
  "digital-sansad-rajya-sabha": "https://sansad.in/rs/members",
  "eci-party-finance-filings": "https://www.eci.gov.in/",
  "adr-party-watch": "https://adrindia.org/content/faqs",
  "eci-electoral-bonds": "https://elections24.eci.gov.in/eci-updates.html",
  "curated-news": "https://apnews.com/",
  "court-status-review": "https://services.ecourts.gov.in/ecourtindia_v6/",
};

export function buildSourceRefreshRecipe(source: TrackedSourceRecord): SourceRefreshRecipe {
  const refreshUrl = refreshUrlOverrides[source.slug] ?? source.homepageUrl.value;
  const outputPath = `workers/ingest/output/${source.slug}.json`;
  const notes = [
    `Refresh scope: source/${source.slug}`,
    `Source family: ${source.sourceFamily}`,
    `Authority: ${source.authority.value}`,
  ];

  if (source.mirrorOf) {
    notes.push(`Mirror source: prefer upstream ${source.mirrorOf} for canonical current display.`);
  }

  return {
    refreshUrl,
    outputPath,
    notes,
    command: [
      "cd workers/ingest",
      "python -m infotracker_ingest.cli refresh-source",
      `--slug ${source.slug}`,
      `--url "${refreshUrl}"`,
      `--output "${outputPath}"`,
    ].join(" "),
  };
}
