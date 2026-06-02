import { parseJsonBody } from "@/lib/api-helpers";
import { getSourceRegistryDetailPageData } from "@/lib/repository";
import { z } from "zod";

const refreshSchema = z.object({
  scope: z.string().min(1),
  slug: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, refreshSchema);
  if (!parsed.success) {
    return parsed.response;
  }

  const sourcePlan =
    parsed.data.scope === "source" ? getSourceRegistryDetailPageData(parsed.data.slug) : null;

  return Response.json({
    ok: true,
    queued: true,
    runId: `refresh-${crypto.randomUUID()}`,
    received: parsed.data,
    message: sourcePlan
      ? "Refresh request accepted. Use the manual ingest command below to fetch a fresh source snapshot."
      : "Refresh request accepted by the scaffolded admin API.",
    manualCommand: sourcePlan?.refreshRecipe.command ?? null,
    manualOutputPath: sourcePlan?.refreshRecipe.outputPath ?? null,
    refreshUrl: sourcePlan?.refreshRecipe.refreshUrl ?? null,
    notes: sourcePlan?.refreshRecipe.notes ?? [],
  });
}
