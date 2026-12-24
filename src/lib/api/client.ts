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

interface RefreshTokenPayload {
  tokens?: { access_token?: string } | null;
}

let refreshInFlight: Promise<RefreshTokenPayload> | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setOnUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function getApiBaseUrl(): string {
  // Route browser requests through the same-origin /api/v1 proxy so HttpOnly
  // refresh cookies remain first-party across Vercel and Render deployments.
  if (typeof window !== "undefined") {
    return `${window.location.origin}/api/v1`;
  }
  return env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const normalizedBase = getApiBaseUrl();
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

export async function refreshSession<
  T extends RefreshTokenPayload = RefreshTokenPayload,
>(): Promise<T> {
  if (refreshInFlight) return refreshInFlight as Promise<T>;

  refreshInFlight = (async () => {
    const data = await apiRequest<T>("/auth/refresh", {
      method: "POST",
      body: {},
      skipAuth: true,
      skipRefresh: true,
    });
    const nextToken = data.tokens?.access_token ?? null;
    tokenStorage.setAccessToken(nextToken);
    return data;
  })().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight as Promise<T>;
}

export async function refreshAccessToken(): Promise<string | null> {
  try {
    const data = await refreshSession();
    return data.tokens?.access_token ?? null;
  } catch (error) {
    tokenStorage.clear();
    if (error instanceof ApiError) {
      unauthorizedHandler?.();
    }
    return null;
  }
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
