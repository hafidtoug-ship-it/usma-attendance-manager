/* USMA CoachPro — PWA shell cache.
   No Supabase, authentication, API, or personal data is cached here. */
const CACHE_NAME = "usma-coachpro-shell-v7";
const APP_SHELL = [
  "/",
  "/index.html",
  "/offline.html",
  "/offline-core.js",
  "/offline-view.js",
  "/manifest.webmanifest",
  "/icons/usma-app.svg",
  "/icons/coachpro-192.png",
  "/icons/coachpro-512.png",
  "/icons/coachpro-apple.png",
  "/usma_logo_transparent.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith("usma-coachpro-shell-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache endpoints that could contain authentication or private club data.
  if (/\/(auth|rest|storage|functions|api)\//.test(url.pathname)) return;

  if (request.mode === "navigate") {
    const isHome = url.pathname === "/" || url.pathname === "/index.html";
    const isOffline = url.pathname === "/offline.html";
    if (!isHome && !isOffline) return;
    const key = isOffline ? "/offline.html" : "/";
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok && response.headers.get("content-type")?.includes("text/html")) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(key, copy)));
        }
        return response;
      }).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        // The offline viewer is a separate static page, not the business application.
        return (await cache.match("/offline.html")) || Response.error();
      })
    );
    return;
  }

  if (["/offline-core.js", "/offline-view.js", "/manifest.webmanifest", "/icons/usma-app.svg", "/icons/coachpro-192.png", "/icons/coachpro-512.png", "/icons/coachpro-apple.png", "/usma_logo_transparent.png"].includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }))
    );
  }
});

// Device alerts contain no private data; focus the app or launch its home page.
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  if(event.notification.tag!=='coachpro-notifications')return;
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const client=windows.find(c=>new URL(c.url).origin===self.location.origin);
    if(client){await client.focus();client.postMessage({type:'COACHPRO_OPEN_NOTIFICATIONS'});return;}
    await self.clients.openWindow('/?notifications=1');
  })());
});

// Incoming Web Push works without a live page. The encrypted payload contains only a type/test bit.
self.addEventListener('push',event=>{
  event.waitUntil((async()=>{
    let data;try{data=event.data?.json();}catch{return;}
    if(data?.type!=='coachpro')return;
    await self.registration.showNotification('Coach TOUG Pro',{
      body:data.test===true?'Notification de test Coach TOUG Pro.':'De nouvelles informations sont disponibles. Ouvre Coach TOUG Pro pour les consulter.',
      tag:'coachpro-notifications',
      icon:'/icons/coachpro-192.png',
      badge:'/icons/coachpro-192.png'
    });
  })());
});

self.addEventListener('message',event=>{
 if(event.data?.type!=='COACHPRO_OFFLINE_CHECK'||!event.ports?.[0])return;
 event.waitUntil((async()=>{let ready=false;try{const cache=await caches.open(CACHE_NAME);ready=(await Promise.all(['/offline.html','/offline-core.js','/offline-view.js'].map(path=>cache.match(path)))).every(x=>x&&x.ok);}catch{}event.ports[0].postMessage({type:'COACHPRO_OFFLINE_READY',ready});})());
});
