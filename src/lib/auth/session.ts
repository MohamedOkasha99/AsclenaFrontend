/**
 * Lightweight client-side auth session store.
 *
 * Backend integration:
 *   - On successful POST /auth/login or /auth/register, call setSession(...)
 *     with the returned tokens + user.
 *   - The api client (src/lib/api.ts) reads getAccessToken() on every request
 *     and attaches it as `Authorization: Bearer <token>`.
 *   - On 401 responses the api client calls clearSession() and dispatches
 *     an "asclena:unauthorized" event so route guards can redirect to /login.
 *
 * Storage: localStorage by default. Swap for httpOnly cookies + a server-set
 * session route when the backend supports it — only this file needs to change.
 */

import type { AuthSession } from "@/types/api";

const STORAGE_KEY = "asclena.session.v1";

type Listener = (session: AuthSession | null) => void;
const listeners = new Set<Listener>();

/**
 * Cached snapshot. `useSyncExternalStore` requires a stable reference
 * between calls until the store actually changes — returning a fresh
 * JSON.parse() result every time triggers an infinite render loop
 * (React error #185).
 */
let cached: AuthSession | null = null;
let cachedRaw: string | null = null;
let hydrated = false;

function isBrowser() {
  return typeof window !== "undefined";
}

function read(): AuthSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (hydrated && raw === cachedRaw) return cached;
    cachedRaw = raw;
    cached = raw ? (JSON.parse(raw) as AuthSession) : null;
    hydrated = true;
    return cached;
  } catch {
    return null;
  }
}

function write(session: AuthSession | null) {
  if (!isBrowser()) return;
  if (session) {
    const raw = JSON.stringify(session);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cached = session;
  } else {
    window.localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    cached = null;
  }
  hydrated = true;
  listeners.forEach((l) => l(session));
}

export function getSession(): AuthSession | null {
  return read();
}

export function setSession(session: AuthSession) {
  write(session);
}

export function clearSession() {
  write(null);
}

export function getAccessToken(): string | null {
  return read()?.tokens.access_token ?? null;
}

export function getRefreshToken(): string | null {
  return read()?.tokens.refresh_token ?? null;
}

/** Update only the token portion of the session (used after refresh). */
export function updateSessionTokens(tokens: AuthSession["tokens"]) {
  const current = read();
  if (!current) return;
  write({ ...current, tokens });
}

export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

/** Subscribe to session changes. Returns an unsubscribe function. */
export function onSessionChange(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Fired by the api client when the server returns 401. */
export const UNAUTHORIZED_EVENT = "asclena:unauthorized";

export function dispatchUnauthorized() {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
}