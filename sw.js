/* USMA CoachPro — PWA shell cache.
   No Supabase, authentication, API, or personal data is cached here. */
const CACHE_NAME = "usma-coachpro-shell-v11";
const APP_SHELL = [
  "/",
  "/index.html",
  "/offline.html",
  "/coachpro-i18n.js?v=2",
  "/offline-core.js",
  "/offline-view.js",
  "/manifest.webmanifest",
  "/icons/usma-app.svg",
  "/icons/coachpro-192.png",
  "/icons/coachpro-512.png",
  "/icons/coachpro-apple.png",
  "/icons/coachpro-maskable.png",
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
    // OAuth callbacks must not enter the shell cache (even by response URL).
    if (url.searchParams.has("code") || url.searchParams.has("error") || url.searchParams.has("error_description")) return;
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

  if (["/coachpro-i18n.js", "/offline-core.js", "/offline-view.js", "/manifest.webmanifest", "/icons/usma-app.svg", "/icons/coachpro-192.png", "/icons/coachpro-512.png", "/icons/coachpro-apple.png", "/icons/coachpro-maskable.png", "/usma_logo_transparent.png"].includes(url.pathname)) {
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

// A local receipt records that the worker displayed a test or it was clicked.
 // Contains only timestamps, no account, club or content. Kept separate from shell updates.
 const TEST_CACHE='coachpro-device-receipt-v1',TEST_RECEIPT='/__coachpro-test-receipt';
 async function saveTestReceipt(value){
   try{const c=await caches.open(TEST_CACHE);await c.put(TEST_RECEIPT,new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json'}}));}catch{}
 }
 async function readTestReceipt(){
   try{const c=await caches.open(TEST_CACHE),r=await c.match(TEST_RECEIPT);return r?await r.json():null;}catch{return null;}
 }
 // Device alerts contain no private data; focus the app or launch its home page.
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  if(event.notification.tag!=='coachpro-notifications')return;
  event.waitUntil((async()=>{
    if(event.notification.data?.test===true&&Number.isFinite(event.notification.data.receivedAt)){const old=await readTestReceipt();if(old?.receivedAt===event.notification.data.receivedAt)await saveTestReceipt({...old,clickedAt:Date.now()});}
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
    const receivedAt=Date.now();
    await self.registration.showNotification('Coach TOUG Pro',{
      body:data.test===true?'Notification de test Coach TOUG Pro.':'De nouvelles informations sont disponibles. Ouvre Coach TOUG Pro pour les consulter.',
      tag:'coachpro-notifications',
      icon:'/icons/coachpro-192.png',
      badge:'/icons/coachpro-192.png',data:{test:data.test===true,receivedAt}
    });
    if(data.test===true)await saveTestReceipt({receivedAt,clickedAt:null});
  })());
});

self.addEventListener('message',event=>{
 if(event.data?.type==='COACHPRO_PUSH_RECEIPT'&&event.ports?.[0]){event.waitUntil(readTestReceipt().then(receipt=>event.ports[0].postMessage({type:'COACHPRO_PUSH_RECEIPT',receipt})));return;}
 if(event.data?.type!=='COACHPRO_OFFLINE_CHECK'||!event.ports?.[0])return;
 event.waitUntil((async()=>{let ready=false;try{const cache=await caches.open(CACHE_NAME);ready=(await Promise.all(['/offline.html','/offline-core.js','/offline-view.js'].map(path=>cache.match(path)))).every(x=>x&&x.ok);}catch{}event.ports[0].postMessage({type:'COACHPRO_OFFLINE_READY',ready});})());
});
