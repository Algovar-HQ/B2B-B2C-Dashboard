import type { ApiErrorDetail, ApiErrorResponse } from "@/types/api";

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details: ApiErrorDetail[];
  public readonly requestId?: string;
  public readonly path?: string;

  constructor(params: {
    message: string;
    statusCode: number;
    code?: string;
    details?: ApiErrorDetail[];
    requestId?: string;
    path?: string;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.statusCode = params.statusCode;
    this.code = params.code ?? "INTERNAL_ERROR";
    this.details = params.details ?? [];
    this.requestId = params.requestId;
    this.path = params.path;
  }
}

export function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.success === false &&
    typeof candidate.status_code === "number" &&
    typeof candidate.error === "object" &&
    candidate.error !== null
  );
}

export async function parseApiError(response: Response): Promise<ApiError> {
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (isApiErrorResponse(body)) {
    return new ApiError({
      message: body.error.message,
      statusCode: body.status_code,
      code: body.error.code,
      details: body.error.details,
      requestId: body.request_id,
      path: body.path,
    });
  }

  return new ApiError({
    message: response.statusText || "Request failed",
    statusCode: response.status,
    code: `HTTP_${response.status}`,
  });
}
