const root = self.registration.scope,
  key = "coach:" + root + ":6";
const url = (x) => new URL(x, root).href;
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(key);
      const page = await fetch(url("index.html"), { cache: "reload" });
      if (!page.ok) throw Error("Missing page");
      const html = await page.clone().text();
      const assets = Array.from(
        html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g),
        (m) => url(m[1]),
      );
      await cache.addAll([
        ...assets,
        ...[
          "manifest.webmanifest",
          "icon-192.png",
          "icon-512.png",
          "apple-touch-icon.png",
          "core-assets/core-sprite.jpg",
        ].map(url),
      ]);
      await cache.put(url("index.html"), page);
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(root)) return;
  e.respondWith(
    (async () => {
      const c = await caches.open(key);
      if (e.request.mode === "navigate") {
        try {
          const page = await fetch(e.request);
          if (!page.ok) throw Error();
          const html = await page.clone().text();
          const files = Array.from(
            html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g),
            (m) => url(m[1]),
          );
          if (
            files.length &&
            (await Promise.all(files.map((x) => c.match(x))).then((a) =>
              a.some((x) => !x),
            ))
          ) {
            await c.addAll(files);
            await c.put(url("index.html"), page.clone());
          }
          return page;
        } catch {
          return c.match(url("index.html"));
        }
      }
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok) await c.put(e.request, r.clone());
      return r;
    })(),
  );
});
