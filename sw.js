/* Generated release data; paths resolve against this worker's deployment scope. */
const version = '91f1e2f34bd4bd49';
const files = ["apple-touch-icon.png","assets/author-DGTxyBBd.css","assets/author-TqTwSJ0o.js","assets/author-ui-ByWxDoMI.js","assets/button-content-B5asrp1f.js","assets/button-content-CB62cQHJ.css","assets/listen-controller-DjYvXoPS.js","assets/notation-fonts-BN8TYhU_.js","assets/offline-status-CINUvLob.js","assets/readonly-signal-ChD7aZnm.js","assets/render-ADT4LrTQ.js","assets/semantics-CCiYAGqy.js","assets/ui-runtime-DZIFwxVs.js","assets/workbook-BcA8Wh5c.css","assets/workbook-F5Tm4VxO.js","author.html","favicon.ico","icons/app-192.png","icons/app-512.png","icons/app-maskable-512.png","icons/app.svg","icons/apple-touch-icon-152.png","icons/apple-touch-icon-167.png","icons/favicon-32.png","index.html","manifest.json"];
const base = self.registration.scope;
const prefix = `music-notes:${base}:`;
const cacheName = prefix + version;
const urls = new Set(files.map(file => new URL(file, base).href));
const integrity = Object.fromEntries(Object.entries({"assets/author-DGTxyBBd.css":"sha256-5kbtE3cEf/zYbQPIXJCnew/vT/65SV7ZERTWohEyA+I=","assets/workbook-BcA8Wh5c.css":"sha256-b3dfezZNB09d+fMM85kVSwQvApMfv12Oos06fgpbjlU=","assets/button-content-CB62cQHJ.css":"sha256-08RDjnj5CeMqP2j5O/C80upm8Itvr1ZFKb0xC7ELCtE=","assets/ui-runtime-DZIFwxVs.js":"sha256-Bgrde+VxsqNyBtfSittbEHFyQ4JQxHzJ4DCTGpLupW0=","assets/author-ui-ByWxDoMI.js":"sha256-oOd3YP526+Xg/Q3gzgfAhKSEMm+RKVZqjQjhpM4XohM=","assets/notation-fonts-BN8TYhU_.js":"sha256-YWxsRrrX5t76xVVLbpzv7kNlaYnSF5PgjyJlFAWQ47M=","assets/author-TqTwSJ0o.js":"sha256-DhJFNxQPtMzA3zNpujM4Tm4eqPIw7bqFkxdypZKYItk=","assets/workbook-F5Tm4VxO.js":"sha256-MSYWiQq0n6+D+4xLE2NVg5VAsaBC+bdJfwnyGMj+xLU=","assets/readonly-signal-ChD7aZnm.js":"sha256-0Ll0/q+LUM5FuZcvbHxZKDa9IDRsX2hipstBpLL45as=","assets/offline-status-CINUvLob.js":"sha256-VPB/MI8DAeUQ/qfwQPNH0twlzZoGXK826ECnCgMF6Xc=","assets/button-content-B5asrp1f.js":"sha256-P61MCBb4dl5XWTMB0OXAQ+8JtYTxUK+dkv44q43vJ6I=","assets/listen-controller-DjYvXoPS.js":"sha256-MgarswyIMMXO5YkU8xcZWYPnOk/mQAbV66Dw8qikJMI=","assets/render-ADT4LrTQ.js":"sha256-xLaeCwnop5QQ+d+lgQAf9SVhmSK+OMV/KiXHTD1Eh44=","assets/semantics-CCiYAGqy.js":"sha256-Ej+nGnwUdbSuxwFezyPJW6NWvXLt8sOVr0n2IfEcxM8=","author.html":"sha256-hf+CLDt6fgaU3lVKlDXKKkZvgXhKQjXOD555lL54yAQ=","index.html":"sha256-zD7S8BgqdyKfLVHzGvmKIxKCzxQcmZbaKQ12A5bxGzM=","apple-touch-icon.png":"sha256-6S8n6c7c6uLPRWkEdhIlko7E7baGaNmuSYLdw1MKg7M=","favicon.ico":"sha256-0U0rJJsTNoA2/tj1JrBJ7oZCptftHhNbeFjKGNGKLo4=","manifest.json":"sha256-SgfLsLWcvYSzdZnOuyMNQiCCPNkmrSrI+UCrCp03rSs=","icons/app-192.png":"sha256-KyGLFWfZ2gMQw/WhqzfsGyUqdD8061973lCOUuQgjxY=","icons/app-512.png":"sha256-E7l8e7p+kiOCEcbW+ke6woPYr/hRt2zBqN5dw6jth4s=","icons/app-maskable-512.png":"sha256-E7l8e7p+kiOCEcbW+ke6woPYr/hRt2zBqN5dw6jth4s=","icons/app.svg":"sha256-Y1slMpq59SZc+Ur0rWXpFKCNEkPluZG/hd8ZzLHkhGw=","icons/apple-touch-icon-152.png":"sha256-drCeK+ncwt6tWRTkMQA9wkN5gHKOyFbS4rdRM5q4hFo=","icons/apple-touch-icon-167.png":"sha256-2CZnoXS9m8odb3xZCyyPOzHPbK5RuM7IPY9NI1N1E5w=","icons/favicon-32.png":"sha256-4KblATAAbp4eSPcud5kPx8CsErNHs8NViwrrbGI7HAc="}).map(([file, digest]) => [new URL(file, base).href, digest]));
// A cached old release must not repair itself with a newer HTML/icon at the
// same URL. Verify bytes before committing any install or repair download.
const requestFor = url => new Request(url, { cache: 'reload', integrity: integrity[url] });

self.addEventListener('message', event => {
  if (event.data === 'apply-update') { self.skipWaiting(); return; }
  if (event.data !== 'prepare-offline' || !event.ports[0]) return;
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(cacheName);
      const saved = new Set((await cache.keys()).map(request => request.url));
      const missing = [...urls].filter(url => !saved.has(url));
      if (missing.length) await cache.addAll(missing.map(requestFor));
      event.ports[0].postMessage(true);
    } catch { event.ports[0].postMessage(false); }
  })());
});

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // addAll is atomic: a partial download must never become an active release.
    await cache.addAll([...urls].map(requestFor));
  })());
  // Do not skipWaiting: existing editors must keep their current release.
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
  })());
  // Do not claim already-open pages, which may use a different release.
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!url.href.startsWith(base)) return;
  // Query parameters do not change these static HTML documents.
  if (event.request.mode === 'navigate') {
    if (url.pathname === new URL(base).pathname) url.pathname += 'index.html';
    url.search = '';
  }
  if (!urls.has(url.href)) return; // Never cache project data or unrelated routes.
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(url.href) ?? fetch(requestFor(url.href));
  })());
});
