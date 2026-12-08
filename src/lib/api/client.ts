import { env } from "@/lib/env";
import { ApiError, parseApiError } from "@/lib/api/errors";
import { tokenStorage } from "@/lib/auth/token-storage";

export type QueryValue = string | number | boolean | null | undefined;

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: Record<string, QueryValue>;
  skipAuth?: boolean;
  skipRefresh?: boolean;
  timeoutMs?: number;
}

let refreshInFlight: Promise<string | null> | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setOnUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const normalizedBase = env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${normalizedBase}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const response = await fetch(buildUrl("/auth/refresh"), {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        tokenStorage.clear();
        unauthorizedHandler?.();
        return null;
      }

      const data = (await response.json()) as {
        tokens?: { access_token?: string } | null;
      };
      const nextToken = data.tokens?.access_token ?? null;
      tokenStorage.setAccessToken(nextToken);
      return nextToken;
    } catch {
      tokenStorage.clear();
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    body,
    query,
    skipAuth = false,
    skipRefresh = false,
    timeoutMs = 25_000,
    signal: externalSignal,
    headers: customHeaders,
    ...fetchInit
  } = options;

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const headers = new Headers(customHeaders);
  if (!isFormData && body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const accessToken = tokenStorage.getAccessToken();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  const execute = async (): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener("abort", onExternalAbort, {
          once: true,
        });
      }
    }

    try {
      return await fetch(buildUrl(path, query), {
        ...fetchInit,
        headers,
        credentials: "include",
        signal: controller.signal,
        body:
          body === undefined
            ? undefined
            : isFormData
              ? body
              : JSON.stringify(body),
      });
    } catch (error) {
      if (
        error instanceof DOMException &&
        error.name === "AbortError" &&
        !externalSignal?.aborted
      ) {
        throw new ApiError({
          message:
            "Request timed out waiting for the backend server. Check Render logs (SMTP/Redis) and try again.",
          statusCode: 408,
          code: "REQUEST_TIMEOUT",
        });
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
      externalSignal?.removeEventListener("abort", onExternalAbort);
    }
  };

  let response = await execute();

  if (response.status === 401 && !skipAuth && !skipRefresh) {
    const refreshedToken = await refreshAccessToken();
    if (refreshedToken) {
      headers.set("Authorization", `Bearer ${refreshedToken}`);
      response = await execute();
    } else {
      unauthorizedHandler?.();
    }
  }

  if (!response.ok) {
    throw await parseApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
