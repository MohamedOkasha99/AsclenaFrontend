import { createFileRoute, Outlet, redirect, useRouter } from "@tanstack/react-router";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { isAuthenticated } from "@/lib/auth/session";

/**
 * Pathless auth gate. Every route file named `_authenticated.*.tsx`
 * mounts under this layout; the URL is NOT prefixed (e.g.
 * `_authenticated.dashboard.tsx` is served at `/dashboard`).
 *
 * `beforeLoad` runs before render and before child loaders, so unauthenticated
 * users are redirected to /login without flashing protected UI.
 */
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ location }) => {
    if (!isAuthenticated()) {
      throw redirect({
        to: "/login",
        search: { redirect: location.href },
      });
    }
  },
  component: () => <Outlet />,
  errorComponent: AuthenticatedErrorBoundary,
});

function AuthenticatedErrorBoundary({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/40 p-6">
      <div className="max-w-md w-full bg-white rounded-2xl border border-border shadow-sm p-8 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-risk-high-soft grid place-content-center mb-4">
          <AlertTriangle className="w-6 h-6 text-risk-high" />
        </div>
        <h2 className="text-lg font-bold text-navy-900 mb-1">Something went wrong</h2>
        <p className="text-sm text-muted-foreground mb-6">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        <button
          type="button"
          onClick={() => {
            reset();
            void router.invalidate();
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition"
        >
          <RotateCcw className="w-4 h-4" /> Try again
        </button>
      </div>
    </div>
  );
}