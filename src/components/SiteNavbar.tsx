import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import AsclenaWordmark from "./AsclenaWordmark";

const navItems = [
  { label: "Home", to: "/" as const, hash: false },
  { label: "Solutions", to: "#solutions", hash: true },
  { label: "Features", to: "#features", hash: true },
  { label: "Contact us", to: "#contact", hash: true },
];

export default function SiteNavbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <nav className="absolute top-0 inset-x-0 z-50 bg-secondary/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="hover:opacity-80 transition">
            <AsclenaWordmark className="text-2xl" />
          </Link>

          <div className="hidden md:flex items-center gap-10">
            {navItems.map((it) =>
              it.hash ? (
                <a
                  key={it.label}
                  href={it.to}
                  className="text-sm font-medium text-foreground/60 hover:text-navy-900 transition-colors tracking-wide"
                >
                  {it.label}
                </a>
              ) : (
                <Link
                  key={it.label}
                  to={it.to}
                  className={`text-sm font-medium transition-colors tracking-wide ${
                    location.pathname === it.to
                      ? "text-navy-900"
                      : "text-foreground/60 hover:text-navy-900"
                  }`}
                >
                  {it.label}
                </Link>
              ),
            )}
          </div>

          <div className="hidden md:block">
            <Link
              to="/login"
              className="px-7 py-2 bg-navy-900 hover:bg-navy-800 text-white font-semibold rounded-md transition-all hover:scale-[1.03] active:scale-95"
            >
              Log in
            </Link>
          </div>

          <button
            className="md:hidden p-2 hover:bg-white/50 rounded-lg text-navy-900"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden pb-4 pt-2 border-t border-border">
            {navItems.map((it) => (
              <a
                key={it.label}
                href={it.hash ? it.to : it.to}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-foreground/80 hover:bg-white/60"
                onClick={() => setOpen(false)}
              >
                {it.label}
              </a>
            ))}
            <Link
              to="/login"
              className="block w-full mt-3 text-center px-4 py-2 bg-navy-900 text-white font-semibold rounded-md"
            >
              Log in
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}