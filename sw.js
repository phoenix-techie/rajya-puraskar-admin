/* Lets the page open without network. Only the page's own files are kept: network first, the copy when there is no network.
 * Replies of the database and photos never pass through here. Change V when a file is added or removed. */
'use strict';
const V='rp-files-1',FILES=['index.html','i18n.js','marks.js','import.js','config.js','supabase.js','logo.png','privacy.html'],BASE=new URL('./',self.location).pathname,WAIT=4000;
async function load(name){const r=await fetch(BASE+name,{cache:'no-cache'});if(r.ok)await(await caches.open(V)).put(BASE+name,r.clone());else if(r.status!==404)throw new Error('busy');return r}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(Promise.all(FILES.map(load)))});   // network lost in the middle: the install fails and is tried again at the next visit
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('rp-files-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(BASE))return;
  const name=u.pathname.slice(BASE.length)||'index.html';if(!FILES.includes(name))return;
  const net=load(name);e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{let late;const slow=new Promise(ok=>{late=setTimeout(ok,WAIT)});try{const r=await Promise.race([net,slow]);if(r&&r.ok)return r}catch{}finally{clearTimeout(late)}
    return await(await caches.open(V)).match(BASE+name)||net})())});
