import { createFileRoute } from "@tanstack/react-router";

import { funnelHtmlForPath, funnelHtmlResponse } from "../lib/funnel";

const INDEX_HTML = funnelHtmlForPath("/") ?? "";

export const Route = createFileRoute("/")({
  server: {
    handlers: {
      GET: () => funnelHtmlResponse(INDEX_HTML),
      HEAD: () => funnelHtmlResponse(INDEX_HTML, "HEAD"),
    },
  },
  component: FunnelIndexFallback,
});

function FunnelIndexFallback() {
  return (
    <iframe
      title="Tempo de Prosperar"
      src="/index.html"
      style={{ border: 0, width: "100%", minHeight: "100vh" }}
    />
  );
}
