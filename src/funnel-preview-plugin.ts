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
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

type ByteRange = { start: number; end: number };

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

function parseRangeHeader(
  rangeHeader: string | undefined,
  size: number,
): ByteRange | "unsatisfiable" | undefined {
  if (!rangeHeader) {
    return undefined;
  }

  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) {
    return undefined;
  }

  const startToken = match[1] ?? "";
  const endToken = match[2] ?? "";
  if (!startToken && !endToken) {
    return undefined;
  }

  if (!startToken) {
    const suffixLength = Number(endToken);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
      return "unsatisfiable";
    }
    const start = Math.max(size - suffixLength, 0);
    return { start, end: size - 1 };
  }

  const start = Number(startToken);
  const end = endToken ? Number(endToken) : size - 1;
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end < start ||
    start >= size
  ) {
    return "unsatisfiable";
  }

  return { start, end: Math.min(end, size - 1) };
}

async function sendFile(
  req: IncomingMessage,
  res: ServerResponse,
  filePath: string,
  method: string,
): Promise<boolean> {
  try {
    const info = await stat(filePath);
    if (!info.isFile()) {
      return false;
    }

    const type = MIME_TYPES[extname(filePath).toLowerCase()] ?? "application/octet-stream";
    const range = parseRangeHeader(req.headers.range, info.size);

    res.setHeader("content-type", type);
    res.setHeader("accept-ranges", "bytes");
    res.setHeader("cache-control", "no-cache");

    if (range === "unsatisfiable") {
      res.statusCode = 416;
      res.setHeader("content-range", `bytes */${info.size}`);
      res.end();
      return true;
    }

    if (range) {
      const chunkSize = range.end - range.start + 1;
      res.statusCode = 206;
      res.setHeader("content-range", `bytes ${range.start}-${range.end}/${info.size}`);
      res.setHeader("content-length", String(chunkSize));
      if (method === "HEAD") {
        res.end();
        return true;
      }

      await new Promise<void>((resolvePromise, reject) => {
        const stream = createReadStream(filePath, { start: range.start, end: range.end });
        stream.on("error", reject);
        stream.on("end", resolvePromise);
        stream.pipe(res);
      });
      return true;
    }

    res.statusCode = 200;
    res.setHeader("content-length", String(info.size));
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
      const served = await sendFile(req, res, join(publicDir, pageFile), method);
      if (served) {
        return;
      }
    }

    const assetPath = safePublicPath(publicDir, urlPath);
    if (assetPath) {
      const served = await sendFile(req, res, assetPath, method);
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
