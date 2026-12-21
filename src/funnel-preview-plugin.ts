import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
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

const MIME_TYPES: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".webp": "image/webp",
};

function safePublicPath(publicDir: string, urlPath: string): string | undefined {
  const decoded = decodeURIComponent(urlPath.split("?")[0] ?? "");
  const relative = decoded.replace(/^\/+/, "");
  const resolved = resolve(publicDir, normalize(relative));
  const root = resolve(publicDir);
  if (resolved !== root && !resolved.startsWith(root + sep)) {
    return undefined;
  }
  return resolved;
}

async function sendFile(res: ServerResponse, filePath: string, method: string): Promise<boolean> {
  try {
    const info = await stat(filePath);
    if (!info.isFile()) {
      return false;
    }

    const type = MIME_TYPES[extname(filePath).toLowerCase()] ?? "application/octet-stream";
    res.statusCode = 200;
    res.setHeader("content-type", type);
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
    if (pageFile) {
      const served = await sendFile(res, join(publicDir, pageFile), method);
      if (served) {
        return;
      }
    }

    const assetPath = safePublicPath(publicDir, urlPath);
    if (assetPath) {
      const served = await sendFile(res, assetPath, method);
      if (served) {
        return;
      }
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
