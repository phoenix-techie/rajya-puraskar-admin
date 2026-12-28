/* Lets the page open without network. Only the page's own files are kept: network first, the copy when there is no network.
 * After an upload the next opening shows the new files at once; V need not change for that, only when a file is added or removed.
 * The copy is always replaced as a whole, so an old page never meets a new marks.js. Replies of the database and photos never pass through here. */
'use strict';
const V='rp-files-1',FILES=['index.html','i18n.js','marks.js','import.js','config.js','supabase.js','logo.png','privacy.html'],BASE=new URL('./',self.location).pathname,WAIT=4000;
let copyUntil=0;                                       // the page itself came from the copy: its files come from there too
const load=async name=>{const r=await fetch(BASE+name,{cache:'no-cache'});if(!r.ok&&r.status!==404)throw new Error('busy');return r};
const kept=async name=>(await caches.open(V)).match(BASE+name);
async function keepAll(){const all=await Promise.all(FILES.map(async n=>{const r=await load(n);return[n,r,r.ok&&await r.blob()]})),c=await caches.open(V);   // everything has arrived before anything is replaced
  await Promise.all(all.map(([n,r,b])=>b?c.put(BASE+n,new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||b.type}})):0))}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(keepAll())});   // network lost in the middle: the install fails and is tried again at the next visit
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('rp-files-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(BASE))return;
  const name=u.pathname.slice(BASE.length)||'index.html',page=name==='index.html';if(!FILES.includes(name))return;
  e.respondWith((async()=>{if(!page&&Date.now()<copyUntil){const c=await kept(name);if(c)return c}
    const net=load(name);net.catch(()=>{});let late;const slow=new Promise(ok=>{late=setTimeout(ok,WAIT)});
    try{const r=await Promise.race([net,slow]);if(r&&r.ok){if(page){copyUntil=0;e.waitUntil(keepAll().catch(()=>{}))}return r}}catch{}finally{clearTimeout(late)}
    const c=await kept(name);if(c&&page)copyUntil=Date.now()+15000;return c||net})())});
