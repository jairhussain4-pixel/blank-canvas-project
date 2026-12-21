import { createFileRoute } from "@tanstack/react-router";

import { funnelHtmlForPath, funnelHtmlResponse } from "../lib/funnel";

const PRIVACY_HTML = funnelHtmlForPath("/privacy") ?? "";

export const Route = createFileRoute("/privacy")({
  server: {
    handlers: {
      GET: () => funnelHtmlResponse(PRIVACY_HTML),
      HEAD: () => funnelHtmlResponse(PRIVACY_HTML, "HEAD"),
    },
  },
});
