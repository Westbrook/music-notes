/* Generated release data; paths resolve against this worker's deployment scope. */
const version = 'e5d5e7822c5f9881';
const files = ["apple-touch-icon.png","assets/author-CX1Z6FBk.css","assets/author-Cz-8b2zp.js","assets/author-ui-BIsr_-Bo.js","assets/button-content-BGCRFLPF.js","assets/button-content-CB62cQHJ.css","assets/listen-controller-C09-BqHc.js","assets/notation-fonts-BN8TYhU_.js","assets/offline-status-DHgpXBRK.js","assets/option-paint-jrAJ6EyW.js","assets/readonly-signal-BlfQrThy.js","assets/render-kMTJTu3p.js","assets/score-context-menu-Cc5EuieZ.js","assets/semantics-BHzdFqoH.js","assets/ui-runtime-DY32O9VD.js","assets/workbook-BcA8Wh5c.css","assets/workbook-BpuB_RoZ.js","author.html","favicon.ico","icons/app-192.png","icons/app-512.png","icons/app-maskable-512.png","icons/app.svg","icons/apple-touch-icon-152.png","icons/apple-touch-icon-167.png","icons/favicon-32.png","index.html","manifest.json"];
const base = self.registration.scope;
const prefix = `music-notes:${base}:`;
const cacheName = prefix + version;
const urls = new Set(files.map(file => new URL(file, base).href));
const integrity = Object.fromEntries(Object.entries({"assets/author-CX1Z6FBk.css":"sha256-kOu+ApNElj4W54AhY07C9yrweBGNEjnwlH/o2l3IH+4=","assets/workbook-BcA8Wh5c.css":"sha256-b3dfezZNB09d+fMM85kVSwQvApMfv12Oos06fgpbjlU=","assets/button-content-CB62cQHJ.css":"sha256-08RDjnj5CeMqP2j5O/C80upm8Itvr1ZFKb0xC7ELCtE=","assets/ui-runtime-DY32O9VD.js":"sha256-O4yum3imhKKdswWE5oo0X5st6exCuUsMr9rqU3cW43s=","assets/author-ui-BIsr_-Bo.js":"sha256-1GueEDNQzeLPFBLUuSJBHOcqXnv1Sh5tkEWOq5mN07k=","assets/notation-fonts-BN8TYhU_.js":"sha256-YWxsRrrX5t76xVVLbpzv7kNlaYnSF5PgjyJlFAWQ47M=","assets/author-Cz-8b2zp.js":"sha256-dC8Y0MtWSUpP0BBxGTGZmT9TzPgK+/3pkem8ReoCTqE=","assets/workbook-BpuB_RoZ.js":"sha256-ofR6GKpNUqTWciy6iqcxYD1Y528gt5bT75nEz9WSlaQ=","assets/readonly-signal-BlfQrThy.js":"sha256-wEsTJtgo5apD9TBd1SupIUpAMVjWrlEwuECQqBW9v+0=","assets/offline-status-DHgpXBRK.js":"sha256-lt/njbKhEZZ+lkNia443K9j7684VtvnunOCdCMGyknM=","assets/button-content-BGCRFLPF.js":"sha256-b0Xjqa2hceSQSKDQD/sLhusLZooJhFDRRUloJ/AQyKY=","assets/score-context-menu-Cc5EuieZ.js":"sha256-kK5ybKvgmv7+TDGCeEfiiPElZpyt11qwnADNjHf/+5I=","assets/listen-controller-C09-BqHc.js":"sha256-ElIs7wUXCKzS0BG5V4Ft+ueubhByEpAReodUF6b02JQ=","assets/option-paint-jrAJ6EyW.js":"sha256-M0DJl1jhcOPmdT8Atjmu0ArU5eBCmZHhkXV+wM22Fu8=","assets/render-kMTJTu3p.js":"sha256-8UtD0HI8/h6naaDMSRDRdOHsF198QeHffBLl893pGwM=","assets/semantics-BHzdFqoH.js":"sha256-CcM7hnc95k8+Q7ym8AXeso1vxquEXgSFNUcxeCyloaE=","index.html":"sha256-A+4N2RkhVlNapTwKUG7NBJVjbJPkP7AeAh4mJWfDaw0=","author.html":"sha256-p2+YWjZQwoUPjY204Wo2lH3kflXYCOaKvgWJ+WIRYEA=","apple-touch-icon.png":"sha256-6S8n6c7c6uLPRWkEdhIlko7E7baGaNmuSYLdw1MKg7M=","favicon.ico":"sha256-0U0rJJsTNoA2/tj1JrBJ7oZCptftHhNbeFjKGNGKLo4=","manifest.json":"sha256-SgfLsLWcvYSzdZnOuyMNQiCCPNkmrSrI+UCrCp03rSs=","icons/app-192.png":"sha256-KyGLFWfZ2gMQw/WhqzfsGyUqdD8061973lCOUuQgjxY=","icons/app-512.png":"sha256-E7l8e7p+kiOCEcbW+ke6woPYr/hRt2zBqN5dw6jth4s=","icons/app-maskable-512.png":"sha256-E7l8e7p+kiOCEcbW+ke6woPYr/hRt2zBqN5dw6jth4s=","icons/app.svg":"sha256-Y1slMpq59SZc+Ur0rWXpFKCNEkPluZG/hd8ZzLHkhGw=","icons/apple-touch-icon-152.png":"sha256-drCeK+ncwt6tWRTkMQA9wkN5gHKOyFbS4rdRM5q4hFo=","icons/apple-touch-icon-167.png":"sha256-2CZnoXS9m8odb3xZCyyPOzHPbK5RuM7IPY9NI1N1E5w=","icons/favicon-32.png":"sha256-4KblATAAbp4eSPcud5kPx8CsErNHs8NViwrrbGI7HAc="}).map(([file, digest]) => [new URL(file, base).href, digest]));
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
