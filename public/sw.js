const CACHE = "vc-v3";
const PRECACHE = ["/offline.html", "/icons/icon-192.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
async function networkFirst(req, fallbackUrl) {
  try {
    const res = await fetch(req);
    if (res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
    return res;
  } catch {
    const cached = await caches.match(req);
    if (cached) return cached;
    if (fallbackUrl) return caches.match(fallbackUrl);
    throw new Error("offline");
  }
}
async function cacheFirst(req) {
  const cached = await caches.match(req);
  if (cached) return cached;
  const res = await fetch(req);
  if (res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
  return res;
}
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Temporary share links: never cache, or the card would open offline after the link expires.
  if (url.searchParams.has("t")) return;
  if (url.pathname.startsWith("/api/auth") || url.pathname.startsWith("/api/contacts") || url.pathname.startsWith("/api/profile")) return;
  // Private pages (e-mail, contacts) must never be stored in Cache Storage:
  // after logout another person on the same device could see them offline.
  if (url.pathname.startsWith("/dashboard") || url.pathname === "/login" || url.pathname === "/register") {
    if (req.mode === "navigate") e.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }
  // Pix QR codes change when the owner edits the key: always from network.
  if (url.pathname.startsWith("/api/qr/") && url.searchParams.has("pix")) return;
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) { e.respondWith(cacheFirst(req)); return; }
  if (url.pathname.startsWith("/api/qr/")) { e.respondWith(networkFirst(req)); return; }
  if (req.mode === "navigate") { e.respondWith(networkFirst(req, "/offline.html")); }
});
