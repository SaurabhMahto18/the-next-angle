
const SW_VERSION = "tna-v2";

const STATIC_CACHE = `${SW_VERSION}-static`;
const IMAGE_CACHE = `${SW_VERSION}-images`;
const OFFLINE_URL = "/offline";

const MAX_IMAGE_ENTRIES = 80;

const PRECACHE_URLS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter(
              (name) =>
                name.startsWith("tna-") &&
                ![STATIC_CACHE, IMAGE_CACHE].includes(name)
            )
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

/* -------------------------------------------------------
   HELPERS
------------------------------------------------------- */

function isSameOrigin(url) {
  return url.origin === self.location.origin;
}

function isNextInternalRequest(request) {
  return (
    request.headers.has("rsc") ||
    request.headers.has("next-router-prefetch") ||
    request.headers.get("purpose") === "prefetch"
  );
}

function isPrivateOrSensitiveRequest(request, url) {
  const privatePaths = [
    "/admin",
    "/api",
    "/auth",
    "/login",
    "/signup",
    "/profile",
    "/reading-history",
  ];

  const isPrivatePath = privatePaths.some(
    (path) =>
      url.pathname === path ||
      url.pathname.startsWith(`${path}/`)
  );

  return (
    isPrivatePath ||
    request.headers.has("authorization") ||
    url.searchParams.has("token") ||
    url.searchParams.has("access_token")
  );
}

async function limitCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();

  if (keys.length > maxEntries) {
    const deleteCount = keys.length - maxEntries;

    await Promise.all(
      keys.slice(0, deleteCount).map((request) =>
        cache.delete(request)
      )
    );
  }
}

/* -------------------------------------------------------
   STATIC ASSETS — CACHE FIRST
------------------------------------------------------- */

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cachedResponse = await cache.match(request);

  if (cachedResponse) {
    return cachedResponse;
  }

  const response = await fetch(request);

  if (response.ok && response.type === "basic") {
    await cache.put(request, response.clone());
  }

  return response;
}

/* -------------------------------------------------------
   OPTIMIZED IMAGES — STALE WHILE REVALIDATE
------------------------------------------------------- */

async function imageStrategy(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const cachedResponse = await cache.match(request);

  const networkUpdate = fetch(request)
    .then(async (response) => {
      const cacheControl =
        response.headers.get("cache-control") || "";

      const isPublicCacheable =
        response.ok &&
        response.type === "basic" &&
        cacheControl.includes("public") &&
        !cacheControl.includes("private") &&
        !cacheControl.includes("no-store");

      if (isPublicCacheable) {
        await cache.put(request, response.clone());
        await limitCache(IMAGE_CACHE, MAX_IMAGE_ENTRIES);
      }

      return response;
    });

  if (cachedResponse) {
    networkUpdate.catch(() => {});
    return cachedResponse;
  }

  return networkUpdate;
}

/* -------------------------------------------------------
   NAVIGATION — NETWORK FIRST, OFFLINE FALLBACK
   HTML is deliberately not cached because pages may
   contain user-specific or changing content.
------------------------------------------------------- */

async function navigationStrategy(request) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(STATIC_CACHE);
    const offlinePage = await cache.match(OFFLINE_URL);

    if (offlinePage) {
      return offlinePage;
    }

    return new Response("You are offline.", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }
}

/* -------------------------------------------------------
   FETCH HANDLER
------------------------------------------------------- */

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;
  if (isNextInternalRequest(request)) return;

  const url = new URL(request.url);

  if (!isSameOrigin(url)) return;
  if (isPrivateOrSensitiveRequest(request, url)) return;

  // Never cache Next.js server data or API responses.
  if (
    url.pathname.startsWith("/_next/data/") ||
    url.pathname.startsWith("/api/")
  ) {
    return;
  }

  // Hashed Next.js build assets are safe to cache.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Cache only Next.js optimized image responses.
  if (url.pathname === "/_next/image") {
    event.respondWith(imageStrategy(request));
    return;
  }

  // HTML is fetched from the server; offline fallback only.
  if (request.mode === "navigate") {
    event.respondWith(navigationStrategy(request));
  }
});
