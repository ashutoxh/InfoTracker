import { parseJsonBody } from "@/lib/api-helpers";
import { z } from "zod";

const importSchema = z.object({
  source: z.string().min(1),
  scope: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, importSchema);
  if (!parsed.success) {
    return parsed.response;
  }

  return Response.json({
    ok: true,
    queued: true,
    runId: `import-${crypto.randomUUID()}`,
    received: parsed.data,
    message: "Import request accepted by the scaffolded admin API.",
  });
}
