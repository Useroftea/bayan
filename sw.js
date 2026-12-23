// Written by tools/build.mjs. App files: newest first, saved copy when offline. Texts and fonts: saved copy first, replaced when the texts change.
const V='2.0.0-5ce177',D='ac9d8e8814',APP='bayan-app',TEXT='bayan-text';
const SHELL=['./','assets/app.js','assets/app.css','assets/icon.svg','manifest.webmanifest','version.json','privacy.html'];
const FIRST=['core','words','index','sunnah'].map(x=>'data/'+x+'.js?v='+D).concat(["assets/fonts/amiri-arabic-400-normal.woff2","assets/fonts/amiri-arabic-700-normal.woff2","assets/fonts/amiri-quran-arabic-400-normal.woff2","assets/fonts/readex-pro-arabic-wght-normal.woff2","assets/fonts/readex-pro-latin-ext-wght-normal.woff2","assets/fonts/readex-pro-latin-wght-normal.woff2","assets/fonts/reem-kufi-arabic-wght-normal.woff2","assets/fonts/reem-kufi-latin-wght-normal.woff2"]);
self.addEventListener('install',e=>e.waitUntil((async()=>{await(await caches.open(APP)).addAll(SHELL.map(u=>new Request(u,{cache:'reload'})));const c=await caches.open(TEXT);for(const u of FIRST)if(!await c.match(u))await c.add(u);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('bayan')&&k!==APP&&k!==TEXT)await caches.delete(k);const c=await caches.open(TEXT);for(const r of await c.keys()){const v=new URL(r.url).searchParams.get('v');if(v&&v!==D)await c.delete(r)}await self.clients.claim()})()));
const put=async(n,q,r)=>{if(r.ok&&r.status===200)await(await caches.open(n)).put(q,r)};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(/\.(apk|pdf)$/.test(u.pathname))return;if(q.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 if(/\/(data|fonts|voice)\//.test(u.pathname)){e.respondWith(caches.match(q).then(m=>m||fetch(q).then(r=>{e.waitUntil(put(TEXT,q,r.clone()));return r})));return}
 const key=q.mode==='navigate'?self.registration.scope:q;
 e.respondWith(fetch(q.mode==='navigate'?q.url:q,{cache:'no-cache'}).then(r=>{e.waitUntil(put(APP,key,r.clone()));return r}).catch(()=>caches.match(key,{ignoreSearch:true}).then(m=>m||Response.error())))});
