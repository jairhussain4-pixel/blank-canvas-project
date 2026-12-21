import { createFileRoute } from "@tanstack/react-router";

import { funnelHtmlForPath, funnelHtmlResponse } from "../lib/funnel";

const OFFER_HTML = funnelHtmlForPath("/offer") ?? "";

export const Route = createFileRoute("/offer")({
  server: {
    handlers: {
      GET: () => funnelHtmlResponse(OFFER_HTML),
      HEAD: () => funnelHtmlResponse(OFFER_HTML, "HEAD"),
    },
  },
});
