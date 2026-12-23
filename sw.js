/* Deja instalar TicketFlow como app. Siempre busca la version publicada; la copia
   guardada se usa solo si no hay conexion. Los datos (script.google.com) no pasan
   por aca ni se guardan. */
const COPIA = "ticketflow-1";
self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(k => k.indexOf("ticketflow-")===0 && k!==COPIA).map(k => caches.delete(k)));
  }).then(() => self.clients.claim()));
});
self.addEventListener("fetch", function(e){
  const u = new URL(e.request.url);
  if(e.request.method!=="GET" || u.origin!==self.location.origin) return;
  const clave = u.origin + u.pathname;
  e.respondWith(fetch(clave, {cache:"no-cache"}).then(function(r){
    if(r.ok){ const c = r.clone(); e.waitUntil(caches.open(COPIA).then(k => k.put(clave, c))); }
    return r;
  }).catch(() => caches.match(clave).then(r => r || Response.error())));
});
