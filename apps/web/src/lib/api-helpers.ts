import { z } from "zod";

type ParseResult<T> =
  | { success: true; data: T }
  | { success: false; response: Response };

export function jsonError(
  status: number,
  error: string,
  extras?: Record<string, unknown>,
) {
  return Response.json(
    {
      ok: false,
      error,
      ...extras,
    },
    { status },
  );
}

export async function parseJsonBody<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<ParseResult<T>> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return {
      success: false,
      response: jsonError(400, "Invalid JSON body."),
    };
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return {
      success: false,
      response: jsonError(422, "Invalid request body.", {
        issues: parsed.error.issues,
      }),
    };
  }

  return {
    success: true,
    data: parsed.data,
  };
}

