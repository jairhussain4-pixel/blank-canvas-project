import { createFileRoute } from "@tanstack/react-router";

import { funnelHtmlForPath, funnelHtmlResponse } from "../lib/funnel";

const REFUND_HTML = funnelHtmlForPath("/refund") ?? "";

export const Route = createFileRoute("/refund")({
  server: {
    handlers: {
      GET: () => funnelHtmlResponse(REFUND_HTML),
      HEAD: () => funnelHtmlResponse(REFUND_HTML, "HEAD"),
    },
  },
});
