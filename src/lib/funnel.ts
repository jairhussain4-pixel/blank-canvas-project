import indexHtml from "../funnel/index.html?raw";
import offerHtml from "../funnel/offer.html?raw";
import privacyHtml from "../funnel/privacy.html?raw";
import quizHtml from "../funnel/quiz.html?raw";
import refundHtml from "../funnel/refund.html?raw";
import supportHtml from "../funnel/support.html?raw";
import termsHtml from "../funnel/terms.html?raw";

const FUNNEL_PAGES: Record<string, string> = {
  "/": indexHtml,
  "/index.html": indexHtml,
  "/quiz": quizHtml,
  "/quiz/index.html": quizHtml,
  "/offer": offerHtml,
  "/offer/index.html": offerHtml,
  "/privacy": privacyHtml,
  "/privacy/index.html": privacyHtml,
  "/refund": refundHtml,
  "/refund/index.html": refundHtml,
  "/support": supportHtml,
  "/support/index.html": supportHtml,
  "/terms": termsHtml,
  "/terms/index.html": termsHtml,
};

export function normalizeFunnelPath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

export function funnelHtmlForPath(pathname: string): string | undefined {
  return FUNNEL_PAGES[pathname] ?? FUNNEL_PAGES[normalizeFunnelPath(pathname)];
}

export function funnelHtmlResponse(html: string, method = "GET"): Response {
  return new Response(method === "HEAD" ? null : html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-cache",
    },
  });
}

export function maybeFunnelResponse(request: Request): Response | undefined {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return undefined;
  }

  const html = funnelHtmlForPath(new URL(request.url).pathname);
  if (!html) {
    return undefined;
  }

  return funnelHtmlResponse(html, request.method);
}
