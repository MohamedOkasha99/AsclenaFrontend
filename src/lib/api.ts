/**
 * Asclena typed HTTP client.
 *
 * Single chokepoint for every call to the Asclena backend. Components and
 * service modules should NEVER call `fetch` directly — go through `api.*`
 * so that auth headers, error envelopes, timeouts, and 401 handling stay
 * consistent.
 *
 * Configuration:
 *   VITE_API_BASE_URL — backend base URL, e.g. https://api.asclena.dev
 *     If unset, requests go to the current origin (useful for proxying
 *     through Vite in dev).
 */

import {
  clearSession,
  dispatchUnauthorized,
  getAccessToken,
  getRefreshToken,
  updateSessionTokens,
} from "@/lib/auth/session";
import type { ApiError, AuthTokens } from "@/types/api";

const BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export class AsclenaApiError extends Error {
  code: string;
  status: number;
  details?: Record<string, unknown>;
  requestId?: string;

  constructor(status: number, body: ApiError) {
    super(body.message || "Request failed");
    this.name = "AsclenaApiError";
    this.status = status;
    this.code = body.code || `HTTP_${status}`;
    this.details = body.details;
    this.requestId = body.request_id;
  }
}

type Query = Record<string, string | number | boolean | null | undefined>;

interface RequestOptions {
  query?: Query;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Skip auth header even if a session exists (e.g. /auth/login). */
  anonymous?: boolean;
  /** Override timeout in ms. Default 60s. */
  timeoutMs?: number;
}

function buildUrl(path: string, query?: Query): string {
  const url = new URL(
    path.startsWith("http") ? path : `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`,
    BASE_URL ? undefined : typeof window !== "undefined" ? window.location.origin : "http://localhost",
  );
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

async function parseErrorBody(res: Response): Promise<ApiError> {
  try {
    const data = (await res.json()) as Partial<ApiError> & { error?: Partial<ApiError> };
    const envelope = data.error ?? data;
    return {
      code: envelope.code ?? `HTTP_${res.status}`,
      message: envelope.message ?? res.statusText ?? "Request failed",
      details: envelope.details,
      request_id: envelope.request_id,
    };
  } catch {
    return { code: `HTTP_${res.status}`, message: res.statusText || "Request failed" };
  }
}

async function request<T>(
  method: string,
  path: string,
  opts: RequestOptions = {},
  _retry = false,
): Promise<T> {
  const { query, body, headers = {}, signal, anonymous, timeoutMs = 60_000 } = opts;

  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined && !(body instanceof FormData)) {
    finalHeaders["Content-Type"] = finalHeaders["Content-Type"] ?? "application/json";
  }

  if (!anonymous) {
    const token = getAccessToken();
    if (token) finalHeaders["Authorization"] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers: finalHeaders,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
      credentials: "include",
    });
  } finally {
    clearTimeout(timeout);
  }

  if (res.status === 401 && !anonymous) {
    // Try to refresh once; if it succeeds, replay the original request.
    if (!_retry) {
      const refreshed = await tryRefresh();
      if (refreshed) {
        return request<T>(method, path, opts, true);
      }
    }
    clearSession();
    dispatchUnauthorized();
  }

  if (!res.ok) {
    throw new AsclenaApiError(res.status, await parseErrorBody(res));
  }

  if (res.status === 204) return undefined as T;

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await res.json()) as T;
  }
  return (await res.text()) as unknown as T;
}

export const api = {
  get: <T>(path: string, opts?: Omit<RequestOptions, "body">) =>
    request<T>("GET", path, opts),
  post: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, "body">) =>
    request<T>("POST", path, { ...opts, body }),
  put: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, "body">) =>
    request<T>("PUT", path, { ...opts, body }),
  patch: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, "body">) =>
    request<T>("PATCH", path, { ...opts, body }),
  delete: <T>(path: string, opts?: Omit<RequestOptions, "body">) =>
    request<T>("DELETE", path, opts),
};

export { BASE_URL as API_BASE_URL };

/* ------------------------------------------------------------------ */
/* Single-flight refresh-token interceptor.                           */
/*                                                                    */
/* On a 401 we ask the backend for a fresh access token using the     */
/* persisted refresh_token, then retry the original request once.     */
/* Concurrent 401s share the same in-flight refresh so we never fire  */
/* two refresh requests for the same expiry event.                    */
/* ------------------------------------------------------------------ */

let refreshInFlight: Promise<AuthTokens | null> | null = null;

async function tryRefresh(): Promise<AuthTokens | null> {
  const refresh_token = getRefreshToken();
  if (!refresh_token) return null;
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    try {
      const res = await fetch(buildUrl("/auth/refresh"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ refresh_token }),
        credentials: "include",
      });
      if (!res.ok) return null;
      const tokens = (await res.json()) as AuthTokens;
      updateSessionTokens(tokens);
      return tokens;
    } catch {
      return null;
    } finally {
      // Allow the next 401 to trigger another refresh attempt.
      setTimeout(() => {
        refreshInFlight = null;
      }, 0);
    }
  })();
  return refreshInFlight;
}