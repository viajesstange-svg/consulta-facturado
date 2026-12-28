// Busca siempre la versión más nueva de la app; sin internet abre la última guardada.
// Los montos no pasan por aquí.
const VERSION = "consulta-facturado-v3";
const ARCHIVOS = ["./", "./manifest.webmanifest", "./icono-192.png", "./icono-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(n => Promise.all(n.filter(k => k.startsWith("consulta-facturado") && k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request)
    .then(r => { if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(e.request, copia))); } return r; })
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (await caches.match("./")) || Response.error()));
});
