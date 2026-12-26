// ao publicar uma versão nova, mude o número do cache
const C='musicb-v1';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(["./", "index.html", "manifest.webmanifest", "css/app.css", "icons/icon-192.png", "icons/icon-512.png", "js/config.js", "js/core.js", "js/chords.js", "js/setlists.js", "js/metronome.js", "js/stage.js", "js/rehearsal.js", "js/backup.js", "js/tuner.js", "js/mobile.js", "js/main.js", "js/sync.js", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&(x.startsWith('palco-')||x.startsWith('musicb-'))).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// rede primeiro, cache quando estiver offline
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||(u.origin!==location.origin&&u.hostname!=='cdn.jsdelivr.net'))return;e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request)))});
