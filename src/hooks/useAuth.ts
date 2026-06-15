/**
 * Reactive auth hook.
 *
 * Subscribes to the session store so any component re-renders when login,
 * logout, or a token refresh happens. Components must NOT call
 * `getSession()` directly during render — that snapshot won't update.
 */
import { useSyncExternalStore } from "react";
import {
  getSession,
  onSessionChange,
} from "@/lib/auth/session";
import type { AuthSession, Permission, UserRole } from "@/types/api";

function subscribe(cb: () => void) {
  return onSessionChange(cb);
}

function snapshot(): AuthSession | null {
  return getSession();
}

function serverSnapshot(): AuthSession | null {
  return null;
}

export interface UseAuth {
  session: AuthSession | null;
  isAuthenticated: boolean;
  role: UserRole | null;
  hasRole: (role: UserRole | UserRole[]) => boolean;
  hasPermission: (perm: Permission | Permission[]) => boolean;
}

/** Default role→permission mapping. Backend can override by sending
 *  `permissions` on the session envelope. */
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    "patients:read",
    "patients:write",
    "patients:delete",
    "labs:read",
    "labs:write",
    "imaging:read",
    "imaging:write",
    "ai:use",
    "appointments:manage",
    "users:manage",
  ],
  doctor: [
    "patients:read",
    "patients:write",
    "labs:read",
    "imaging:read",
    "ai:use",
    "appointments:manage",
  ],
  nurse: ["patients:read", "labs:read", "imaging:read", "appointments:manage"],
  lab: ["patients:read", "labs:read", "labs:write"],
  radiology: ["patients:read", "imaging:read", "imaging:write"],
  receptionist: ["patients:read", "appointments:manage"],
};

export function useAuth(): UseAuth {
  const session = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const role = session?.role ?? null;
  const grants = session?.permissions ?? (role ? ROLE_PERMISSIONS[role] : []);

  return {
    session,
    isAuthenticated: !!session,
    role,
    hasRole: (r) => {
      if (!role) return false;
      return Array.isArray(r) ? r.includes(role) : r === role;
    },
    hasPermission: (p) => {
      const wanted = Array.isArray(p) ? p : [p];
      return wanted.every((w) => grants.includes(w));
    },
  };
}