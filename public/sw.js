// Lets the installed app open without a connection.
// Only page shells and build assets are cached. They hold no personal data.
// API responses are never cached.

const CACHE = `inky-${new URL(self.location.href).searchParams.get("v")}`;
const PAGES = [
  "/today",
  "/inbox",
  "/week",
  "/projects",
  "/settings",
  "/settings/colours",
  "/settings/calendar",
  "/settings/ai-apps",
  "/settings/account",
  "/settings/people",
];
const PAGE_TIMEOUT_MS = 4000;

async function precache() {
  const cache = await caches.open(CACHE);
  const assets = new Set();
  await Promise.all(
    PAGES.map(async (page) => {
      const response = await fetch(page, { cache: "no-store" });
      // A redirect means signed out. Fail, so the next visit tries again.
      if (!response.ok || response.redirected) throw new Error(page);
      const html = await response.clone().text();
      for (const [url] of html.matchAll(/\/_next\/static\/[^"'\\\s)<>]+/g)) {
        assets.add(url);
      }
      await cache.put(page, response);
    }),
  );
  await cache.addAll([...assets]);
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith("inky-") && key !== CACHE) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

async function fromAssets(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

// The network wins, so a signed-out user still reaches the login page.
// The saved shell is used when the network fails or is too slow.
async function fromPages(event, pathname) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(pathname);
  const network = fetch(event.request);
  if (!saved) return network;

  let timer;
  const slow = new Promise((resolve) => {
    timer = setTimeout(() => resolve(saved), PAGE_TIMEOUT_MS);
  });
  try {
    return await Promise.race([network, slow]);
  } catch {
    return saved;
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(fromAssets(request));
  } else if (request.mode === "navigate" && PAGES.includes(url.pathname)) {
    event.respondWith(fromPages(event, url.pathname));
  }
});
