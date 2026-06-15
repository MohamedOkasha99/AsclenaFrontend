import {
  Outlet,
  Link,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import appCss from "../styles.css?url";
import { UNAUTHORIZED_EVENT } from "@/lib/auth/session";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Asclena — AI Medical Platform" },
      {
        name: "description",
        content: "AI-assisted diagnostic decision support for modern healthcare.",
      },
      { name: "author", content: "Asclena" },
      { property: "og:title", content: "Asclena — AI Medical Platform" },
      { property: "og:description", content: "Asclena Doctor Dashboard provides a centralized view of patient information and critical alerts for medical professionals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "Asclena — AI Medical Platform" },
      { name: "description", content: "Asclena Doctor Dashboard provides a centralized view of patient information and critical alerts for medical professionals." },
      { name: "twitter:description", content: "Asclena Doctor Dashboard provides a centralized view of patient information and critical alerts for medical professionals." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/328e778d-febf-414e-8a3d-2a402e6b7056/id-preview-d5a7029e--8f6079f7-d949-4c36-bdd7-fed15fa46af8.lovable.app-1776996992554.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/328e778d-febf-414e-8a3d-2a402e6b7056/id-preview-d5a7029e--8f6079f7-d949-4c36-bdd7-fed15fa46af8.lovable.app-1776996992554.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@1,700;1,800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  // Global 401 listener: api client clears the session and dispatches this
  // event; bounce the user to /login and drop cached protected data.
  useEffect(() => {
    function handleUnauthorized() {
      queryClient.cancelQueries();
      queryClient.clear();
      router.navigate({ to: "/login", replace: true });
    }
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [queryClient, router]);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
