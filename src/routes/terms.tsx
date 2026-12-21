import { createFileRoute } from "@tanstack/react-router";

import { funnelHtmlForPath, funnelHtmlResponse } from "../lib/funnel";

const TERMS_HTML = funnelHtmlForPath("/terms") ?? "";

export const Route = createFileRoute("/terms")({
  server: {
    handlers: {
      GET: () => funnelHtmlResponse(TERMS_HTML),
      HEAD: () => funnelHtmlResponse(TERMS_HTML, "HEAD"),
    },
  },
});
