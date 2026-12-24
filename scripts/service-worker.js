/* global self, caches, FILES, BASE */
// Copied to out/sw.js by finish-export.mts, which fills in FILES and BASE.
// FILES: { "path inside the app": "hash of the contents" }

const CACHE = "lingua-app";
const keyOf = (path) => `${BASE}/${path}?v=${FILES[path]}`;

self.addEventListener("install", (event) => {
  event.waitUntil(download().then(() => self.skipWaiting()));
});

/** Downloads only what is new or changed since the last version. */
async function download() {
  const cache = await caches.open(CACHE);
  const waiting = Object.keys(FILES);
  const worker = async () => {
    for (let path = waiting.pop(); path !== undefined; path = waiting.pop()) {
      const key = keyOf(path);
      if (!(await cache.match(key)))
        await cache.add(new Request(key, { cache: "reload" }));
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const current = new Set(
        Object.keys(FILES).map((p) => new URL(keyOf(p), self.location).href),
      );
      for (const request of await cache.keys()) {
        if (!current.has(request.url)) await cache.delete(request);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { method, url, headers } = event.request;
  const { origin, pathname } = new URL(url);
  if (method !== "GET" || origin !== self.location.origin) return;
  let path = decodeURIComponent(pathname).slice(BASE.length + 1);
  if (path === "" || path.endsWith("/")) path += "index.html";
  if (!Object.hasOwn(FILES, path)) return;
  event.respondWith(answer(event.request, path, headers.get("range")));
});

async function answer(request, path, range) {
  const cached = await (await caches.open(CACHE)).match(keyOf(path));
  if (!cached) return fetch(request);
  return range ? part(cached, range) : cached;
}

/** Safari asks for recordings in parts and refuses to play a whole file. */
async function part(response, range) {
  const body = await response.arrayBuffer();
  const [, from, to] = /bytes=(\d+)-(\d*)/.exec(range) ?? [null, "0", ""];
  const start = Number(from);
  const end = to ? Math.min(Number(to), body.byteLength - 1) : body.byteLength - 1;
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "",
      "Content-Range": `bytes ${start}-${end}/${body.byteLength}`,
      "Content-Length": String(end - start + 1),
    },
  });
}
