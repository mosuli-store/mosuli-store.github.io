/* MOSULI store service worker: network only, so the store is never stale. It exists so the browser offers "Install app", and shows a short page when offline. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#0a080c;color:#e8cf8f;font-family:sans-serif;text-align:center;padding:60px 20px"><h2>موصلي</h2><p>لا يوجد اتصال بالإنترنت. افتح المتجر مرة أخرى عند عودة الاتصال.</p></body></html>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
