/**
 * Auth service — integration-ready.
 *
 * Routes calls through the typed `api` client (so 401s clear the session
 * automatically), validates input with the shared zod schemas, and persists
 * the returned session via the session store.
 *
 * Until `VITE_API_BASE_URL` is set we fall back to a mock backend so the
 * UI is fully exercisable in preview. Flip `VITE_USE_MOCK_AUTH=false`
 * (and set `VITE_API_BASE_URL`) to switch to the real API — no UI changes.
 */

import { api, AsclenaApiError } from "@/lib/api";
import { getSession, setSession, clearSession } from "@/lib/auth/session";
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "@/lib/validation/auth";
import type { AuthSession, AuthTokens, UserRole } from "@/types/api";

const USE_MOCK =
  (import.meta.env.VITE_USE_MOCK_AUTH as string | undefined) !== "false" &&
  !import.meta.env.VITE_API_BASE_URL;

function mockSession(input: {
  email: string;
  first_name: string;
  last_name: string;
}): AuthSession {
  return {
    user_id: `u_${Math.random().toString(36).slice(2, 10)}`,
    email: input.email,
    first_name: input.first_name,
    last_name: input.last_name,
    role: "doctor",
    tokens: {
      access_token: `mock.${btoa(input.email)}.${Date.now()}`,
      expires_at: new Date(Date.now() + 3600_000).toISOString(),
    },
  };
}

/**
 * Normalise whatever the backend returns into our internal `AuthSession`.
 *
 * We can't assume the exact response shape, so we accept the most common
 * variants seen in the wild:
 *   - { access_token, refresh_token?, expires_at?, user: {...} }
 *   - { accessToken, refreshToken?, user: {...} }
 *   - { token, user }
 *   - flat: { access_token, user_id, email, role, ... }
 *   - wrapped: { data: <any of the above> }
 */
function pick<T = unknown>(obj: Record<string, unknown>, ...keys: string[]): T | undefined {
  for (const k of keys) {
    const v = obj[k];
    if (v !== undefined && v !== null && v !== "") return v as T;
  }
  return undefined;
}

function normaliseRole(role: unknown): UserRole {
  const r = String(role ?? "").toLowerCase();
  const allowed: UserRole[] = [
    "doctor",
    "admin",
    "nurse",
    "lab",
    "radiology",
    "receptionist",
  ];
  return (allowed as string[]).includes(r) ? (r as UserRole) : "doctor";
}

function normaliseAuthResponse(payload: unknown, fallbackEmail: string): AuthSession {
  const root = (payload && typeof payload === "object" ? payload : {}) as Record<
    string,
    unknown
  >;
  const body =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : root;

  const userObj =
    (body.user && typeof body.user === "object"
      ? (body.user as Record<string, unknown>)
      : body.profile && typeof body.profile === "object"
        ? (body.profile as Record<string, unknown>)
        : body) ?? {};

  const tokensObj =
    body.tokens && typeof body.tokens === "object"
      ? (body.tokens as Record<string, unknown>)
      : body;

  const access_token = pick<string>(
    tokensObj,
    "access_token",
    "accessToken",
    "token",
    "jwt",
    "id_token",
    "idToken",
  );

  if (!access_token) {
    throw new AsclenaApiError(500, {
      code: "MALFORMED_AUTH_RESPONSE",
      message: "Sign-in succeeded but no access token was returned.",
    });
  }

  const refresh_token = pick<string>(
    tokensObj,
    "refresh_token",
    "refreshToken",
  );
  const expires_at = pick<string>(
    tokensObj,
    "expires_at",
    "expiresAt",
    "expiry",
    "expires",
  );
  const expires_in = pick<number | string>(tokensObj, "expires_in", "expiresIn");

  const tokens: AuthTokens = {
    access_token,
    refresh_token,
    expires_at:
      expires_at ??
      (expires_in
        ? new Date(Date.now() + Number(expires_in) * 1000).toISOString()
        : undefined),
  };

  const first_name =
    pick<string>(userObj, "first_name", "firstName", "given_name", "givenName") ?? "";
  const last_name =
    pick<string>(userObj, "last_name", "lastName", "family_name", "familyName") ?? "";
  const fullName = pick<string>(userObj, "full_name", "fullName", "name");
  const [fnFromFull = "", lnFromFull = ""] = (fullName ?? "").split(/\s+/, 2);

  return {
    user_id:
      pick<string>(userObj, "user_id", "userId", "id", "_id", "uuid") ?? "",
    email: pick<string>(userObj, "email", "email_address") ?? fallbackEmail,
    first_name: first_name || fnFromFull,
    last_name: last_name || lnFromFull,
    role: normaliseRole(pick(userObj, "role", "user_role", "userRole", "type")),
    permissions: pick<AuthSession["permissions"]>(userObj, "permissions"),
    tokens,
  };
}

export async function loginUser(raw: LoginInput): Promise<AuthSession> {
  const data = loginSchema.parse(raw);

  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 600));
    if (data.email.toLowerCase() === "blocked@asclena.dev") {
      throw new AsclenaApiError(401, {
        code: "INVALID_CREDENTIALS",
        message: "Email or password is incorrect.",
      });
    }
    const session = mockSession({
      email: data.email,
      first_name: "Jane",
      last_name: "Doe",
    });
    setSession(session);
    return session;
  }

  const payload = await api.post<unknown>("/auth/login", data, { anonymous: true });
  const session = normaliseAuthResponse(payload, data.email);
  setSession(session);
  return session;
}

export async function registerUser(raw: RegisterInput): Promise<AuthSession> {
  const data = registerSchema.parse(raw);

  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 800));
    if (data.email.toLowerCase() === "taken@asclena.dev") {
      throw new AsclenaApiError(409, {
        code: "EMAIL_TAKEN",
        message: "An account with this email already exists.",
      });
    }
    const session = mockSession({
      email: data.email,
      first_name: data.firstName,
      last_name: data.lastName,
    });
    setSession(session);
    return session;
  }

  const payload = await api.post<unknown>(
    "/auth/signup",
    {
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      phone: data.phone,
      password: data.password,
      age: data.age,
      gender: data.gender,
      role: data.role,
      national_id: data.nationalId,
      license_number: data.licenseNumber,
      specialty: data.specialty,
      is_active: true,
    },
    { anonymous: true },
  );
  const session = normaliseAuthResponse(payload, data.email);
  setSession(session);
  return session;
}

/**
 * Re-fetch the authenticated user from `/me` (used to validate a persisted
 * session on app start). Returns null if the call fails — the api client
 * will already have cleared the session on 401.
 */
export async function fetchCurrentUser(): Promise<AuthSession | null> {
  if (USE_MOCK) return null;
  try {
    const existing = getSession();
    if (!existing) return null;
    // Backend exposes the current-user endpoint at /users/me
    const payload = await api.get<unknown>("/users/me");
    const refreshed = normaliseAuthResponse(
      // /me typically returns just the user — merge in existing tokens so the
      // normaliser doesn't reject the response for missing access_token.
      { ...(payload as object), tokens: existing.tokens },
      existing.email,
    );
    setSession(refreshed);
    return refreshed;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  // Backend has no /auth/logout endpoint yet — local clear is sufficient.
  clearSession();
}

/* ------------------------------------------------------------------ */
/* Password reset + Google sign-in profile completion                  */
/* ------------------------------------------------------------------ */

export async function requestPasswordReset(email: string): Promise<void> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 400));
    return;
  }
  await api.post("/auth/forget-password", { email }, { anonymous: true });
}

export interface CompleteProfileInput {
  role: UserRole;
  age: number;
  gender: "male" | "female" | "other";
  national_id: string;
  phone: string;
}

export async function completeGoogleProfile(input: CompleteProfileInput): Promise<AuthSession> {
  const payload = await api.patch<unknown>("/auth/complete-profile", input);
  const existing = getSession();
  const session = normaliseAuthResponse(
    { ...(payload as object), tokens: existing?.tokens },
    existing?.email ?? "",
  );
  setSession(session);
  return session;
}