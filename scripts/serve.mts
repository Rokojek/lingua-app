/**
 * Serves out/ the way GitHub Pages does, to check the finished app on this computer.
 * Usage: npm start
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const PORT = 3101;
const BASE = "/lingua-app";
const OUT = path.resolve("out");
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".woff2": "font/woff2",
};

createServer((request, response) => {
  const url = decodeURIComponent(new URL(request.url ?? "/", "http://x").pathname);
  let file = path.join(OUT, url.slice(BASE.length));
  const inside = url.startsWith(`${BASE}/`) && file.startsWith(OUT);
  if (inside && existsSync(file) && statSync(file).isDirectory()) {
    if (!url.endsWith("/")) return response.writeHead(301, { Location: `${url}/` }).end();
    file = path.join(file, "index.html");
  }
  const found = inside && existsSync(file);
  if (!found) file = path.join(OUT, "404.html");
  response.writeHead(found ? 200 : 404, {
    "Content-Type": types[path.extname(file)] ?? "application/octet-stream",
  });
  createReadStream(file).pipe(response);
}).listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT}${BASE}/`));
