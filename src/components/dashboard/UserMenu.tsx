import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, UserCircle2 } from "lucide-react";
import { useLogout } from "@/lib/mutations";

type Props = {
  doctor: { full_name: string; role: string; avatar_url?: string };
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "—";
}

/**
 * Avatar chip with dropdown — reused across Dashboard, Patient detail, and Asclena pages.
 * Uses the doctor's avatar_url from the API; falls back to initials if missing.
 * "Sign out" clears the session via authService and routes back to /login.
 */
export default function UserMenu({ doctor }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const logoutMutation = useLogout();

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const handleSignOut = () => {
    setOpen(false);
    logoutMutation.mutate();
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-xl border border-border hover:bg-secondary/40 transition cursor-pointer"
      >
        {doctor.avatar_url ? (
          <img
            src={doctor.avatar_url}
            alt={doctor.full_name}
            width={40}
            height={40}
            loading="lazy"
            className="w-10 h-10 rounded-full object-cover ring-2 ring-white"
          />
        ) : (
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-full ring-2 ring-white bg-teal-500/15 text-teal-700 grid place-content-center text-sm font-bold"
          >
            {initials(doctor.full_name)}
          </span>
        )}
        <div className="hidden sm:block leading-tight pr-1 text-left">
          <p className="text-sm font-bold text-navy-900">{doctor.full_name}</p>
          <p className="text-xs text-muted-foreground">{doctor.role}</p>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] w-56 rounded-xl border border-border bg-white shadow-lg overflow-hidden z-50"
        >
          <div className="px-4 py-3 border-b border-border">
            <p className="text-sm font-bold text-navy-900 truncate">{doctor.full_name}</p>
            <p className="text-xs text-muted-foreground">{doctor.role}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground/85 hover:bg-secondary/60 transition"
          >
            <UserCircle2 className="w-4 h-4 text-muted-foreground" />
            My profile
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-risk-high hover:bg-risk-high-soft/40 transition border-t border-border"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
