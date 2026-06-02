import { parseJsonBody } from "@/lib/api-helpers";
import { z } from "zod";

const reviewCaseStatusSchema = z.object({
  decision: z.enum(["approve", "internal_only", "reject"]),
  caseId: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, reviewCaseStatusSchema);
  if (!parsed.success) {
    return parsed.response;
  }

  return Response.json({
    ok: true,
    decisionRecorded: true,
    reviewId: `case-review-${crypto.randomUUID()}`,
    received: parsed.data,
  });
}
