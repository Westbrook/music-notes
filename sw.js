/* Generated release data; paths resolve against this worker's deployment scope. */
const version = '478a15f5feddbe61';
const files = ["apple-touch-icon.png","assets/author-BM43p68D.js","assets/author-DGTxyBBd.css","assets/author-ui-C6_pzlEd.js","assets/button-content-CB62cQHJ.css","assets/button-content-D1QfdD6s.js","assets/listen-controller-oXlpX2I1.js","assets/notation-fonts-BN8TYhU_.js","assets/offline-status-ClHYyCHM.js","assets/readonly-signal-34tg1g1a.js","assets/render-CoVNFOiy.js","assets/semantics-aryKjEQn.js","assets/ui-runtime-DZIFwxVs.js","assets/workbook-BcA8Wh5c.css","assets/workbook-DX6M4dCw.js","author.html","favicon.ico","icons/app-192.png","icons/app-512.png","icons/app-maskable-512.png","icons/app.svg","icons/apple-touch-icon-152.png","icons/apple-touch-icon-167.png","icons/favicon-32.png","index.html","manifest.json"];
const base = self.registration.scope;
const prefix = `music-notes:${base}:`;
const cacheName = prefix + version;
const urls = new Set(files.map(file => new URL(file, base).href));
const integrity = Object.fromEntries(Object.entries({"assets/author-DGTxyBBd.css":"sha256-5kbtE3cEf/zYbQPIXJCnew/vT/65SV7ZERTWohEyA+I=","assets/workbook-BcA8Wh5c.css":"sha256-b3dfezZNB09d+fMM85kVSwQvApMfv12Oos06fgpbjlU=","assets/button-content-CB62cQHJ.css":"sha256-08RDjnj5CeMqP2j5O/C80upm8Itvr1ZFKb0xC7ELCtE=","assets/ui-runtime-DZIFwxVs.js":"sha256-Bgrde+VxsqNyBtfSittbEHFyQ4JQxHzJ4DCTGpLupW0=","assets/author-ui-C6_pzlEd.js":"sha256-rGzaoe82HytoJJftKK55tYNxxEfmGOxWJtUXwrELFco=","assets/notation-fonts-BN8TYhU_.js":"sha256-YWxsRrrX5t76xVVLbpzv7kNlaYnSF5PgjyJlFAWQ47M=","assets/author-BM43p68D.js":"sha256-pv+I8wMVCZ50jR9/g4NQK3sxmxOLXVueHwO7XbwcfPw=","assets/workbook-DX6M4dCw.js":"sha256-RN4dmaCPHgQ5ztnQAWRCMMx4FhiMxfKzwEJn8Ti8KNw=","assets/readonly-signal-34tg1g1a.js":"sha256-aQP0PI62Q8mJ8eT0cI7EA+/S9n2Dv/HCj9RVHBcRDbg=","assets/offline-status-ClHYyCHM.js":"sha256-nxyiH9wVUO+9vLvaxvq06ZwbXCXwV3nlY0uzfd9J8U4=","assets/button-content-D1QfdD6s.js":"sha256-7jPcZobJQ80sDMIkYSmh3tMHHeFBDu6sts+tmCMjS/w=","assets/listen-controller-oXlpX2I1.js":"sha256-FceOpdsGYxqoruFScjnmjeV3Wi7F97YksdwSHxlFNPU=","assets/render-CoVNFOiy.js":"sha256-LBTpYNzk3hwJdW2VAvq9rDk/Me2oswl0luVtf6pzv+Q=","assets/semantics-aryKjEQn.js":"sha256-UjMc+aa8nkkYjvtXb62xamfUD7z+16o2Jfzdeufct0U=","index.html":"sha256-bAykRIudrK5/fc/1ZcgzpCRw+H8C9lYiFEcL+Q1qmoI=","author.html":"sha256-IW0fa9ymkObJwz5l+G5m315kHWtwr6Yntrn/C4Tt5O8=","apple-touch-icon.png":"sha256-6S8n6c7c6uLPRWkEdhIlko7E7baGaNmuSYLdw1MKg7M=","favicon.ico":"sha256-0U0rJJsTNoA2/tj1JrBJ7oZCptftHhNbeFjKGNGKLo4=","manifest.json":"sha256-SgfLsLWcvYSzdZnOuyMNQiCCPNkmrSrI+UCrCp03rSs=","icons/app-192.png":"sha256-KyGLFWfZ2gMQw/WhqzfsGyUqdD8061973lCOUuQgjxY=","icons/app-512.png":"sha256-E7l8e7p+kiOCEcbW+ke6woPYr/hRt2zBqN5dw6jth4s=","icons/app-maskable-512.png":"sha256-E7l8e7p+kiOCEcbW+ke6woPYr/hRt2zBqN5dw6jth4s=","icons/app.svg":"sha256-Y1slMpq59SZc+Ur0rWXpFKCNEkPluZG/hd8ZzLHkhGw=","icons/apple-touch-icon-152.png":"sha256-drCeK+ncwt6tWRTkMQA9wkN5gHKOyFbS4rdRM5q4hFo=","icons/apple-touch-icon-167.png":"sha256-2CZnoXS9m8odb3xZCyyPOzHPbK5RuM7IPY9NI1N1E5w=","icons/favicon-32.png":"sha256-4KblATAAbp4eSPcud5kPx8CsErNHs8NViwrrbGI7HAc="}).map(([file, digest]) => [new URL(file, base).href, digest]));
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
