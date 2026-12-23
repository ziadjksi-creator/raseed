/* الشبكة أولاً عشان التحديث يوصل لوحده، والنسخة المحفوظة لو مفيش نت */
const C='raseed-2',L='../lib/',F=['./','app.js','app.css','manifest.webmanifest','icon-192.png',...['core.js','sheets.js','xlsx.js','zxing.js','zxing_reader.wasm','icons.js','base.css',...[400,600,700].flatMap(w=>[`f-arabic-${w}.woff2`,`f-latin-${w}.woff2`])].map(x=>L+x)];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('raseed-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json')) return;
  e.respondWith((async()=>{ const c=await caches.open(C),key=u.pathname; const old=()=>c.match(key,{ignoreSearch:true}); const net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{ if(r.ok) e.waitUntil(c.put(key,r.clone())); return r; }); net.catch(()=>{}); if(/\.(woff2|wasm)$/.test(key)||/(xlsx|zxing)\.js$/.test(key)){ const o=await old(); if(o) return o; }
    try{ return await Promise.race([net,new Promise((_,x)=>setTimeout(x,4000,Error('slow')))]); }catch(x){ return (await old())||net; } })()); });
