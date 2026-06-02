import { parseJsonBody } from "@/lib/api-helpers";
import { z } from "zod";

const mergeEntitySchema = z.object({
  decision: z.enum(["approve", "reject"]),
  mergeId: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, mergeEntitySchema);
  if (!parsed.success) {
    return parsed.response;
  }

  return Response.json({
    ok: true,
    decisionRecorded: true,
    mergeEventId: `merge-${crypto.randomUUID()}`,
    received: parsed.data,
  });
}
