import { Link, useLocation } from "@tanstack/react-router";
import { Home, Users, MessageSquare, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLogout } from "@/lib/mutations";
import type { Permission } from "@/types/api";

type NavKey = "home" | "patients" | "asclena" | "settings";

const items: Array<{
  key: NavKey;
  label: string;
  icon: typeof Home;
  to: "/dashboard" | "/asclena" | "/patients";
  matchPrefix?: string;
  /** When set, the item is hidden unless the user has the permission. */
  permission?: Permission;
}> = [
  { key: "home", label: "Home", icon: Home, to: "/dashboard" },
  {
    key: "patients",
    label: "Patients",
    icon: Users,
    to: "/patients",
    matchPrefix: "/patients",
    permission: "patients:read",
  },
  {
    key: "asclena",
    label: "Asclena",
    icon: MessageSquare,
    to: "/asclena",
    matchPrefix: "/asclena",
    permission: "ai:use",
  },
  { key: "settings", label: "Settings", icon: Settings, to: "/dashboard" },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  const { hasPermission, session } = useAuth();
  const logout = useLogout();

  const visibleItems = items.filter(
    (it) => !it.permission || hasPermission(it.permission),
  );

  return (
    <aside className="w-20 bg-navy-900 text-white flex flex-col items-center py-6 shrink-0">
      <nav className="flex-1 flex flex-col items-center gap-2 mt-12">
        {visibleItems.map((it) => {
          const Icon = it.icon;
          const isActive = it.matchPrefix
            ? pathname.startsWith(it.matchPrefix)
            : pathname === it.to;
          return (
            <Link
              key={it.key}
              to={it.to}
              className={`group flex flex-col items-center gap-1 w-16 py-2.5 rounded-lg transition-colors ${
                isActive
                  ? "text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <Icon
                className={`w-6 h-6 transition-transform ${
                  isActive ? "scale-110" : "group-hover:scale-105"
                }`}
              />
              <span className="text-[11px] font-medium">{it.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout — anchored at the bottom; only render when authenticated. */}
      {session ? (
        <button
          type="button"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          aria-label="Log out"
          title="Log out"
          className="group flex flex-col items-center gap-1 w-16 py-2.5 rounded-lg text-white/60 hover:text-white transition-colors disabled:opacity-60"
        >
          <LogOut className="w-6 h-6 group-hover:scale-105 transition-transform" />
          <span className="text-[11px] font-medium">
            {logout.isPending ? "…" : "Logout"}
          </span>
        </button>
      ) : null}
    </aside>
  );
}