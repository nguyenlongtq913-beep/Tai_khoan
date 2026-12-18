// Lưu toàn bộ app vào máy để mở được khi mất mạng.
// Khi sửa app, tăng số phiên bản ở dòng dưới để máy tải bản mới.
const C='quan-ly-tai-khoan-v1';
const F=['./','index.html','app.js','style.css','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',
'fonts/be-vietnam-pro-latin-400-normal.woff2','fonts/be-vietnam-pro-latin-600-normal.woff2','fonts/be-vietnam-pro-latin-800-normal.woff2',
'fonts/be-vietnam-pro-vietnamese-400-normal.woff2','fonts/be-vietnam-pro-vietnamese-600-normal.woff2','fonts/be-vietnam-pro-vietnamese-800-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
// Có mạng: lấy bản mới và lưu lại. Mất mạng: dùng bản đã lưu.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
