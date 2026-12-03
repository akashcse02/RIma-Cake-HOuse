const CACHE_NAME = "rima-cake-shell-v2";
const APP_SHELL = ["/", "/manifest.webmanifest", "/rima-cake-logo.svg"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || caches.match("/"))));
});

self.addEventListener("push", event => {
  let payload = { title:"Rima Cake order update", body:"Your order has a new update.", url:"/track" };
  try { if (event.data) payload = { ...payload, ...event.data.json() }; } catch {}
  event.waitUntil(self.registration.showNotification(payload.title, {
    body:payload.body, icon:"/rima-cake-logo.svg", badge:"/rima-cake-logo.svg",
    data:{ url:payload.url || "/track" }
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = event.notification.data?.url || "/track";
  event.waitUntil(clients.matchAll({ type:"window", includeUncontrolled:true }).then(windows => {
    const existing = windows.find(client => "focus" in client);
    return existing ? existing.navigate(target).then(client=>client.focus()) : clients.openWindow(target);
  }));
});
