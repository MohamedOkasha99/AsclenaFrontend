/**
 * Declarative gate for permission/role-scoped UI.
 *
 *   <RoleGate roles={["admin","doctor"]}>...</RoleGate>
 *   <RoleGate permission="patients:write">...</RoleGate>
 *
 * For *route* gating, use a layout route's `beforeLoad` instead — this
 * component only hides UI, it does not prevent navigation.
 */
import type { ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { Permission, UserRole } from "@/types/api";

interface Props {
  roles?: UserRole | UserRole[];
  permission?: Permission | Permission[];
  fallback?: ReactNode;
  children: ReactNode;
}

export function RoleGate({ roles, permission, fallback = null, children }: Props) {
  const { hasRole, hasPermission } = useAuth();
  const roleOk = roles ? hasRole(roles) : true;
  const permOk = permission ? hasPermission(permission) : true;
  if (!roleOk || !permOk) return <>{fallback}</>;
  return <>{children}</>;
}