import { createFileRoute } from "@tanstack/react-router";

import { funnelHtmlForPath, funnelHtmlResponse } from "../lib/funnel";

const SUPPORT_HTML = funnelHtmlForPath("/support") ?? "";

export const Route = createFileRoute("/support")({
  server: {
    handlers: {
      GET: () => funnelHtmlResponse(SUPPORT_HTML),
      HEAD: () => funnelHtmlResponse(SUPPORT_HTML, "HEAD"),
    },
  },
});
