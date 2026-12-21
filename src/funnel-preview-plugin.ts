import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";

const PAGE_FILES: Record<string, string> = {
  "/": "index.html",
  "/index.html": "index.html",
  "/quiz": "quiz/index.html",
  "/quiz/": "quiz/index.html",
  "/offer": "offer/index.html",
  "/offer/": "offer/index.html",
  "/privacy": "privacy/index.html",
  "/privacy/": "privacy/index.html",
  "/refund": "refund/index.html",
  "/refund/": "refund/index.html",
  "/support": "support/index.html",
  "/support/": "support/index.html",
  "/terms": "terms/index.html",
  "/terms/": "terms/index.html",
};

async function sendHtml(res: ServerResponse, filePath: string, method: string): Promise<boolean> {
  try {
    const info = await stat(filePath);
    if (!info.isFile()) {
      return false;
    }

    res.statusCode = 200;
    res.setHeader("content-type", "text/html; charset=utf-8");
    res.setHeader("content-length", String(info.size));
    res.setHeader("cache-control", "no-cache");
    if (method === "HEAD") {
      res.end();
      return true;
    }

    await new Promise<void>((resolvePromise, reject) => {
      const stream = createReadStream(filePath);
      stream.on("error", reject);
      stream.on("end", resolvePromise);
      stream.pipe(res);
    });
    return true;
  } catch {
    return false;
  }
}

function attachFunnelMiddleware(publicDir: string) {
  return async (req: IncomingMessage, res: ServerResponse, next: (err?: unknown) => void) => {
    const method = req.method ?? "GET";
    if (method !== "GET" && method !== "HEAD") {
      next();
      return;
    }

    const urlPath = (req.url ?? "/").split("?")[0] ?? "/";
    const pageFile = PAGE_FILES[urlPath];
    if (!pageFile) {
      next();
      return;
    }

    const served = await sendHtml(res, join(publicDir, pageFile), method);
    if (served) {
      return;
    }

    next();
  };
}

export function funnelPreviewPlugin(): Plugin {
  const publicDir = resolve(process.cwd(), "public");

  return {
    name: "funnel-preview-static",
    configurePreviewServer(server) {
      server.middlewares.use(attachFunnelMiddleware(publicDir));
    },
    configureServer(server) {
      server.middlewares.use(attachFunnelMiddleware(publicDir));
    },
  };
}
