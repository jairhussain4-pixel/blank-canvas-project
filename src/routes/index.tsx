import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Página Branca" },
      { name: "description", content: "Uma página totalmente branca, sem conteúdo." },
      { property: "og:title", content: "Página Branca" },
      { property: "og:description", content: "Uma página totalmente branca, sem conteúdo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return <main aria-label="Página branca" className="min-h-screen bg-background" />;
}
