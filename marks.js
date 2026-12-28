/* KSBSG Rajya Puraskar 2K26: pages of the examiner and the chief examiner, with the offline store and the sending of marks.
 * Interface and rules: CONTRACT.md. The three promises this file has to keep:
 *   1. "Submitted" is shown only after the mark is on the phone's disk. It leaves the queue only when the server said ok for it.
 *   2. After submitting, the value is never drawn again, and it is on the phone only encrypted, only until it is sent.
 *   3. A queue belongs to the BSG ID that entered it. Nobody else sees it or sends it.
 *
 * What is stored (IndexedDB 'rp-marks', or window.RPStore in the Android app):
 *   dk       device keys (AES-GCM for contents, HMAC for names). In IndexedDB they cannot be exported.
 *   v:<who>  the vault: token, me and the child list, under a random key that is wrapped by PIN (PBKDF2) and then by the device key.
 *   queue    one record for each child and item. s='q' waiting, s='d' sent: then only "done" is left in it, without the value.
 *   <who> and the record names are HMACs, so not even a BSG ID can be read from the store. */
'use strict';
window.RPMarks=(()=>{
const ITER=310000,BATCH=100,EVERY=30000,LIST_EVERY=300000,CHIEF_EVERY=60000,MAX_WAIT=120000,TIMEOUT=30000,TRIES=5,LOCK=15*60000,PAGE=60,TAB='rp-mk';

/* ---------- text ---------- */
const ML={
'Marks':'മാർക്ക്','Loading…':'തുറക്കുന്നു…','Centre':'കേന്ദ്രം','Items':'ഇനങ്ങൾ','Back':'പിന്നോട്ട്','Scout':'സ്കൗട്ട്','Guide':'ഗൈഡ്','Not allowed':'അനുമതിയില്ല',
'All sent':'എല്ലാം അയച്ചു','{0} waiting to be sent':'{0} എണ്ണം അയയ്ക്കാൻ ബാക്കി','No network, marks are safe on this phone':'നെറ്റ്‌വർക്ക് ഇല്ല, മാർക്കുകൾ ഈ ഫോണിൽ സുരക്ഷിതമാണ്','Sending…':'അയയ്ക്കുന്നു…','Send now':'ഇപ്പോൾ അയയ്ക്കുക',
'{0} not accepted':'{0} എണ്ണം സ്വീകരിച്ചില്ല','Show':'കാണിക്കുക','Hide':'മറയ്ക്കുക','Try again':'വീണ്ടും ശ്രമിക്കുക','Try all again':'എല്ലാം വീണ്ടും ശ്രമിക്കുക','Not sent yet: {0}':'ഇതുവരെ അയയ്ക്കാനായില്ല: {0}','Sign in':'സൈൻ ഇൻ',
'Please sign in again.':'വീണ്ടും സൈൻ ഇൻ ചെയ്യുക.','{0} marks are safe on this phone. They are sent after you sign in.':'{0} മാർക്ക് ഈ ഫോണിൽ സുരക്ഷിതമാണ്. സൈൻ ഇൻ ചെയ്താൽ അവ അയയ്ക്കും.',
'{0} marks of another person are waiting on this phone. Only that person can send them, by signing in here.':'മറ്റൊരാൾ ചേർത്ത {0} മാർക്ക് ഈ ഫോണിൽ അയയ്ക്കാൻ ബാക്കിയുണ്ട്. ആ ആൾ തന്നെ ഈ ഫോണിൽ സൈൻ ഇൻ ചെയ്താലേ അവ അയയ്ക്കൂ.',
'It is sent by itself when the main admin opens this item again.':'മെയിൻ അഡ്മിൻ ഈ ഇനം വീണ്ടും തുറന്നാൽ ഇത് തനിയെ അയയ്ക്കും.','This entry cannot be read on this phone. Tell the state office.':'ഈ ഫോണിൽ ഈ മാർക്ക് വായിക്കാനാവുന്നില്ല. സ്റ്റേറ്റ് ഓഫീസിൽ അറിയിക്കുക.',
'Open until {0}':'{0} വരെ ചേർക്കാം','Opens {0}':'{0} മുതൽ ചേർക്കാം','Time is over':'സമയം കഴിഞ്ഞു','Time is not set yet':'സമയം നിശ്ചയിച്ചിട്ടില്ല','Opened again until {0}':'വീണ്ടും തുറന്നു: {0} വരെ ചേർക്കാം',
'This item is not open now.':'ഈ ഇനത്തിൽ ഇപ്പോൾ മാർക്ക് ചേർക്കാനാവില്ല.','Time now: {0}. If this is wrong, connect to the network once.':'ഇപ്പോഴത്തെ സമയം: {0}. ഇത് തെറ്റാണെങ്കിൽ ഒരിക്കൽ നെറ്റ്‌വർക്കിൽ ബന്ധിപ്പിക്കുക.',
'Maximum {0}':'പരമാവധി {0}','{0} of {1} done':'{1}-ൽ {0} പേർ കഴിഞ്ഞു','To do':'ബാക്കി','Submitted':'സമർപ്പിച്ചു','Search number, BSG ID or name':'നമ്പർ, BSG ID, പേര് തിരയുക','Scan QR':'QR സ്കാൻ ചെയ്യുക','Show more':'കൂടുതൽ കാണിക്കുക',
'No child found.':'ആരെയും കണ്ടില്ല.','All children of this item are done.':'ഈ ഇനത്തിൽ എല്ലാവരും കഴിഞ്ഞു.','Nobody yet.':'ഇതുവരെ ആരുമില്ല.','This child is not in the list of this centre.':'ഈ കുട്ടി ഈ കേന്ദ്രത്തിന്റെ ലിസ്റ്റിൽ ഇല്ല.','This child already has a mark for this item.':'ഈ കുട്ടിക്ക് ഈ ഇനത്തിൽ മാർക്ക് നേരത്തെ സമർപ്പിച്ചു.',
'Absent':'ഹാജരില്ല','Mark (0 to {0})':'മാർക്ക് (0 മുതൽ {0} വരെ)','Continue':'തുടരുക','Next child':'അടുത്ത കുട്ടി','Use 0 to {0}':'0 മുതൽ {0} വരെ മാത്രം','Use 0 to {0}, like 6 or 6.5':'0 മുതൽ {0} വരെ മാത്രം, 6 അല്ലെങ്കിൽ 6.5 പോലെ',
'After submitting you cannot see or change it.':'സമർപ്പിച്ചാൽ പിന്നെ ഇത് കാണാനോ മാറ്റാനോ കഴിയില്ല.','Submit':'സമർപ്പിക്കുക','Go back':'തിരികെ പോകുക','Saving…':'സേവ് ചെയ്യുന്നു…','{0}: submitted':'{0}: സമർപ്പിച്ചു',
'NOT saved. This phone could not store the mark. Free some space on the phone and press Submit again.':'സേവ് ആയിട്ടില്ല! മാർക്ക് ഈ ഫോണിൽ സൂക്ഷിക്കാനായില്ല. ഫോണിൽ സ്ഥലം ഒഴിവാക്കി വീണ്ടും "സമർപ്പിക്കുക" അമർത്തുക.','This phone cannot keep marks safely. Use another browser or phone.':'ഈ ഫോണിൽ മാർക്ക് സുരക്ഷിതമായി സൂക്ഷിക്കാനാവില്ല. വേറെ ബ്രൗസറോ ഫോണോ ഉപയോഗിക്കുക.',
'Ready to work without network. List of {0}.':'നെറ്റ്‌വർക്ക് ഇല്ലാതെയും ഉപയോഗിക്കാം. ലിസ്റ്റ്: {0}.','To work without network, sign in once with your PIN while there is network.':'നെറ്റ്‌വർക്ക് ഇല്ലാതെ ഉപയോഗിക്കാൻ, നെറ്റ്‌വർക്ക് ഉള്ളപ്പോൾ ഒരിക്കൽ PIN കൊടുത്ത് സൈൻ ഇൻ ചെയ്യുക.',
'The list could not be loaded. Connect to the network and try again.':'ലിസ്റ്റ് തുറക്കാനായില്ല. നെറ്റ്‌വർക്കിൽ ബന്ധിപ്പിച്ച് വീണ്ടും ശ്രമിക്കുക.','No duty is given to you yet. Ask the state office.':'നിങ്ങൾക്ക് ഇതുവരെ ചുമതല തന്നിട്ടില്ല. സ്റ്റേറ്റ് ഓഫീസിൽ ചോദിക്കുക.',
'Outside the time of this item':'ഈ ഇനത്തിന്റെ സമയത്തല്ല മാർക്ക് ചേർത്തത്','This child and item are not in your duty':'ഈ കുട്ടിയും ഇനവും നിങ്ങളുടെ ചുമതലയിൽ ഇല്ല','This child or item is no longer in the list':'ഈ കുട്ടിയോ ഇനമോ ഇപ്പോൾ ലിസ്റ്റിൽ ഇല്ല','This login is inactive. Ask the main admin.':'ഈ ലോഗിൻ നിർത്തി വെച്ചിരിക്കുന്നു. മെയിൻ അഡ്മിനോട് ചോദിക്കുക.','Something went wrong. Try again.':'എന്തോ തകരാറ് പറ്റി. വീണ്ടും ശ്രമിക്കുക.','The server is busy. Try again in a moment.':'സെർവർ തിരക്കിലാണ്. അൽപ്പം കഴിഞ്ഞ് ശ്രമിക്കുക.','Could not connect. Try again.':'ബന്ധപ്പെടാനായില്ല. വീണ്ടും ശ്രമിക്കുക.',
'Wrong BSG ID or PIN.':'BSG ID അല്ലെങ്കിൽ PIN തെറ്റാണ്.','Too many wrong tries. Wait {0} minutes.':'പല തവണ തെറ്റി. {0} മിനിറ്റ് കാത്തിരിക്കുക.','No network, and this phone has no saved sign-in for this BSG ID. Connect to the network once and sign in.':'നെറ്റ്‌വർക്ക് ഇല്ല. ഈ BSG ID-യുടെ സൈൻ ഇൻ ഈ ഫോണിൽ ഇല്ല. ഒരിക്കൽ നെറ്റ്‌വർക്കിൽ ബന്ധിപ്പിച്ച് സൈൻ ഇൻ ചെയ്യുക.',
// chief examiner
'Approve marks':'മാർക്ക് അംഗീകരിക്കൽ','This page needs the network. There is no network now.':'ഈ പേജിന് നെറ്റ്‌വർക്ക് വേണം. ഇപ്പോൾ നെറ്റ്‌വർക്ക് ഇല്ല.','Numbers of {0}':'{0}-ലെ കണക്ക്','Marks that are not approved go to the state by themselves at 10 pm.':'അംഗീകരിക്കാത്ത മാർക്കുകൾ രാത്രി 10 മണിക്ക് തനിയെ സ്റ്റേറ്റിലേക്ക് പോകും.',
'No centre is given to you yet. Ask the state office.':'നിങ്ങൾക്ക് ഇതുവരെ കേന്ദ്രം തന്നിട്ടില്ല. സ്റ്റേറ്റ് ഓഫീസിൽ ചോദിക്കുക.','{0} children':'{0} കുട്ടികൾ','Entered':'ചേർത്തത്','Waiting for approval':'അംഗീകരിക്കാനുള്ളത്','No mark yet':'മാർക്ക് ഇല്ലാത്തവർ','With the state':'സ്റ്റേറ്റിലേക്ക് പോയത്','See marks':'മാർക്കുകൾ കാണുക','Children without a mark':'മാർക്ക് ഇല്ലാത്ത കുട്ടികൾ',
'Correct':'തിരുത്തുക','Came late':'വൈകി കിട്ടി','A second mark was also entered: {0}':'രണ്ടാമതൊരു മാർക്കും വന്നു: {0}','Approve {0} marks':'{0} മാർക്ക് അംഗീകരിക്കുക','{0} marks go to the state.':'{0} മാർക്ക് സ്റ്റേറ്റിലേക്ക് പോകും.','{0} children have no mark yet.':'{0} കുട്ടികൾക്ക് ഇതുവരെ മാർക്ക് ഇല്ല.','You cannot see them after this.':'ഇതിന് ശേഷം നിങ്ങൾക്ക് അവ കാണാൻ കഴിയില്ല.','Approve':'അംഗീകരിക്കുക','{0} marks approved':'{0} മാർക്ക് അംഗീകരിച്ചു','No marks are waiting for approval':'അംഗീകരിക്കാൻ മാർക്കുകൾ ഒന്നുമില്ല',
'New marks came in. Check the numbers again.':'പുതിയ മാർക്കുകൾ വന്നു. എണ്ണം ഒന്നുകൂടി നോക്കുക.','Old mark: {0}':'പഴയ മാർക്ക്: {0}','New mark':'പുതിയ മാർക്ക്','Save correction':'തിരുത്ത് സേവ് ചെയ്യുക','Corrected':'തിരുത്തി','This mark is already with the state':'ഈ മാർക്ക് സ്റ്റേറ്റിലേക്ക് പോയിക്കഴിഞ്ഞു','Centre not found':'കേന്ദ്രം കണ്ടില്ല'};
const X={};                                            // what the page gave to open(): api, t, toast, lang
const lang=()=>window.I18N?I18N.lang:(X.lang||'ml');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),fill=(s,a)=>s.replace(/\{(\d)\}/g,(x,i)=>i<a.length?a[i]:x);
function T(k,...a){if(lang()==='ml'&&own(ML,k))return fill(ML[k],a);const t=X.t||(window.I18N&&I18N.t);return t?t(k,...a):fill(k,a)}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),H=(k,...a)=>esc(T(k,...a));
const toast=m=>{if(X.toast)X.toast(m)};
const fmt=()=>new Intl.DateTimeFormat(lang()==='ml'?'ml-IN':'en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const when=d=>fmt().format(new Date(d));
const range=(a,b)=>{if(!a||!b)return T('Time is not set yet');const f=fmt();return f.formatRange?f.formatRange(new Date(a),new Date(b)):f.format(new Date(a))+' – '+f.format(new Date(b))};

/* ---------- small helpers ---------- */
const chain={};                                        // one after the other, by name, inside this page
const inTurn=(k,fn)=>{const p=(chain[k]||Promise.resolve()).then(fn);chain[k]=p.catch(()=>{});return p};
const only=(k,fn)=>navigator.locks?navigator.locks.request('rp-'+k,fn):inTurn(k,fn);   // the same across tabs
const te=new TextEncoder(),td=new TextDecoder(),rand=n=>crypto.getRandomValues(new Uint8Array(n));
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const mono=()=>performance.now(),norm=b=>{const s=String(b||'').replace(/\s/g,'').toUpperCase();return/^\d{9}$/.test(s)?'BSG'+s:s};
// The name goes into the seal, so a record cannot be put in the place of another one.
async function lock(key,bytes,name){const iv=rand(12),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:te.encode(name)},key,bytes)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return b64(o)}
async function unlock(key,s,name){const u=un64(s);return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:te.encode(name)},key,u.subarray(12)))}
const lockJ=(k,o,n)=>lock(k,te.encode(JSON.stringify(o,(p,v)=>p==='find'?undefined:v)),n),unlockJ=async(k,s,n)=>JSON.parse(td.decode(await unlock(k,s,n)));
const aes=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
const err=(m,x)=>Object.assign(new Error(m),x),NONE='No network, and this phone has no saved sign-in for this BSG ID. Connect to the network once and sign in.',NOSTORE='This phone cannot keep marks safely. Use another browser or phone.';

/* ---------- store ----------
 * kget, kupd(name, fn(old) -> new | null = delete | undefined = leave), qall(), qadd(rec, keys), qupd([[id, fn]]).
 * Every write is on disk when its promise resolves. */
function idbStore(){
  let p=null;
  const open=()=>p||(p=new Promise((ok,no)=>{const r=indexedDB.open('rp-marks',1),late=setTimeout(()=>no(new Error('store does not open')),8000);
    r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('queue',{keyPath:'id'})};
    r.onsuccess=()=>{clearTimeout(late);const d=r.result;d.onversionchange=()=>{d.close();p=null};d.onclose=()=>{p=null};ok(d)};r.onerror=()=>{clearTimeout(late);no(r.error)}}));
  // Phones drop the connection in the background, so a failed transaction is tried once more on a new one.
  async function tx(mode,fn){for(let i=0;;i++){try{const d=await open();return await new Promise((ok,no)=>{let out;const x=d.transaction(['kv','queue'],mode,{durability:'strict'}),stop=setTimeout(()=>{try{x.abort()}catch{}},10000);
      x.oncomplete=()=>{clearTimeout(stop);ok(out)};x.onabort=()=>{clearTimeout(stop);no(out instanceof Error?out:x.error||new Error('store stopped'))};fn(x.objectStore('kv'),x.objectStore('queue'),v=>{out=v},x)})}
    catch(e){if(i||e.final||e.name==='ConstraintError'||e.name==='QuotaExceededError')throw e;const old=p;p=null;try{(await old).close()}catch{}}}}
  const upd=(st,key,fn,put)=>{st.get(key).onsuccess=e=>{const old=e.target.result,n=fn(old);if(n===null)st.delete(key);else if(n!==undefined)put(n)}};
  return{
    kget:k=>tx('readonly',(kv,q,ret)=>{kv.get(k).onsuccess=e=>ret(e.target.result)}),
    kupd:(k,fn)=>tx('readwrite',(kv,q,ret)=>upd(kv,k,old=>{const n=fn(old);ret(n===undefined?old:n);return n},n=>kv.put(n,k))),
    qall:()=>tx('readonly',(kv,q,ret)=>{q.getAll().onsuccess=e=>ret(e.target.result)}),
    // If the browser data was cleared while this page stayed open, the key is put back together with the mark: a mark without its key would be lost.
    qadd:(rec,keys)=>tx('readwrite',(kv,q,ret,x)=>{kv.get('dk').onsuccess=e=>{const k=e.target.result;if(k&&k.id!==keys.id){ret(err('other key',{final:true,rekey:true}));return x.abort()}if(!k)kv.put(keys,'dk');q.add(rec)}}),
    qupd:list=>tx('readwrite',(kv,q)=>{for(const[id,fn]of list)upd(q,id,fn,n=>q.put(n))}),
    async newKeys(){return{id:b64(rand(9)),aes:await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']),mac:await crypto.subtle.generateKey({name:'HMAC',hash:'SHA-256'},false,['sign'])}},
    loadKeys:async k=>k};
}
// Android app: only get, set and del of whole strings. The app encrypts them with the Android Keystore and set() is atomic.
// The queue is cut into pieces of 50 so that a submit writes a few kilobytes, however long the queue is.
function appStore(R){
  let qs=null;const get=async k=>{const s=await R.get(k);return s==null?undefined:JSON.parse(s)},turn=fn=>inTurn('app',fn);
  // 'qn' is the number of pieces: one that can never be read again must not hide the pieces behind it.
  const load=async()=>{if(qs)return qs;const n=await get('qn')||0,a=[];for(let i=0,c;(c=await get('q'+i))||i<n;i++)a.push(c||[]);return qs=a};
  const put=async(i,c)=>{try{const more=i>=qs.length;await R.set('q'+i,JSON.stringify(c));qs[i]=c;if(more)await R.set('qn',String(qs.length))}catch(e){qs=null;throw e}};
  return{
    kget:k=>turn(()=>get(k)),
    kupd:(k,fn)=>turn(async()=>{const old=await get(k),n=fn(old);if(n===null)await R.del(k);else if(n!==undefined)await R.set(k,JSON.stringify(n));return n===undefined?old:n}),
    qall:()=>turn(async()=>(await load()).flat()),
    qadd:(rec,keys)=>turn(async()=>{const a=await load();if(a.some(c=>c.some(r=>r.id===rec.id)))throw err('there',{name:'ConstraintError'});
      const k=await get('dk');if(k&&k.id!==keys.id)throw err('other key',{rekey:true});if(!k)await R.set('dk',JSON.stringify(keys.raw));
      let i=a.findIndex(c=>c.length<50);if(i<0)i=a.length;await put(i,[...(a[i]||[]),rec])}),
    qupd:list=>turn(async()=>{const m=new Map(list),a=await load();for(let i=0;i<a.length;i++){let hit=false;const c=[];for(const r of a[i]){const n=m.has(r.id)?m.get(r.id)(r):undefined;if(n===undefined)c.push(r);else{hit=true;if(n)c.push(n)}}if(hit)await put(i,c)}}),
    newKeys:async()=>({id:b64(rand(9)),aes:b64(rand(32)),mac:b64(rand(32))}),
    loadKeys:async k=>({id:k.id,raw:k,aes:await aes(un64(k.aes)),mac:await crypto.subtle.importKey('raw',un64(k.mac),{name:'HMAC',hash:'SHA-256'},false,['sign'])})};
}
let store=null,keys=null;
const db=()=>store||(store=window.RPStore?appStore(window.RPStore):idbStore());
const dk=()=>inTurn('keys',async()=>{if(keys)return keys;if(!window.crypto||!crypto.subtle)throw err(NOSTORE);let k=await db().kget('dk');if(!k){const n=await db().newKeys();k=await db().kupd('dk',old=>old?undefined:n)}return keys=await db().loadKeys(k)});
const tag=async s=>b64(new Uint8Array(await crypto.subtle.sign('HMAC',(await dk()).mac,te.encode(s)))).slice(0,32);

/* ---------- vault ---------- */
const pinKey=async(pin,salt,iterations)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations},await crypto.subtle.importKey('raw',te.encode(String(pin)),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const tabSet=v=>{try{v?sessionStorage.setItem(TAB,JSON.stringify(v)):sessionStorage.removeItem(TAB)}catch{}},tabGet=()=>{try{return JSON.parse(sessionStorage.getItem(TAB))}catch{return null}};
// The tab keeps the vault key only wrapped by the device key, so a reload can go on without the PIN while the tab lives.
async function holdKey(s,vid,raw){s.vid=vid;s.dek=await aes(raw);tabSet({who:s.who,vid,k:await lock((await dk()).aes,raw,'t:'+vid)})}
async function openVault(v,pin){const d=await dk();let w;try{w=await unlock(d.aes,v.w,'w:'+v.id)}catch{throw err(NONE)}
  const raw=await unlock(await pinKey(pin,un64(v.salt),v.iter),td.decode(w),'p:'+v.id);return{raw,data:await unlockJ(await aes(raw),v.d,'v:'+v.id)}}
const vaultData=s=>({bsg:s.bsg,token:s.token,me:s.me,mine:s.mine,mineAt:s.mineAt,off:s.off});
async function newVault(s,pin){const d=await dk(),id=b64(rand(9)),salt=rand(16),raw=rand(32);
  const w=await lock(d.aes,te.encode(await lock(await pinKey(pin,salt,ITER),raw,'p:'+id)),'w:'+id),data=await lockJ(await aes(raw),vaultData(s),'v:'+id);
  await db().kupd('v:'+s.who,()=>({id,salt:b64(salt),iter:ITER,w,d:data}));await holdKey(s,id,raw)}
// false when this page has no key for the vault that is stored now
const saveVault=s=>inTurn('vault',async()=>{if(!s.dek||!s.token||s.dead)return false;const vid=s.vid,d=await lockJ(s.dek,vaultData(s),'v:'+vid);if(s.dead||s!==S)return false;
  const v=await db().kupd('v:'+s.who,old=>old&&old.id===vid?{...old,d}:undefined);return!!v&&v.id===vid});
async function dropVault(who){tabSet(null);if(who)await db().kupd('v:'+who,()=>null)}

/* ---------- session: who works on this phone now ---------- */
let S=null,starting=null;
const session=(bsg,who,me)=>({bsg,who,me,token:null,dek:null,vid:null,mine:null,mineAt:0,off:0,learnt:null,qk:new Map(),others:0,retry:new Set(),bad:new Map(),batch:BATCH,fails:0,nextTry:0,net:true,last:'',dead:''});
function endSession(){if(S)clearTimeout(S.timer);S=null}
// server time = clock of the phone + off. "sure" = learnt in this page and the clock was not touched since.
const learn=(s,now,t0)=>{const n=Date.parse(now);if(!n)return;const t=Date.now();s.off=n-(t0+t)/2;s.learnt={wall:t,mono:mono()}};
const sure=s=>!!s.learnt&&Math.abs(Date.now()-s.learnt.wall-(mono()-s.learnt.mono))<15000;
const serverNow=()=>Date.now()+(S?S.off:0);
function setMine(s,m){s.mine=m;const c=new Intl.Collator('en',{numeric:true}),by=new Map(),kid=new Map();
  for(const k of m.kids){kid.set(String(k.id),k);const q=String(k.centre_id);if(!by.has(q))by.set(q,[]);by.get(q).push(k)}
  for(const l of by.values()){l.sort((a,b)=>(!a.reg_no-!b.reg_no)||c.compare(a.reg_no,b.reg_no)||c.compare(a.name,b.name));l.forEach(k=>{k.find=(k.reg_no+' '+k.bsg_id+' '+k.name).toLowerCase()})}
  s.by=by;s.kid=kid;s.item=new Map(m.items.map(i=>[String(i.id),i]));s.done=new Set(m.done.map(d=>d[0]+'|'+d[1]))}
const isDone=(s,kid,item)=>s.done.has(kid+'|'+item)||s.qk.has(kid+'|'+item);
async function loadQueue(s){const d=await dk(),all=await db().qall(),qk=new Map(),at0=mono();let others=0;
  for(const r of all){if(r.who!==s.who){if(r.s==='q')others++;continue}let x;try{x=await unlockJ(d.aes,r.d,'q:'+r.id)}catch{x={kid:'?',item:r.id,why:'This entry cannot be read on this phone. Tell the state office.'}}
    qk.set(x.kid+'|'+x.item,{id:r.id,s:r.s,kid:x.kid,item:x.item,why:x.why||'',reg:x.reg||'',iname:x.iname||'',at0})}   // the value stays out of the page's memory
  s.qk=qk;s.others=others}
const waiting=s=>[...s.qk.values()].filter(r=>r.s==='q'),refused=s=>waiting(s).filter(r=>r.why),canSend=(s,r)=>r.s==='q'&&(!r.why||s.retry.has(r.id));

/* ---------- server ---------- */
const DEAD='Please sign in again.',INACTIVE='This login is inactive. Ask the main admin.';
async function call(s,action,args){let j;
  if(s.token&&window.SUPABASE_URL){const stop=new AbortController(),t=setTimeout(()=>stop.abort(),TIMEOUT);let r;
    try{r=await fetch(window.SUPABASE_URL+'/rest/v1/rpc/rp_api',{method:'POST',cache:'no-store',signal:stop.signal,headers:{'Content-Type':'application/json',apikey:window.SUPABASE_KEY||''},body:JSON.stringify({p_token:s.token,p_action:action,p_args:args})});j=await r.json()}
    catch{throw err('Could not connect. Try again.',{net:!r||r.ok})}finally{clearTimeout(t)}
    if(!r.ok||!j||typeof j.ok!=='boolean')throw err('The server is busy. Try again in a moment.');
    if(!j.ok)throw err(j.error||'Something went wrong. Try again.');return j.data}
  if(!X.api)throw err('Could not connect. Try again.',{net:true});let t;
  try{return await Promise.race([X.api(action,args),new Promise((_,no)=>{t=setTimeout(()=>no(err('Could not connect. Try again.',{net:true})),TIMEOUT)})])}
  catch(e){if(/fetch|connect|network|load failed/i.test(e.message))e.net=true;throw e}finally{clearTimeout(t)}}
// The login ended. The vault goes, because the PIN or the login is no longer good; the queue stays for the next sign-in.
async function ended(s,m){if(m!==DEAD&&m!==INACTIVE)return false;if(s.dead)return true;s.dead=m;s.dek=null;clearTimeout(s.timer);if(m===INACTIVE&&S===s){s.mine=null;V.view='home'}
  try{await dropVault(s.who)}catch{}if(S===s)redraw();return true}

/* ---------- child list ---------- */
function refresh(){const s=S;if(!s||s.dead)return Promise.resolve();return s.refreshing||(s.refreshing=(async()=>{const t0=Date.now(),m0=mono();s.listTry=m0;
  try{const m=await call(s,'marks.mine',{});if(!m||!Array.isArray(m.kids)||!Array.isArray(m.done))throw err('Something went wrong. Try again.');
    if(s!==S)return;learn(s,m.now,t0);setMine(s,m);s.mineAt=Date.now()+s.off;s.net=true;s.listErr='';
    // "Sent" notes are only needed until a stored list, asked for after the sending, says the same.
    if(await saveVault(s)){s.saved=true;const old=[...s.qk].filter(([,r])=>r.s==='d'&&r.at0<m0);if(old.length){await db().qupd(old.map(([,r])=>[r.id,o=>o&&o.s==='d'?null:undefined]));old.forEach(([k])=>s.qk.delete(k))}}else s.saved=false;
    // Refused only because of the time, and the item is open again now: send it by itself.
    for(const r of refused(s)){const k=s.kid.get(String(r.kid)),i=s.item.get(String(r.item));if(isTime(r.why)&&k&&i&&openState(i,k.centre_id).open)s.retry.add(r.id)}
    sync()}
  catch(e){s.listErr=e.message;if(e.net)s.net=false;await ended(s,e.message)}
  finally{s.refreshing=null;if(s===S)redraw()}})())}
const isTime=w=>/^Outside the time/.test(w);
function openState(i,centre){const n=serverNow(),a=Date.parse(i.start_at),b=Date.parse(i.end_at);if(n>=a&&n<=b)return{open:true,text:T('Open until {0}',when(b))};
  const u=(i.unlocks||[]).filter(x=>(x.centre_id==null||String(x.centre_id)===String(centre))&&Date.parse(x.until)>n).map(x=>Date.parse(x.until));if(u.length)return{open:true,text:T('Opened again until {0}',when(Math.max(...u)))};
  return{open:false,text:!a||!b?T('Time is not set yet'):n<a?T('Opens {0}',when(a)):T('Time is over')}}

/* ---------- sending ---------- */
const tell=(()=>{let c=null;try{c=new BroadcastChannel('rp-marks');c.onmessage=async()=>{const s=S;if(!s)return;try{await loadQueue(s)}catch{return}if(s===S)redraw()}}catch{}return()=>{if(c)c.postMessage(1)}})();
function plan(s){clearTimeout(s.timer);if(s!==S||s.dead||![...s.qk.values()].some(r=>canSend(s,r)))return;s.timer=setTimeout(()=>sync(),s.fails?Math.max(250,s.nextTry-mono()):EVERY)}
function sync(now){const s=S;if(!s||s.dead||!s.me)return Promise.resolve();
  if(s.busy){s.again=true;return s.busy}
  if(!now&&s.nextTry>mono()||![...s.qk.values()].some(r=>canSend(s,r))){plan(s);return Promise.resolve()}
  s.again=false;
  s.busy=(async()=>{try{
      // One tab sends at a time. A tab that hangs for two minutes is not waited for: sending twice is harmless.
      const free=!navigator.locks||s.blocked&&mono()-s.blocked>120000?(await pump(s),true):await navigator.locks.request('rp-sync',{ifAvailable:true},async l=>l?(await pump(s),true):false);
      s.blocked=free?0:s.blocked||mono()}
    catch(e){if(!await ended(s,e.message)){s.fails++;s.net=!e.net;s.last=e.net?'':e.message;s.nextTry=mono()+Math.min(MAX_WAIT,1000*2**Math.min(s.fails,8))*(.5+Math.random()/2)}}
    finally{s.busy=null;if(s===S){if(s.again&&!s.fails)setTimeout(()=>sync());plan(s);redraw()}}})();
  drawStatus();return s.busy}
async function pump(s){const d=await dk(),list=[];
  if(!sure(s)){const t0=Date.now(),m=await call(s,'me',{});learn(s,m&&m.now,t0)}
  for(const r of await db().qall()){if(r.s!=='q'||r.who!==s.who)continue;let x;try{x=await unlockJ(d.aes,r.d,'q:'+r.id)}catch{continue}if(!x.why||s.retry.has(r.id))list.push({id:r.id,x})}
  const bad=r=>s.bad.get(r.id)||0;list.sort((a,b)=>bad(a)-bad(b)||a.x.at-b.x.at);
  while(list.length){const part=list.splice(0,s.batch);
    try{
      // Both times are sent as server time when it is known for sure, so the server has nothing left to correct; otherwise both from the phone's clock.
      // x.off is there when the clock was known at the moment of entry: then a clock changed since then does no harm.
      const ok=sure(s),off=ok?s.off:0;
      const res=(await call(s,'marks.sync',{client_now:new Date(Date.now()+off).toISOString(),marks:part.map(({x})=>({kid:x.kid,item:x.item,mark:x.mark.trim(),at:new Date(x.at+(ok&&x.off!=null?x.off:off)).toISOString()}))})).results;
      if(!Array.isArray(res))throw err('Something went wrong. Try again.');
      const got=new Map(res.map(r=>[r.kid+'|'+r.item,r])),ups=[],mem=[];
      for(const{id,x}of part){const key=x.kid+'|'+x.item,r=got.get(key);if(!r)continue;const why=r.ok===true?'':String(r.why||'Something went wrong. Try again.');
        const data=await lockJ(d.aes,why?{...x,why}:{kid:x.kid,item:x.item},'q:'+id);
        ups.push([id,o=>o&&o.s==='q'?{...o,s:why?'q':'d',d:data}:undefined]);mem.push([key,id,why])}
      if(!ups.length)throw err('Something went wrong. Try again.');
      await db().qupd(ups);
      for(const[key,id,why]of mem){s.retry.delete(id);s.bad.delete(id);const m=s.qk.get(key);if(m)Object.assign(m,{s:why?'q':'d',why,at0:mono()})}
    }catch(e){
      // The server refuses the whole parcel: smaller parcels, and the one that fails alone goes to the end, so it cannot hold up the others.
      if(!e.net&&e.message!==DEAD&&e.message!==INACTIVE){if(part.length===1)s.bad.set(part[0].id,bad(part[0])+1);s.batch=Math.max(1,part.length>>2)}throw e}
    s.batch=Math.min(BATCH,s.batch*2);s.fails=0;s.nextTry=0;s.net=true;s.last='';tell();if(s===S)drawStatus()}}
async function put(s,kid,item,mark){
  for(let i=0;;i++){const d=await dk(),id=await tag('q:'+s.bsg+'|'+kid.id+'|'+item.id),x={kid:kid.id,item:item.id,mark:mark.padEnd(6),at:Date.now(),off:sure(s)?s.off:null,reg:kid.reg_no||kid.bsg_id,iname:item.name};
    const data=await lockJ(d.aes,x,'q:'+id);
    try{await db().qadd({id,who:s.who,s:'q',d:data},d)}catch(e){if(e.rekey&&!i){keys=null;s.who=await tag('who:'+s.bsg);continue}throw e}
    s.qk.set(kid.id+'|'+item.id,{id,s:'q',kid:kid.id,item:item.id,why:'',reg:x.reg,iname:x.iname,at0:mono()});return}}

/* ---------- called by the page ---------- */
const persist=()=>{try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch{}};
function afterLogin({bsg,pin,token,me}){const p=inTurn('login',async()=>{bsg=norm(bsg||me&&me.bsg_id);const who=await tag('who:'+bsg);
    if(me&&me.scope!=='examiner'){endSession();return dropVault(who)}
    persist();const old=S&&S.who===who?S:null,s=session(bsg,who,me||old&&old.me);s.token=token;
    if(old&&old.mine){setMine(s,old.mine);s.mineAt=old.mineAt;s.off=old.off;s.learnt=old.learnt}
    endSession();S=s;await loadQueue(s);
    // The stored list is kept when the PIN still opens it, in case the network goes away right now.
    const v=await db().kget('v:'+who);let kept=false;
    if(v){try{const o=await openVault(v,pin);if(!s.mine&&o.data.mine){setMine(s,o.data.mine);s.mineAt=o.data.mineAt;s.off=o.data.off||0}await holdKey(s,v.id,o.raw);kept=await saveVault(s)}catch{}}
    if(!kept)await newVault(s,pin);
    await db().kupd('v:'+who,o=>{if(!o||!o.t)return undefined;const{t,...n}=o;return n});
    s.saved=!!s.mine;refresh();sync(true)});
  starting=p.catch(()=>{});return p}

// Wrong tries are counted on disk before the PIN is tried, so closing the page does not give a free try.
function offlineLogin({bsg,pin}){return only('pin',async()=>{bsg=norm(bsg);const who=await tag('who:'+bsg),name='v:'+who,v=await db().kget(name),d=await dk();if(!v)throw err(NONE);
  let c={n:0,left:0,seen:0};if(v.t)try{c=await unlockJ(d.aes,v.t,'c:'+v.id)}catch{c={n:TRIES,left:LOCK,seen:Date.now()}}
  const now=Date.now(),keep=async()=>{const t=await lockJ(d.aes,c,'c:'+v.id);await db().kupd(name,o=>o&&o.id===v.id?{...o,t}:undefined)},wait=()=>err(T('Too many wrong tries. Wait {0} minutes.',Math.ceil(c.left/60000)));
  // Only time that really passed on the clock counts. A clock that was set back counts as no time at all.
  if(c.left>0){c.left=Math.max(0,c.left-Math.max(0,now-c.seen));c.seen=now;if(c.left>0){await keep();throw wait()}c.n=0}
  c.n++;c.seen=now;if(c.n>=TRIES)c.left=LOCK;await keep();
  let o;try{o=await openVault(v,pin)}catch(e){if(e.message===NONE)throw e;throw c.left>0?wait():err('Wrong BSG ID or PIN.')}
  c={n:0,left:0,seen:0};await keep();
  const s=session(bsg,who,o.data.me);s.token=o.data.token;s.off=o.data.off||0;if(o.data.mine)setMine(s,o.data.mine);s.mineAt=o.data.mineAt;s.saved=!!o.data.mine;
  endSession();S=s;await holdKey(s,v.id,o.raw);await loadQueue(s);persist();setTimeout(()=>{sync(true);refresh()});return{token:s.token,me:s.me}})}

// Removes the offline vault; the queue stays. With {bsg} also for a login that is not open now (the server said it is inactive).
async function signOut(o){const t=tabGet(),who=o&&o.bsg?await tag('who:'+norm(o.bsg)):S?S.who:t&&t.who;endSession();close();V=view0();await dropVault(who)}
const pending=()=>db().qall().then(a=>a.filter(r=>r.s==='q').length,()=>0);

// Page opened without afterLogin: a reload while the tab still had its token.
async function resume(me){const bsg=norm(me.bsg_id);if(S&&S.bsg===bsg&&!S.dead){S.me=me;return}
  endSession();const s=session(bsg,await tag('who:'+bsg),me),t=tabGet();
  if(t&&t.who===s.who)try{const d=await dk(),v=await db().kget('v:'+s.who);if(v&&v.id===t.vid){const raw=await unlock(d.aes,t.k,'t:'+t.vid);await holdKey(s,v.id,raw);const o=await unlockJ(s.dek,v.d,'v:'+v.id);s.token=o.token;s.off=o.off||0;if(o.mine){setMine(s,o.mine);s.mineAt=o.mineAt;s.saved=true}}}catch{}
  await loadQueue(s);S=s}

/* ---------- pages ---------- */
const CSS=`.rpm{max-width:720px;margin:auto}.rpm h2{font-size:21px;margin:0}.rpm-st{position:sticky;top:0;z-index:2;background:#fff;border-left:6px solid var(--ok,#176b3a);padding:8px 12px;margin:0 0 14px;box-shadow:0 2px 4px #0002;font-weight:600}
.rpm-st.w{border-color:var(--yel,#f6c414)}.rpm-st.b{border-color:var(--bad,#b3261e)}.rpm-st .l{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:space-between}.rpm-st ul{margin:8px 0;padding:0;list-style:none;font-weight:400;max-height:45vh;overflow:auto}.rpm-st li{border-top:1px solid var(--line,#d5dae6);padding:8px 0;display:flex;gap:10px;align-items:center;justify-content:space-between}.rpm-st li button{flex:none}
.rpm small,.rpm .m{color:var(--mut,#56607a);font-weight:400}.rpm small{font-size:14px}.rpm .ok{color:var(--ok,#176b3a);font-weight:700}.rpm .no{color:var(--bad,#b3261e);font-weight:700}.rpm-top{display:flex;gap:12px;align-items:center;margin:0 0 6px}.rpm button{min-height:44px}
.rpm-card,.rpm-row{display:block;width:100%;text-align:left;color:inherit;border-color:var(--line,#d5dae6);margin:10px 0;padding:12px 14px;font-weight:400;overflow-wrap:anywhere}.rpm-card.o{border-left:6px solid var(--ok,#176b3a)}.rpm-card b{font-size:19px;display:block}.rpm-card span,.rpm-row span{display:block}
.rpm-row{display:flex;align-items:center;gap:12px;margin:0;border:0;border-bottom:1px solid var(--line,#d5dae6);border-radius:0;padding:10px 4px;background:#fff}.rpm-row>span:first-child{flex:1}.rpm-row b{font-size:22px;letter-spacing:.5px}.rpm-row i{font-style:normal;color:var(--mut,#56607a);flex:none}.rpm-row .t{color:var(--ok,#176b3a);font-size:24px;font-weight:700}
.rpm-find{display:flex;gap:8px;margin:10px 0}.rpm-find input{flex:1}.rpm-find button{flex:none}.rpm-tabs{display:flex}.rpm-tabs button{flex:1;border-radius:0}.rpm-tabs button[aria-pressed=true]{background:var(--blue,#1d3f94);color:#fff}
.rpm-kid{border:1px solid var(--line,#d5dae6);border-left:6px solid var(--blue,#1d3f94);padding:10px 14px;margin:10px 0 14px;overflow-wrap:anywhere}.rpm-kid b{display:block;font-size:34px;line-height:1.2}.rpm-kid span{display:block;font-size:19px}
.rpm-pad{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:0 0 12px}.rpm-pad button{min-height:62px;font-size:26px;padding:0}.rpm-arm button:disabled{opacity:1}.rpm-wide{width:100%;min-height:56px!important;font-size:19px;margin:0 0 12px}.rpm-two{display:flex;gap:10px;margin:8px 0}.rpm-two button{flex:1}
.rpm-big{font-size:64px;line-height:1.1;font-weight:700;text-align:center;margin:8px 0;color:var(--blue,#1d3f94)}.rpm-big.a{font-size:38px}.rpm-in{font-size:28px;text-align:center;min-height:62px;margin:4px 0 12px}.rpm dl{display:grid;grid-template-columns:repeat(2,1fr);gap:6px 14px;margin:8px 0}.rpm dl div{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid var(--line,#d5dae6)}.rpm dt,.rpm dd{margin:0}.rpm dd{font-weight:700}.rpm-box{border:1px solid var(--line,#d5dae6);padding:12px 14px;margin:10px 0;overflow-wrap:anywhere}.rpm progress{width:100%;height:10px;accent-color:var(--blue,#1d3f94)}
@media(max-width:420px){.rpm dl{grid-template-columns:1fr}}`;
const view0=()=>({view:'home',centre:null,item:null,kid:null,mark:null,q:'',tab:'todo',n:PAGE,prob:false,flash:'',fault:''});
let V=view0(),C=null,root=null,mode='',tick=null,seq=0;
const q=s=>root&&root.querySelector(s),set=(e,h)=>{if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
const live=()=>!!root&&root.isConnected;
const sec=k=>H(k.section==='guide'?'Guide':'Scout');
const kidBox=(k,i)=>`<div class="rpm-kid"><small>${esc(i)}</small><b>${esc(k.reg_no||k.bsg_id)}</b><span>${esc(k.name)}</span><small>${k.section?sec(k)+', ':''}${esc(k.bsg_id)}</small></div>`;
const word=m=>m==='A'?T('Absent'):m,big=m=>`<p class="rpm-big${m==='A'?' a':''}">${esc(word(m))}</p>`;
const pad=max=>Number.isInteger(max)&&max<=20?`<div class="rpm-pad">${Array.from({length:max+1},(_,i)=>`<button type="button" data-rm="num" data-v="${i}">${i}</button>`).join('')}</div>`:
  `<label>${H('Mark (0 to {0})',max)}<input class="rpm-in" data-rf="num" inputmode="${Number.isInteger(max)?'numeric':'decimal'}" autocomplete="off" maxlength="6"></label><button type="button" class="pri rpm-wide" data-rm="typed">${H('Continue')}</button>`;
function typed(max){const v=q('[data-rf=num]').value.trim().replace(',','.'),n=Number(v);if(!/^\d{1,4}(\.\d)?$/.test(v)||n>max||n%(Number.isInteger(max)?1:.5)){toast(T(Number.isInteger(max)?'Use 0 to {0}':'Use 0 to {0}, like 6 or 6.5',max));return null}return String(n)}
// A second tap of a double tap must not hit a button of the next screen: its buttons wait a moment.
function show(html){const b=q('.rpm-body');b._h=null;b.innerHTML=html;b.classList.add('rpm-arm');const l=[...b.querySelectorAll('.rpm-pad button,[data-rm=submit],[data-rm=typed],[data-rm=absent],[data-rm=save],[data-rm=approve]')];l.forEach(x=>{x.disabled=true});setTimeout(()=>l.forEach(x=>{x.disabled=false}),350);
  const h=b.querySelector('h2,.rpm-kid');if(h){h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true})}window.scrollTo(0,0)}
const finder=v=>`<div class="rpm-find"><input type="search" data-rf="q" autocomplete="off" aria-label="${H('Search number, BSG ID or name')}" placeholder="${H('Search number, BSG ID or name')}" value="${esc(v)}">${mode==='exam'&&window.RPNativeScan?`<button type="button" data-rm="scan">${H('Scan QR')}</button>`:''}</div>`;

function frame(el){if(!document.getElementById('rpm-css')){const s=document.createElement('style');s.id='rpm-css';s.textContent=CSS;document.head.append(s)}
  root=document.createElement('div');root.className='rpm';root.innerHTML='<div class="rpm-st" role="status" hidden></div><div class="rpm-body"></div>';el.replaceChildren(root);
  root.addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b&&!b.disabled)act(b.dataset.rm,b.dataset.v,b)});
  root.addEventListener('input',e=>{if(e.target.dataset.rf==='q'){const o=mode==='chief'?C:V;o.q=e.target.value;o.n=PAGE;mode==='chief'?chiefRows():rows()}});
  root.addEventListener('change',e=>{if(e.target.dataset.rf==='centre'){V.centre=e.target.value;home()}});
  root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.rf==='num'){e.preventDefault();act('typed')}})}
async function open(o){const my=++seq;clearInterval(tick);Object.assign(X,{o,api:o.api,t:o.t,toast:o.toast,lang:o.lang});frame(o.el);
  if(o.me.scope==='chief'){mode='chief';if(!C||C.bsg!==o.me.bsg_id)C=chief0(o.me.bsg_id);tick=setInterval(()=>{if(live()&&!document.hidden)chiefLoad()},CHIEF_EVERY);chiefDraw();chiefLoad();return}
  mode='';if(o.me.scope!=='examiner')return show(`<p>${H('Not allowed')}</p>`);
  mode='exam';show(`<p>${H('Loading…')}</p>`);
  try{if(starting)await starting;await resume(o.me);if(my!==seq)return;if(V.bsg!==S.bsg)V=view0();V.bsg=S.bsg;persist()}
  catch(e){if(my===seq){console.error('marks store',e);show(`<p class="fail">${H(NOSTORE)}</p><button type="button" class="pri" data-rm="reopen">${H('Try again')}</button>`)}return}
  q('.rpm-st').hidden=false;drawStatus();draw();
  tick=setInterval(()=>{if(!live()||!S)return;if(mono()-(S.listTry||0)>=LIST_EVERY)refresh();redraw()},20000);
  sync(true);refresh()}
function close(){seq++;clearInterval(tick);tick=null;if(root)root.remove();root=null;C=null;mode=''}

/* ---------- examiner ---------- */
function redraw(){if(!live()||mode!=='exam'||!S)return;drawStatus();if(V.view==='home')home();else if(V.view==='list'){if(S.mine&&q('.rpm-list'))rows();else draw()}}
function drawStatus(){if(!live()||mode!=='exam'||!S)return;const s=S,w=waiting(s),bad=refused(s),n=w.length-bad.length,off=!navigator.onLine||!s.net,e=q('.rpm-st');let c='',h='';
  const btn=(a,k,v='')=>`<button type="button" data-rm="${a}" data-v="${esc(v)}">${H(k)}</button>`,line=(x,b='')=>`<div class="l"><span>${x}</span>${b}</div>`;
  if(s.dead){c='b';h=line(H(s.dead)+(w.length?' '+H('{0} marks are safe on this phone. They are sent after you sign in.',w.length):''),btn('signin','Sign in'))}
  else if(off){c='w';h=line(H('No network, marks are safe on this phone')+(n?'. '+H('{0} waiting to be sent',n):''),n?btn('send','Send now'):'')}
  else if(n){c='w';h=line(H('{0} waiting to be sent',n)+(s.busy?'. '+H('Sending…'):s.last?'. '+H('Not sent yet: {0}',T(s.last)):''),s.busy?'':btn('send','Send now'))}
  else if(!bad.length)h=line(H('All sent'));
  if(bad.length){c='b';h+=line(`<span class="no">${H('{0} not accepted',bad.length)}</span>`,btn('prob',V.prob?'Hide':'Show'));
    if(V.prob)h+=`<ul>${bad.slice(0,200).map(r=>{const k=s.kid&&s.kid.get(String(r.kid));return`<li><span>${esc(r.reg)}${k?' '+esc(k.name):''}, ${esc(r.iname)}<br><span class="no">${H(r.why)}</span>${isTime(r.why)?`<br><small>${H('It is sent by itself when the main admin opens this item again.')}</small>`:''}</span>${btn('retry','Try again',r.id)}</li>`}).join('')}</ul>${bad.length>1?btn('retry','Try all again'):''}`}
  if(s.others){c=c||'w';h+=line(`<small>${H('{0} marks of another person are waiting on this phone. Only that person can send them, by signing in here.',s.others)}</small>`)}
  e.className='rpm-st '+c;set(e,h)}
const dutyItems=()=>S.mine.items.filter(i=>S.mine.duties.some(d=>String(d.centre_id)===V.centre&&String(d.item_id)===String(i.id)));
const kids=()=>S.by.get(V.centre)||[],item=()=>S.item.get(V.item);
function draw(){const s=S;if(!live()||!s)return;if(!s.mine){V.view='home';return home()}
  if(V.view!=='home'&&!item())V.view='home';
  ({home,list,pad:padView,confirm:confirmView})[V.view]()}
function home(){const s=S,b=q('.rpm-body');b.classList.remove('rpm-arm');
  if(!s.mine)return set(b,s.dead?'':s.refreshing||!s.listErr?`<p>${H('Loading…')}</p>`:`<p class="fail">${s.net?H(s.listErr):H('The list could not be loaded. Connect to the network and try again.')}</p><button type="button" class="pri" data-rm="load">${H('Try again')}</button>`);
  const cs=s.mine.centres;if(!cs.some(c=>String(c.id)===V.centre))V.centre=cs.length?String(cs[0].id):null;
  if(!cs.length||!s.mine.items.length)return set(b,`<h2>${H('Marks')}</h2><p>${H('No duty is given to you yet. Ask the state office.')}</p>`);
  const l=kids();
  set(b,`<h2>${H('Marks')}</h2>${cs.length>1?`<label>${H('Centre')}<select data-rf="centre">${cs.map(c=>`<option value="${esc(c.id)}"${String(c.id)===V.centre?' selected':''}>${esc(c.name)}</option>`).join('')}</select></label>`:`<p class="m">${esc(cs[0].name)}</p>`}`+
    dutyItems().map(i=>{const o=openState(i,V.centre);return`<button type="button" class="rpm-card${o.open?' o':''}" data-rm="item" data-v="${esc(i.id)}"><b>${esc(i.name)}</b><small>${esc(range(i.start_at,i.end_at))}</small><span class="${o.open?'ok':'no'}">${esc(o.text)}</span><span>${H('{0} of {1} done',l.filter(k=>isDone(s,k.id,i.id)).length,l.length)}</span></button>`}).join('')+
    `<p><small>${s.saved?H('Ready to work without network. List of {0}.',when(s.mineAt)):H('To work without network, sign in once with your PIN while there is network.')}</small></p>`)}
function list(){show(`<div class="rpm-top"><button type="button" data-rm="home">‹ ${H('Items')}</button><h2>${esc(item().name)}</h2></div><p class="rpm-state" style="margin:0"></p><p class="rpm-count" style="margin:6px 0 0"></p>${finder(V.q)}<div class="rpm-tabs" role="group"></div><div class="rpm-list"></div>`);rows()}
function rows(){const s=S,i=item();if(!i||!q('.rpm-list'))return;const l=kids(),todo=[],done=[];for(const k of l)(isDone(s,k.id,i.id)?done:todo).push(k);
  const o=openState(i,V.centre);set(q('.rpm-state'),`<span class="${o.open?'ok':'no'}">${esc(o.text)}</span><br><small>${esc(range(i.start_at,i.end_at))}. ${H('Maximum {0}',i.max_mark)}</small>${o.open?'':`<br><small>${H('Time now: {0}. If this is wrong, connect to the network once.',when(serverNow()))}</small>`}`);
  set(q('.rpm-count'),`<b>${H('{0} of {1} done',done.length,l.length)}</b><br><progress max="${l.length||1}" value="${done.length}" aria-hidden="true"></progress>`);
  set(q('.rpm-tabs'),[['todo','To do',todo],['done','Submitted',done]].map(([k,n,a])=>`<button type="button" data-rm="tab" data-v="${k}" aria-pressed="${V.tab===k}">${H(n)} (${a.length})</button>`).join(''));
  const f=V.q.trim().toLowerCase(),all=V.tab==='todo'?todo:done,hit=f?all.filter(k=>k.find.includes(f)):all;
  set(q('.rpm-list'),hit.slice(0,V.n).map(k=>{const x=`<span><b>${esc(k.reg_no||k.bsg_id)}</b><span>${esc(k.name)}</span></span><i>${sec(k)}</i>`;return V.tab==='todo'?`<button type="button" class="rpm-row" data-rm="kid" data-v="${esc(k.id)}">${x}</button>`:`<div class="rpm-row">${x}<span class="t" role="img" aria-label="${H('Submitted')}">✓</span></div>`}).join('')+
    (hit.length>V.n?`<button type="button" class="rpm-wide" data-rm="more">${H('Show more')} (${hit.length-V.n})</button>`:hit.length?'':`<p class="m">${H(f?'No child found.':V.tab==='done'?'Nobody yet.':'All children of this item are done.')}</p>`))}
function padView(){const i=item();show(`${V.flash?`<p class="ok" role="status" style="margin:0">✓ ${esc(V.flash)}</p>`:''}${kidBox(V.kid,i.name)}${pad(Number(i.max_mark))}<button type="button" class="rpm-wide" data-rm="absent">${H('Absent')}</button><div class="rpm-two"><button type="button" data-rm="list">‹ ${H('Back')}</button><button type="button" data-rm="skip">${H('Next child')} ›</button></div>`)}
function confirmView(){show(`${kidBox(V.kid,item().name)}${big(V.mark)}<p>${H('After submitting you cannot see or change it.')}</p>${V.fault?`<p class="no" role="alert">${esc(V.fault)}</p>`:''}<button type="button" class="pri rpm-wide" data-rm="submit">${H('Submit')}</button><button type="button" class="rpm-wide" data-rm="again">${H('Go back')}</button>`)}
const go=v=>{V.view=v;draw()};
const nextKid=k=>{const l=kids(),at=l.findIndex(x=>x.id===k.id);for(let n=1;n<=l.length;n++){const x=l[(at+n)%l.length];if(x.id!==k.id&&!isDone(S,x.id,V.item))return x}return null};
function openKid(k){if(isDone(S,k.id,V.item))return toast(T('This child already has a mark for this item.'));if(!openState(item(),V.centre).open)return toast(T('This item is not open now.'));V.kid=k;V.mark=null;V.fault='';go('pad')}
async function submit(b){const s=S,i=item(),k=V.kid,m=V.mark;if(m==null)return;
  if(!openState(i,V.centre).open){V.fault=T('This item is not open now.');return confirmView()}
  V.saving=true;b.disabled=true;b.textContent=T('Saving…');let fault='',there=false;
  try{if(isDone(s,k.id,i.id))there=true;else await put(s,k,i,m)}                 // from here the mark is on disk
  catch(e){if(e.name==='ConstraintError'){there=true;try{await loadQueue(s)}catch{}}else{console.error('marks store',e);fault=T('NOT saved. This phone could not store the mark. Free some space on the phone and press Submit again.')}}
  V.saving=false;if(s!==S||!live())return;
  if(fault){V.fault=fault;return confirmView()}
  V.mark=null;V.fault='';V.q='';V.flash=there?'':T('{0}: submitted',k.reg_no||k.bsg_id);if(there)toast(T('This child already has a mark for this item.'));tell();
  const n=nextKid(k);V.kid=n;V.tab='todo';V.n=PAGE;go(n&&openState(i,V.centre).open?'pad':'list');drawStatus();sync()}
async function scan(){let x;try{x=await window.RPNativeScan()}catch{return}if(!x||V.view!=='list')return;const f=norm(x),m=/BSG\d{9}/.exec(f),k=kids().find(k=>norm(k.bsg_id)===f)||m&&kids().find(k=>norm(k.bsg_id)===m[0]);k?openKid(k):toast(T('This child is not in the list of this centre.'))}
function act(a,v,b){if(mode==='chief')return chiefAct(a,v,b);if(a==='reopen')return open(X.o);if(!S||V.saving)return;
  ({home(){V.flash='';go('home')},item(){Object.assign(V,{item:v,q:'',tab:'todo',n:PAGE,flash:''});go('list')},tab(){V.tab=v;V.n=PAGE;rows()},more(){V.n+=PAGE;rows()},
    kid(){V.flash='';const k=S.kid.get(v);if(k)openKid(k)},list(){V.flash='';V.kid=V.mark=null;go('list')},skip(){V.flash='';const k=nextKid(V.kid);k?openKid(k):go('list')},scan,
    num(){V.mark=v;go('confirm')},typed(){const m=typed(Number(item().max_mark));if(m!==null){V.mark=m;go('confirm')}},absent(){V.mark='A';go('confirm')},again(){V.mark=null;V.fault='';go('pad')},submit(){submit(b)},
    send(){S.net=true;sync(true)},prob(){V.prob=!V.prob;drawStatus()},retry(){for(const r of refused(S))if(!v||r.id===v)S.retry.add(r.id);sync(true)},
    load(){refresh();home()},signin(){if(X.api)Promise.resolve(X.api('me',{})).catch(()=>{})}}[a]||(()=>{}))()}

/* ---------- chief examiner: only with network, nothing of it is stored ---------- */
const chief0=bsg=>({bsg,view:'status',data:null,at:0,cid:null,sid:null,list:null,q:'',n:PAGE,kid:null,mark:null,miss:null,off:false,fault:''});
async function chiefDo(fn){const c=C;try{const r=await fn();if(c!==C)return;c.off=false;return r}
  catch(e){if(c!==C)return;if(/fetch|connect|network|load failed/i.test(e.message)||!navigator.onLine)c.off=true;else toast(T(e.message));chiefBar()}}
const chiefArgs=()=>({centre_id:C.cid,subject_id:C.sid});
async function chiefLoad(){const c=C;if(!c)return;if(!navigator.onLine){c.off=true;return chiefBar()}
  await chiefDo(async()=>{const d=await X.api('chief.status',{}),l=c===C&&c.view==='list'?await X.api('chief.list',chiefArgs()):null;if(c!==C)return;c.data=d;c.at=Date.parse(d.now)||Date.now();if(l&&c.view==='list')c.list=l});
  if(c===C){chiefBar();if(c.view==='status')chiefDraw();else if(c.view==='list')chiefRows()}}
const chiefItem=()=>{const c=C.data&&C.data.centres.find(x=>x.id===C.cid),i=c&&c.items.find(x=>x.id===C.sid);return{c,i}};
function chiefBar(){const e=q('.rpm-st');if(!e||!C)return;const off=C.off||!navigator.onLine;e.hidden=!off;e.className='rpm-st b';set(e,off?`<div class="l"><span>${H('This page needs the network. There is no network now.')}${C.at?` <small>${H('Numbers of {0}',when(C.at))}</small>`:''}</span><button type="button" data-rm="load">${H('Try again')}</button></div>`:'')}
function chiefDraw(){const c=C;if(!live()||!c)return;chiefBar();const{c:cen,i}=chiefItem();if(c.view!=='status'&&!i)c.view='status';
  if(c.view==='status'){const b=q('.rpm-body');b.classList.remove('rpm-arm');return set(b,`<h2>${H('Approve marks')}</h2><p class="rpm-box">${H('Marks that are not approved go to the state by themselves at 10 pm.')}</p>`+
    (!c.data?c.off?'':`<p>${H('Loading…')}</p>`:!c.data.centres.length?`<p>${H('No centre is given to you yet. Ask the state office.')}</p>`:c.data.centres.map(x=>`<h3>${esc(x.name)}</h3><p class="m" style="margin:0">${H('{0} children',x.candidates)}</p>`+x.items.map(y=>`<div class="rpm-box"><b style="font-size:19px">${esc(y.name)}</b><br><small>${esc(range(y.start_at,y.end_at))}</small><dl>${[['Entered',y.entered],['Waiting for approval',y.waiting],['No mark yet',y.missing],['With the state',y.released]].map(([k,n])=>`<div><dt>${H(k)}</dt><dd>${esc(n)}</dd></div>`).join('')}</dl><div class="rpm-two">${y.waiting?`<button type="button" class="pri" data-rm="list" data-v="${esc(x.id)}|${esc(y.id)}">${H('See marks')} (${esc(y.waiting)})</button>`:''}${y.missing>0?`<button type="button" data-rm="miss" data-v="${esc(x.id)}|${esc(y.id)}">${H('Children without a mark')} (${esc(y.missing)})</button>`:''}</div></div>`).join('')).join('')))}
  if(c.view==='list'||c.view==='miss'){show(`<div class="rpm-top"><button type="button" data-rm="status">‹ ${H('Back')}</button><h2>${esc(i.name)}</h2></div><p class="m" style="margin:0">${esc(cen.name)}${c.view==='miss'?'. '+H('Children without a mark'):''}</p><div class="rpm-go"></div>${finder(c.q)}<div class="rpm-list"></div>`);chiefRows()}
  else if(c.view==='pad')show(`${kidBox(c.kid,i.name)}<p>${H('Old mark: {0}',word(c.kid.mark))}</p>${pad(Number(c.max))}<button type="button" class="rpm-wide" data-rm="absent">${H('Absent')}</button><button type="button" class="rpm-wide" data-rm="tolist">‹ ${H('Back')}</button>`);
  else if(c.view==='confirm')show(`${kidBox(c.kid,i.name)}<p>${H('Old mark: {0}',word(c.kid.mark))}</p><p style="margin:0">${H('New mark')}</p>${big(c.mark)}<button type="button" class="pri rpm-wide" data-rm="save">${H('Save correction')}</button><button type="button" class="rpm-wide" data-rm="again">${H('Go back')}</button>`);
  else if(c.view==='approve')show(`<h2>${esc(i.name)}</h2><p class="m">${esc(cen.name)}</p>${c.fault?`<p class="no" role="alert">${esc(c.fault)}</p>`:''}<p style="font-size:21px"><b>${H('{0} marks go to the state.',c.list.rows.length)}</b></p><p style="font-size:19px"${i.missing>0?' class="no"':''}>${H('{0} children have no mark yet.',Math.max(0,i.missing))}</p><p style="font-size:19px">${H('You cannot see them after this.')}</p><button type="button" class="pri rpm-wide" data-rm="approve">${H('Approve')}</button><button type="button" class="rpm-wide" data-rm="tolist">${H('Go back')}</button>`)}
function chiefRows(){const c=C;if(!c||!q('.rpm-list'))return;const miss=c.view==='miss',got=miss?c.miss:c.list;if(!got)return set(q('.rpm-list'),`<p>${H('Loading…')}</p>`);
  const all=got.rows,f=c.q.trim().toLowerCase(),hit=f?all.filter(k=>(k.reg_no+' '+k.bsg_id+' '+k.name).toLowerCase().includes(f)):all;
  set(q('.rpm-go'),miss||!all.length?'':`<button type="button" class="pri rpm-wide" style="margin-top:12px" data-rm="ask">${H('Approve {0} marks',all.length)}</button>`);
  set(q('.rpm-list'),hit.slice(0,c.n).map(k=>`<div class="rpm-row"><span><b>${esc(k.reg_no||k.bsg_id)}</b><span>${esc(k.name)}</span>${miss?`<small>${sec(k)}, ${esc(k.bsg_id)}</small>`:`<small>${esc(k.examiner)}, ${esc(when(k.entered_at))}</small>${k.late?`<span class="no">${H('Came late')}</span>`:''}${k.conflict?`<span class="no">${H('A second mark was also entered: {0}',word(k.conflict))}</span>`:''}`}</span>${miss?'':`<b>${esc(word(k.mark))}</b><button type="button" data-rm="correct" data-v="${esc(k.id)}">${H('Correct')}</button>`}</div>`).join('')+
    (hit.length>c.n?`<button type="button" class="rpm-wide" data-rm="more">${H('Show more')} (${hit.length-c.n})</button>`:hit.length?'':`<p class="m">${H(f?'No child found.':miss?'Nobody yet.':'No marks are waiting for approval')}</p>`))}
async function chiefAct(a,v,b){const c=C;if(!c)return;const pick=()=>{[c.cid,c.sid]=v.split('|').map(Number);c.q='';c.n=PAGE},to=x=>{c.view=x;chiefDraw()};
  if(a==='load')return chiefLoad();if(a==='more'){c.n+=PAGE;return chiefRows()}
  if(a==='status'){c.list=c.miss=c.kid=c.mark=null;to('status');return chiefLoad()}
  if(a==='list'){pick();c.list=null;to('list');return chiefLoad()}
  if(a==='miss'){pick();c.miss=null;to('miss');const r=await chiefDo(()=>X.api('pending.list',chiefArgs()));if(r&&c.view==='miss'){c.miss=r;chiefRows()}return}
  if(a==='tolist'){c.kid=c.mark=null;c.fault='';to('list');return chiefLoad()}
  if(a==='correct'){const k=c.list&&c.list.rows.find(k=>String(k.id)===v);if(k){c.kid=k;c.max=c.list.max_mark;c.mark=null;to('pad')}return}
  if(a==='again'){c.mark=null;return to('pad')}
  if(a==='num'||a==='absent'){c.mark=a==='num'?v:'A';return to('confirm')}
  if(a==='typed'){const m=typed(Number(c.max));if(m!==null){c.mark=m;to('confirm')}return}
  if(a==='save'){b.disabled=true;const r=await chiefDo(()=>X.api('chief.fix',{id:c.kid.id,subject_id:c.sid,mark:c.mark}).then(()=>true));if(c!==C)return;if(!r){b.disabled=false;return}toast(T('Corrected'));c.kid=c.mark=c.list=null;to('list');return chiefLoad()}
  if(a==='ask'||a==='approve'){b.disabled=true;const print=()=>JSON.stringify(c.list.rows.map(k=>[k.id,k.mark])),seen=print();
    const r=await chiefDo(async()=>[await X.api('chief.list',chiefArgs()),await X.api('chief.status',{})]);if(c!==C)return;if(!r){b.disabled=false;return}
    [c.list,c.data]=r;c.at=Date.parse(c.data.now);
    if(!c.list.rows.length){toast(T('No marks are waiting for approval'));return to('list')}
    // Nobody approves marks that came in after the numbers were shown.
    if(a==='ask'||print()!==seen){c.fault=a==='approve'?T('New marks came in. Check the numbers again.'):'';return to('approve')}
    const n=await chiefDo(()=>X.api('chief.approve',chiefArgs()));if(c!==C)return;if(!n){b.disabled=false;return}
    toast(T('{0} marks approved',n.count));c.list=null;c.fault='';to('status');return chiefLoad()}}

/* ---------- network and page events ---------- */
addEventListener('online',()=>{if(S){S.net=true;S.fails=0;sync(true);if(live())refresh()}if(mode==='chief'&&live())chiefLoad()});
addEventListener('offline',()=>{drawStatus();if(mode==='chief'&&live()){C.off=true;chiefBar()}});
const back=()=>{if(!document.hidden&&S){sync(true);if(live()&&mono()-(S.listTry||0)>=EVERY)refresh()}};
addEventListener('pageshow',back);document.addEventListener('visibilitychange',back);
// Lets an examiner open the web page without network. The Android app has the files itself.
if(location.protocol==='https:'&&!window.RPStore&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
return{ML,open,close,pending,afterLogin,offlineLogin,signOut};
})();
