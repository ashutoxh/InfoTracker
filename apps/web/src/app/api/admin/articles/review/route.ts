import { parseJsonBody } from "@/lib/api-helpers";
import { z } from "zod";

const reviewArticleSchema = z.object({
  decision: z.enum(["approve", "reject"]),
  evidenceId: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, reviewArticleSchema);
  if (!parsed.success) {
    return parsed.response;
  }

  return Response.json({
    ok: true,
    decisionRecorded: true,
    reviewId: `article-review-${crypto.randomUUID()}`,
    received: parsed.data,
  });
}
