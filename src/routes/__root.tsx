import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";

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

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Ouvidoria Digital — Prefeitura Municipal" },
      {
        name: "description",
        content:
          "Canal oficial de ouvidoria da Prefeitura. Abra demandas com nosso Ouvidor Digital com IA e acompanhe pelo protocolo.",
      },
      { property: "og:title", content: "Ouvidoria Digital — Prefeitura Municipal" },
      {
        property: "og:description",
        content: "Canal oficial de ouvidoria com atendimento por IA e acompanhamento por protocolo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Ouvidoria Digital — Prefeitura Municipal" },
      { name: "description", content: "Prefeitura Conecta AI is an interactive digital ombudsman chatbot for municipalities." },
      { property: "og:description", content: "Prefeitura Conecta AI is an interactive digital ombudsman chatbot for municipalities." },
      { name: "twitter:description", content: "Prefeitura Conecta AI is an interactive digital ombudsman chatbot for municipalities." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/f9ed47a5-4b15-432b-8000-806b76e9687b/id-preview-b3816184--16cd479d-eb2e-4f70-a577-cc6e2e58b597.lovable.app-1777634945020.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/f9ed47a5-4b15-432b-8000-806b76e9687b/id-preview-b3816184--16cd479d-eb2e-4f70-a577-cc6e2e58b597.lovable.app-1777634945020.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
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
        <Toaster richColors position="bottom-center" />
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return <Outlet />;
}
