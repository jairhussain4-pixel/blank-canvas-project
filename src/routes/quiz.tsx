import { createFileRoute } from "@tanstack/react-router";

import { funnelHtmlForPath, funnelHtmlResponse } from "../lib/funnel";

const QUIZ_HTML = funnelHtmlForPath("/quiz") ?? "";

export const Route = createFileRoute("/quiz")({
  server: {
    handlers: {
      GET: () => funnelHtmlResponse(QUIZ_HTML),
      HEAD: () => funnelHtmlResponse(QUIZ_HTML, "HEAD"),
    },
  },
});
