/* Bhai Log: keeps the app opening with a weak / no connection, and serves the admin's own app icon */
const CACHE = 'friends-zone-v3';
const SHELL = ['friendsapp.html', 'friendsapp.css', 'friendsapp.js', 'friendsapp-crop.js', 'friendsapp-foryou.js', 'friendsapp-foryou.css', 'friends-lock.js', 'friendsapp-sync.js', 'friendsapp.webmanifest', 'friendsapp-icon-192.png', 'friendsapp-icon-512.png', 'friendsapp-apple-touch-icon.png', 'friendsapp-stk-pals.webp', 'friendsapp-stk-pets.webp'];
const ICON = { 'friendsapp-icon-192.png': 'icon-192', 'friendsapp-icon-512.png': 'icon-512', 'friendsapp-icon-maskable-512.png': 'icon-mask', 'friendsapp-apple-touch-icon.png': 'icon-512' };
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => { })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('friends-zone') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const net = r => fetch(r).then(res => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)).catch(() => { }); } return res; })
  .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('friendsapp.html') : Response.error())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;   // Firebase, fonts, reels etc. go straight to the network
  const file = u.pathname.split('/').pop();
  if (ICON[file]) { e.respondWith(caches.open('bl-icon').then(c => c.match(ICON[file])).then(m => m || net(r))); return; }
  if (file === 'friendsapp.webmanifest') {   // a new icon gets a new address, so the phone notices it
    e.respondWith(Promise.all([net(r), caches.open('bl-icon').then(c => c.match('icon-v')).then(m => (m ? m.text() : ''))]).then(async ([res, v]) => {
      if (!v || !res.ok) return res; const j = await res.json(); j.icons.forEach(i => (i.src = i.src.split('?')[0] + '?v=' + encodeURIComponent(v)));
      return new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/manifest+json' } });
    })); return;
  }
  e.respondWith(net(r));
});
