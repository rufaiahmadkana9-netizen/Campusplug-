// Saves only the icons, an offline page and the public Supabase library file (so it starts instantly). Never saves accounts, listings, messages or ID data.
const CACHE = 'campusplug-v3';
const FILES = ['manifest.json', 'icon-192.png', 'icon-512.png'];
const OFFLINE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CampusPlug offline</title>
<body style="font-family:sans-serif;text-align:center;padding:25vh 24px;background:#EEF4F2;color:#14201A"><img src="icon-192.png" width="88" height="88" alt="" style="border-radius:22px"><h1>You're offline</h1><p>Check your internet connection and try again.</p><button onclick="location.reload()" style="min-height:48px;padding:0 28px;border:0;border-radius:24px;background:#046A38;color:#fff;font-size:16px">Try again</button>`;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.href.startsWith('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2')) {   // public library: serve from cache, refresh quietly
    e.respondWith(caches.open(CACHE).then(async c => { const hit = await c.match(e.request); const net = fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(() => hit); return hit || net; })); return;
  }
  if (url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { headers: { 'Content-Type': 'text/html' } })));
  else if (FILES.some(f => url.pathname.endsWith('/' + f))) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
