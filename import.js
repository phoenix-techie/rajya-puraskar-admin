/* Reads the official registration list (.xlsx or .csv) in the browser, checks it, and uploads it in batches.
 * Only the chosen columns leave the computer. English text is the key for t(); ML has the Malayalam for the new keys. */
'use strict';
(()=>{
const ML={
// choosing the file
'Registration list (Excel .xlsx or CSV)':'രജിസ്ട്രേഷൻ ലിസ്റ്റ് (Excel .xlsx അല്ലെങ്കിൽ CSV)','Only the columns chosen here are uploaded.':'ഇവിടെ തിരഞ്ഞെടുത്ത കോളങ്ങൾ മാത്രമേ അപ്‌ലോഡ് ചെയ്യൂ.','Reading the file…':'ഫയൽ വായിക്കുന്നു…',
'Save the file as Excel Workbook (.xlsx) and choose it again.':'ഫയൽ Excel Workbook (.xlsx) ആയി സേവ് ചെയ്ത് വീണ്ടും തിരഞ്ഞെടുക്കുക.','This file has a password. Remove the password in Excel and choose it again.':'ഈ ഫയലിന് പാസ്‌വേഡ് ഉണ്ട്. Excel-ൽ പാസ്‌വേഡ് മാറ്റി വീണ്ടും തിരഞ്ഞെടുക്കുക.','This file could not be read. Save it again in Excel and choose it again.':'ഈ ഫയൽ വായിക്കാനായില്ല. Excel-ൽ വീണ്ടും സേവ് ചെയ്ത് തിരഞ്ഞെടുക്കുക.','This browser is too old to read Excel files. Use the latest Chrome.':'ഈ ബ്രൗസർ പഴയതായതിനാൽ Excel ഫയൽ വായിക്കാനാവില്ല. പുതിയ Chrome ഉപയോഗിക്കുക.','This sheet is empty.':'ഈ ഷീറ്റിൽ ഒന്നുമില്ല.',
'Sheet':'ഷീറ്റ്','{0} (hidden)':'{0} (മറച്ചത്)','Row with the headings':'തലക്കെട്ടുള്ള വരി','Row {0}':'വരി {0}','No headings':'തലക്കെട്ടില്ല','Choose another file':'വേറെ ഫയൽ തിരഞ്ഞെടുക്കുക','Choose another sheet':'വേറെ ഷീറ്റ് തിരഞ്ഞെടുക്കുക',
// columns
'Which column is which?':'ഏത് കോളത്തിൽ എന്താണ്?','Not in this file':'ഈ ഫയലിൽ ഇല്ല','BSG ID':'BSG ID','Unit or school name':'യൂണിറ്റിന്റെ അല്ലെങ്കിൽ സ്കൂളിന്റെ പേര്','Educational district':'വിദ്യാഭ്യാസ ജില്ല','Chest number':'ചെസ്റ്റ് നമ്പർ',
'Scouts or Guides (whole file)':'സ്കൗട്ടോ ഗൈഡോ (ഫയൽ മുഴുവൻ)','All are Scouts':'എല്ലാവരും സ്കൗട്ട്','All are Guides':'എല്ലാവരും ഗൈഡ്','District (whole file)':'ജില്ല (ഫയൽ മുഴുവൻ)','Choose':'തിരഞ്ഞെടുക്കുക',
// districts
'District names not recognised':'തിരിച്ചറിയാത്ത ജില്ലാ പേരുകൾ','Choose the district for each name. Rows without a district are not uploaded.':'ഓരോ പേരിനും ശരിയായ ജില്ല തിരഞ്ഞെടുക്കുക. ജില്ല ഇല്ലാത്ത വരികൾ അപ്‌ലോഡ് ചെയ്യില്ല.','(blank)':'(എഴുതിയിട്ടില്ല)','{0} ({1} rows)':'{0} ({1} വരി)','These do not look like district names. Choose another column for the district.':'ഇവ ജില്ലകളുടെ പേരായി തോന്നുന്നില്ല. ജില്ലയ്ക്ക് വേറെ കോളം തിരഞ്ഞെടുക്കുക.',
// summary
'Check before uploading':'അപ്‌ലോഡ് ചെയ്യുന്നതിന് മുമ്പ് നോക്കുക','Choose the columns for BSG ID and name.':'BSG ID, പേര് എന്നിവയുടെ കോളം തിരഞ്ഞെടുക്കുക.','Choose Scouts or Guides for the whole file.':'ഫയലിലുള്ളത് സ്കൗട്ടോ ഗൈഡോ എന്ന് തിരഞ്ഞെടുക്കുക.','Choose the district for the whole file.':'ഫയലിലുള്ളവരുടെ ജില്ല തിരഞ്ഞെടുക്കുക.',
'Ready to upload':'അപ്‌ലോഡ് ചെയ്യാൻ തയ്യാർ','Scouts':'സ്കൗട്ടുകൾ','Guides':'ഗൈഡുകൾ','Districts':'ജില്ലകൾ','No unit name':'യൂണിറ്റിന്റെ പേരില്ല','Every teacher of the district can edit these children.':'ഇവരുടെ വിവരം ജില്ലയിലെ എല്ലാ അധ്യാപകർക്കും തിരുത്താം.','Dates of birth not read':'വായിക്കാനാകാത്ത ജനന തീയതികൾ','These are uploaded without a date of birth.':'ഇവ ജനന തീയതി ഇല്ലാതെ അപ്‌ലോഡ് ചെയ്യും.','Unusual BSG IDs':'പതിവില്ലാത്ത BSG ID','Not BSG and 9 digits. Check these in the file.':'BSG യും 9 അക്കവും അല്ല. ഫയലിൽ ഒന്ന് നോക്കുക.','Rows with problems':'പ്രശ്നമുള്ള വരികൾ','These are not uploaded.':'ഇവ അപ്‌ലോഡ് ചെയ്യില്ല.','Rows without details':'വിവരങ്ങളില്ലാത്ത വരികൾ','Skipped.':'ഒഴിവാക്കി.',
'Line':'വരി','Reason':'കാരണം','First {0} of {1}':'{1} എണ്ണത്തിൽ ആദ്യത്തെ {0}','Download all problem rows (CSV)':'പ്രശ്നമുള്ള എല്ലാ വരികളും ഡൗൺലോഡ് ചെയ്യുക (CSV)','First children in the list':'ലിസ്റ്റിലെ ആദ്യ കുട്ടികൾ',
// upload
'Upload {0} children':'{0} കുട്ടികളെ അപ്‌ലോഡ് ചെയ്യുക','Children already stored are skipped, so the same file can be uploaded again safely.':'നേരത്തെ ചേർത്ത കുട്ടികളെ ഒഴിവാക്കും. അതിനാൽ ഇതേ ഫയൽ വീണ്ടും അപ്‌ലോഡ് ചെയ്താലും കുഴപ്പമില്ല.','Uploading':'അപ്‌ലോഡ് ചെയ്യുന്നു','{0} of {1}':'{1}-ൽ {0}','Keep this page open until it finishes.':'തീരുന്നതുവരെ ഈ പേജ് അടയ്ക്കരുത്.','Connection problem. Trying again…':'കണക്ഷൻ പ്രശ്നം. വീണ്ടും ശ്രമിക്കുന്നു…',
'Upload stopped':'അപ്‌ലോഡ് നിന്നു','Continue':'തുടരുക','Upload finished':'അപ്‌ലോഡ് കഴിഞ്ഞു','Added':'ചേർത്തു','Already there':'നേരത്തെ ഉള്ളവ',
// reasons
'BSG ID is needed':'BSG ID വേണം','BSG ID is too long':'BSG ID വളരെ നീണ്ടതാണ്','BSG ID may have only letters, numbers, - and _':'BSG ID-യിൽ ഇംഗ്ലീഷ് അക്ഷരം, അക്കം, - , _ എന്നിവ മാത്രമേ പാടുള്ളൂ','This looks like an Aadhaar number, not a BSG ID':'ഇത് BSG ID അല്ല, ആധാർ നമ്പർ പോലെ തോന്നുന്നു','Same BSG ID twice in the file':'ഒരേ BSG ID ഫയലിൽ രണ്ട് തവണ ഉണ്ട്','Name is needed':'പേര് വേണം','Name is too long':'പേര് വളരെ നീണ്ടതാണ്','Scout or Guide is not clear':'സ്കൗട്ടോ ഗൈഡോ എന്ന് വ്യക്തമല്ല','District not recognised':'ജില്ല തിരിച്ചറിഞ്ഞില്ല','District is missing':'ജില്ല എഴുതിയിട്ടില്ല','Unit name is too long':'യൂണിറ്റിന്റെ പേര് വളരെ നീണ്ടതാണ്','Centre name is too long':'കേന്ദ്രത്തിന്റെ പേര് വളരെ നീണ്ടതാണ്','Chest number is too long':'ചെസ്റ്റ് നമ്പർ വളരെ നീണ്ടതാണ്',
};
const AS_XLSX='Save the file as Excel Workbook (.xlsx) and choose it again.',UNREAD='This file could not be read. Save it again in Excel and choose it again.';
const SIZE=400,NONE=Object.freeze([]);
const say=m=>Object.assign(new Error(m),{user:true}),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),words=s=>new Set(s.split(' '));

/* ---------- reading files ---------- */
const NAMED={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"};
const point=n=>n>0&&n<=0x10ffff?String.fromCodePoint(n):'';
function plain(s){
  if(s.includes('&'))s=s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi,(x,h,d,n)=>h?point(parseInt(h,16)):d?point(+d):own(NAMED,n)?NAMED[n]:x);
  return s.includes('_x')?s.replace(/_x([0-9A-Fa-f]{4})_/g,(x,h)=>String.fromCharCode(parseInt(h,16))):s}
// Excel keeps numbers to 15 digits and may write them as 1.2E+14 in the file.
function num(v){v=v.trim();if(!v||/^-?\d+$/.test(v))return v;const n=Number(v);if(!isFinite(n))return v;
  const r=Number(n.toPrecision(15)),s=String(r);if(!s.includes('e'))return s;
  return Math.abs(r)>=1?BigInt(r).toString():r.toFixed(20).replace(/\.?0+$/,'')}
// All text runs of a shared or inline string, without the phonetic guide (rPh).
function runs(x){if(x.includes('rPh'))x=x.replace(/<(?:\w+:)?rPh\b[\s\S]*?<\/(?:\w+:)?rPh>/g,'');
  let out='';for(const m of x.matchAll(/<(?:\w+:)?t(?:\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?t>)/g))if(m[1])out+=m[1];return plain(out)}
// Lets the page breathe during long work.
function breather(){let last=Date.now();return async()=>{if(Date.now()-last>40){await sleep(0);last=Date.now()}}}
async function sharedText(xml){const out=[],rest=breather();let n=0;
  for(const m of xml.matchAll(/<(?:\w+:)?si(?:\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?si>)/g)){out.push(m[1]?runs(m[1]):'');if(++n%2000===0)await rest()}
  return out}
const colOf=s=>{let n=0;for(let i=0;i<s.length;i++)n=n*26+s.charCodeAt(i)-64;return n-1};
const trimEnd=rows=>{while(rows.length&&!rows[rows.length-1].some(c=>c.trim()))rows.pop();return rows};
// A scan instead of a DOM: a list of 45,000 rows is about a million cells.
async function sheetRows(xml,shared){
  const out=[],rest=breather(),rowRe=/<(?:(\w+):)?row(\s[^>]*?)?(\/?)>/g;let m,seen=0;
  while((m=rowRe.exec(xml))){
    const at=/\br=["'](\d+)/.exec(m[2]||''),i=at?at[1]-1:out.length;if(i>=1048576)continue;
    while(out.length<=i)out.push(NONE);
    if(m[3])continue;
    let end=xml.indexOf('</'+(m[1]?m[1]+':':'')+'row>',rowRe.lastIndex);if(end<0)end=xml.length;
    const row=[],body=xml.slice(rowRe.lastIndex,end);rowRe.lastIndex=end;let c=0;
    for(const x of body.matchAll(/<(?:\w+:)?c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)){
      const a=x[1]||'',ref=/\br=["']([A-Z]{1,3})\d/.exec(a);if(ref)c=colOf(ref[1]);
      const type=(/\bt=["'](\w+)/.exec(a)||[])[1]||'n';let s='';
      if(x[2]){if(type==='inlineStr')s=runs(x[2]);
        else{const v=/<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\//.exec(x[2]);
          if(v)s=type==='s'?shared[+v[1]]||'':type==='n'?num(v[1]):type==='b'?(v[1].trim()==='1'?'TRUE':'FALSE'):type==='e'?'':plain(v[1])}}
      if(s){while(row.length<c)row.push('');row[c]=s}
      c++}
    if(row.length)out[i]=row;
    if(++seen%500===0)await rest()}
  return trimEnd(out)}
// Zip: the central directory at the end lists every file inside.
function unzip(buf){
  const v=new DataView(buf),u=new Uint8Array(buf),files=new Map();let e=u.length-22;const stop=Math.max(0,e-65535);
  while(e>=stop&&v.getUint32(e,true)!==0x06054b50)e--;
  if(e<stop)throw say(UNREAD);
  for(let n=v.getUint16(e+10,true),p=v.getUint32(e+16,true);n--;){
    if(v.getUint32(p,true)!==0x02014b50)throw say(UNREAD);
    const len=v.getUint16(p+28,true),name=new TextDecoder().decode(u.subarray(p+46,p+46+len)).replace(/\\/g,'/').replace(/^\//,'');
    files.set(name.toLowerCase(),{method:v.getUint16(p+10,true),size:v.getUint32(p+20,true),at:v.getUint32(p+42,true)});
    p+=46+len+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
  return async name=>{const f=files.get(name.toLowerCase());if(!f)return null;
    const start=f.at+30+v.getUint16(f.at+26,true)+v.getUint16(f.at+28,true),part=u.subarray(start,start+f.size);
    if(f.method===0)return new TextDecoder().decode(part);
    if(f.method!==8)throw say(UNREAD);
    let ds;try{ds=new DecompressionStream('deflate-raw')}catch{throw say('This browser is too old to read Excel files. Use the latest Chrome.')}
    return new Response(new Blob([part]).stream().pipeThrough(ds)).text()}}
const nodes=(xml,tag)=>{const d=new DOMParser().parseFromString(xml,'application/xml');if(d.getElementsByTagName('parsererror').length)throw say(UNREAD);return[...d.getElementsByTagNameNS('*',tag)]};
const rels=(xml,dir)=>nodes(xml||'<x/>','Relationship').map(r=>{const to=r.getAttribute('Target')||'';
  const path=[];for(const s of(to[0]==='/'?to.slice(1):dir+to).split('/'))s==='..'?path.pop():s&&s!=='.'&&path.push(s);
  return{id:r.getAttribute('Id'),type:(r.getAttribute('Type')||'').split('/').pop(),path:path.join('/')}});
async function readXlsx(buf){
  const get=unzip(buf),main=(rels(await get('_rels/.rels'),'').find(r=>r.type==='officeDocument')||{}).path||'xl/workbook.xml';
  const book=/\.bin$/.test(main)?null:await get(main);if(!book||!/<(?:\w+:)?workbook\b/.test(book))throw say(AS_XLSX);
  const cut=main.lastIndexOf('/')+1,dir=main.slice(0,cut),links=rels(await get(dir+'_rels/'+main.slice(cut)+'.rels'),dir);
  const strings=links.find(r=>r.type==='sharedStrings'),shared=strings?await sharedText(await get(strings.path)||''):[];
  const old=/<(?:\w+:)?workbookPr\b[^>]*\bdate1904=["'](1|true)/.test(book),out=[];
  for(const s of nodes(book,'sheet')){
    const id=[...s.attributes].find(a=>a.localName==='id'&&a.name!=='id'),link=links.find(r=>id&&r.id===id.value);if(!link||link.type!=='worksheet')continue;
    const sheet={name:s.getAttribute('name')||'',rows:await sheetRows(await get(link.path)||'',shared)};
    if(/hidden/i.test(s.getAttribute('state')||''))sheet.hidden=true;if(old)sheet.date1904=true;out.push(sheet)}
  if(!out.length)throw say(UNREAD);
  return out}
function decode(buf){const u=new Uint8Array(buf);
  if(u[0]===0xff&&u[1]===0xfe)return new TextDecoder('utf-16le').decode(u);
  try{return new TextDecoder('utf-8',{fatal:true}).decode(u)}catch{return new TextDecoder('windows-1252').decode(u)}}
function parseCsv(text){
  text=text.replace(/^\ufeff/,'');const n=text.length,head=text.slice(0,8000).replace(/"[^"]*"/g,'');
  const sep=[',',';','\t'].map(d=>[d,head.split(d).length]).sort((a,b)=>b[1]-a[1])[0][0].charCodeAt(0);
  const next=k=>{for(;k<n;k++){const c=text.charCodeAt(k);if(c===sep||c===10||c===13)break}return k};
  const rows=[];let row=[],i=0;
  for(;;){
    let s=null,k=i;
    if(text[i]==='"'){let j=i+1,q,a='';while((q=text.indexOf('"',j))>=0&&text[q+1]==='"'){a+=text.slice(j,q+1);j=q+2}
      if(q>=0){k=next(q+1);s=a+text.slice(j,q)+text.slice(q+1,k)}}   // a quote that never closes is an ordinary letter
    if(s===null){k=next(i);s=text.slice(i,k)}
    row.push(s);
    if(k>=n){rows.push(row);break}
    if(text.charCodeAt(k)===sep){i=k+1;continue}
    rows.push(row);row=[];i=k+(text[k]==='\r'&&text[k+1]==='\n'?2:1)}
  return trimEnd(rows)}
async function readFile(file){
  const buf=await file.arrayBuffer(),u=new Uint8Array(buf),name=String(file.name||'');
  if(u[0]===0x50&&u[1]===0x4b){try{return await readXlsx(buf)}catch(x){throw x.user?x:say(UNREAD)}}
  if(u[0]===0xd0&&u[1]===0xcf)throw say(/\.xls[xm]$/i.test(name)?'This file has a password. Remove the password in Excel and choose it again.':AS_XLSX);
  if(!/\.(csv|tsv)$/i.test(name))throw say(AS_XLSX);
  return[{name:name.replace(/\.\w+$/,''),rows:parseCsv(decode(buf))}]}

/* ---------- understanding what is in the cells ---------- */
// The same Malayalam word can be typed with different code points.
const CHILLU={'ന':'ൻ','ര':'ർ','ല':'ൽ','ള':'ൾ','ണ':'ൺ'};
const mal=s=>String(s??'').normalize('NFC').replace(/([നരലളണ])്\u200d/g,(x,c)=>CHILLU[c]).replace(/[\u200b-\u200f\u2060\ufeff]/g,'').replace(/ൻ്?റ/g,'ന്റ').replace(/ൌ/g,'ൗ');
const tidy=s=>String(s??'').replace(/[\s\u0000-\u001f\u200b\u2060\ufeff]+/g,' ').trim();
const optional=s=>{s=tidy(s);return!/[\p{L}\p{N}]/u.test(s)||/^(n\.? ?\/? ?a\.?|nil|none|null|0+)$/i.test(s)?'':s};

const HEADS=(()=>{
  const who='(?:candidates?|students?|child(?:ren)?|pupils?|participants?|members?|boys?|girls?|(?:scouts?)?(?:and|or)?(?:guides?)?)',unit='(?:units?|schools?|institutions?|colleges?|groups?|troops?|company)',no='(?:id|no|number|num|idno|idnumber)',ka='(?:കുട്ടിയുടെ|കുട്ടികളുടെ|പരീക്ഷാർത്ഥിയുടെ|പരീക്ഷാർഥിയുടെ|വിദ്യാർത്ഥിയുടെ|വിദ്യാർഥിയുടെ)?',ofName='(?:(?:ിന്റെ|യുടെ)?പേര്)?';
  const r=s=>new RegExp('^(?:'+s+')$');
  return{
  bsg_id:[r(`(?:ks)?bsg(?:uid|u?idno|u?idnumber|code|uniqueid|(?:member(?:ship)?|reg(?:istration|ister)?)?${no})?`),r(`(?:scouts?(?:and|or)?guides?|scouts?|guides?|member(?:ship)?)(?:uid|${no})`),r('id|idno|idnumber')],
  name:[r(`(?:full)?name${who}|${who}(?:full)?name`),r(ka+'(?:മുഴുവൻ)?പേര്')],
  section:[r('scouts?(?:and|or)?guides?(?:section|wing|type|category)?|സ്കൗട്ട്(?:അല്ലെങ്കിൽ)?ഗൈഡ്'),r('section|wing|sg|sorg|വിഭാഗം')],
  gender:[r('gender|sex|mf|morf|male(?:or)?female|boys?(?:or)?girls?|ലിംഗം|ആൺപെൺ')],
  date_of_birth:[r(`${who}(?:dob|datebirth|birthdate|birthday)(?:ddmmyy(?:yy)?)?`),r('ജനനത[ിീ]യ്?യ?തി')],
  unit:[r(`(?:name)?(?:units?|units?(?:or|and)?${unit}|${unit}(?:or|and)?units?)(?:name)?|യൂണിറ്റ്?${ofName}`),r(`(?:name)?${unit}(?:name)?(?:(?:and)?(?:address|place))?|name(?:and)?(?:address|place)school|സ്കൂൾ?${ofName}|സ്കൂളിന്റെപേര്`)],
  district:[r('(?:name)?(?:edn|edu|edl|educational|education)dist(?:rict|t)?(?:name)?|deo|വിദ്യാഭ്യാസജില്ല(?:യുടെപേര്)?'),r('(?:name)?(?:bsg|scouts?(?:and)?guides?)?dist(?:rict|t)?(?:association|assn)?(?:name)?|ജില്ല(?:യുടെപേര്)?')],
  centre:[r('(?:name)?(?:exam(?:ination)?|tests?|testing)?(?:centre|center|venue)(?:name)?|(?:പരീക്ഷാ?)?(?:കേന്ദ്രം|സെന്റർ)|പരീക്ഷാകേന്ദ്രത്തിന്റെപേര്')],
  reg_no:[r('chest(?:no|number|num)?|ചെസ്റ്റ്(?:നമ്പർ|നം)'),r('(?:exam|candidates?)?(?:reg|regn|regd|register|registered|registration|hallticket)(?:no|number|num)|hallticket|രജിസ്റ്റർ(?:നമ്പർ|നം)')]}})();
// Words in brackets that change what a heading means, such as "Name (Father)".
const OTHER=/father|mother|parent|guardian|aadh?aa?r|adhaa?r|uidai|phone|mobile|mail|revenue|sub|teacher|master|captain|leader/,PLACE=/school|unit|district|cent(re|er)/;
function heading(h){h=mal(h).replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/\bas (per|in|on)\b[^)]*/g,' ');
  const bare=h.replace(/[([{][^)\]}]*[)\]}]?/g,' '),note=(h.match(/[([{][^)\]}]*/g)||[]).join(' '),use=/\p{L}/u.test(bare)?bare:h;
  if(use!==h&&(OTHER.test(note)||bare.trim()==='name'&&PLACE.test(note)))return'';
  return use.replace(/['’]s\b/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').split(' ').filter(w=>w&&!['the','of','a','in'].includes(w)).join('')}
function guess(row){const map={},taken=new Set(),h=(row||[]).map(heading);
  for(const f in HEADS){map[f]=-1;
    for(const re of HEADS[f]){const i=h.findIndex((x,k)=>x&&!taken.has(k)&&re.test(x));if(i>=0){map[f]=i;taken.add(i);break}}}
  return map}
const findHeader=rows=>{for(let i=0;i<Math.min(10,rows.length);i++)if(Object.values(guess(rows[i])).filter(c=>c>=0).length>1)return i;return-1};

const BOY=words('m male boy boys b ആൺ ആൺകുട്ടി ആൺകുട്ടികൾ'),GIRL=words('f female girl girls g പെൺ പെൺകുട്ടി പെൺകുട്ടികൾ');
const SCOUT=new Set([...BOY,...words('s scout scouts സ്കൗട്ട് സ്കൗട്ട്സ് സ്കൗട്ടുകൾ')]),GUIDE=new Set([...GIRL,...words('guide guides ഗൈഡ് ഗൈഡ്സ് ഗൈഡുകൾ')]),FILL=words('section wing unit troop company വിഭാഗം');
// Every word must agree; "Scout Master" or "Scout/Guide" is not an answer.
function either(v,A,B,a,b){let got='';for(const w of mal(v).toLowerCase().replace(/['’]s\b/g,'').split(/[^\p{L}\p{M}]+/u)){if(!w||FILL.has(w))continue;const x=A.has(w)?a:B.has(w)?b:null;if(!x||got&&got!==x)return'';got=x}return got}
const sectionOf=v=>either(v,SCOUT,GUIDE,'scout','guide'),genderOf=v=>either(v,BOY,GIRL,'M','F');

const bsgId=v=>{const s=String(v??'').replace(/[\s\u200b-\u200f\u2060\ufeff]/g,'').toUpperCase();return/^\d{9}$/.test(s)?'BSG'+s:s};
const MONTHS=['january','february','march','april','may','june','july','august','september','october','november','december'];
// yyyy-mm-dd, or '' when it cannot be read. Day comes before month, as in India.
function birth(v,date1904){
  const s=tidy(v).replace(/[T ,]+\d{1,2}:\d{2}.*$/i,'');let y,m,d,x;
  if(/^\d{5}(\.\d+)?$/.test(s)){const u=new Date((Math.floor(s)+(date1904?1462:0)-25569)*864e5);y=u.getUTCFullYear();m=u.getUTCMonth()+1;d=u.getUTCDate()}
  else if((x=/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/.exec(s)))[,y,m,d]=x.map(Number);
  else if((x=/^(\d{1,2}) ?[-\/. ] ?(\d{1,2}) ?[-\/. ] ?(\d{4}|\d{2})$/.exec(s)))[,d,m,y]=x.map(Number);
  else if((x=/^(\d{1,2})(?:st|nd|rd|th)?[-\/., ]*([a-z]{3,9})[-\/., ]*(\d{4}|\d{2})$/i.exec(s))){d=+x[1];y=+x[3];const w=x[2].toLowerCase();m=MONTHS.findIndex(n=>n.startsWith(w==='sept'?'sep':w))+1}
  else return'';
  if(y<100)y+=y<=22?2000:1900;
  const u=new Date(Date.UTC(y,m-1,d));
  return y>=1995&&y<=2022&&u.getUTCMonth()===m-1&&u.getUTCDate()===d?u.toISOString().slice(0,10):''}

/* Districts are compared by a spelling key: small words dropped, double letters single, th=t, zh=l, oo=u, w=v and so on.
 * Only equal keys match; anything else is asked. */
function districtKey(v){
  let s=mal(v).toLowerCase().replace(/\bd\.? ?e\.? ?o\b\.?/g,' ').replace(/[^\p{L}\p{M}]+/gu,' ').replace(/\b(district|dist|distt|edn|edu|edl|educational|education|the|of)\b/g,' ').replace(/വിദ്യാഭ്യാസ|ജില്ലാ?|ഡി ?ഇ ?ഒ/g,' ').replace(/ /g,'');
  s=s.replace(/zh/g,'l').replace(/([tdkgbpsj])h/g,'$1').replace(/ck/g,'k').replace(/ee/g,'i').replace(/oo/g,'u').replace(/w/g,'v').replace(/y/g,'i').replace(/([a-z])\1+/g,'$1').replace(/([a-z])[eu]$/,'$1').replace(/(\p{L})്\1/gu,'$1');
  return s||tidy(v).toLowerCase()}
const ALSO={
Thiruvananthapuram:'Trivandrum,Thiruvanathapuram,Thiruvanandapuram,Thiruvananthapram,തിരുവനന്തപുരം',Neyyattinkara:'Neyattinkara,Neyyatinkara,Neyyattinkkara,നെയ്യാറ്റിൻകര,നെയ്യാറ്റിങ്കര',Attingal:'Atingal,ആറ്റിങ്ങൽ,ആറ്റിങ്ങല്',Kollam:'Quilon,കൊല്ലം',Kottarakkara:'Kottarakara,Kottarkkara,Kottarkara,കൊട്ടാരക്കര',Punalur:'Punaloor,പുനലൂർ',Pathanamthitta:'Pathanamthita,Pathnamthitta,Pattanamthitta,പത്തനംതിട്ട',Thiruvalla:'Tiruvalla,തിരുവല്ല',
Alappuzha:'Alleppey,Alleppy,Aleppey,Alappuza,ആലപ്പുഴ',Cherthala:'Shertallai,Shertallay,Sherthalai,Cherthalai,ചേർത്തല',Mavelikkara:'Mavelikara,Mavelikera,മാവേലിക്കര',Kuttanad:'Kuttanadu,കുട്ടനാട്',Kottayam:'കോട്ടയം',Pala:'Palai,പാലാ,പാല',Kanjirappally:'Kanjirapally,Kanjirappilly,Kanjirapilly,Kanjirappalli,കാഞ്ഞിരപ്പള്ളി',Kaduthuruthy:'Kaduthurithy,Kaduthuruthi,കടുത്തുരുത്തി',Thodupuzha:'Thodupuza,Thotupuzha,തൊടുപുഴ',Kattappana:'കട്ടപ്പന',
Ernakulam:'Eranakulam,Ernakulum,എറണാകുളം',Aluva:'Alwaye,ആലുവ',Muvattupuzha:'Moovattupuzha,Muvattupuza,Muvatupuzha,മൂവാറ്റുപുഴ,മുവാറ്റുപുഴ',Kothamangalam:'Kothamagalam,കോതമംഗലം',Thrissur:'Trichur,Thrissoor,Thirussur,തൃശ്ശൂർ,തൃശൂർ',Chavakkad:'Chowghat,Chavakkadu,ചാവക്കാട്',Irinjalakuda:'Irinjalakkuda,Iringalakuda,Irijalakuda,ഇരിങ്ങാലക്കുട,ഇരിഞ്ഞാലക്കുട',Palakkad:'Palghat,പാലക്കാട്',Ottappalam:'Ottapalam,Otappalam,ഒറ്റപ്പാലം',Mannarkkad:'Mannarghat,Mannarkad,Mannarkkadu,മണ്ണാർക്കാട്,മണ്ണാർകാട്',
Malappuram:'മലപ്പുറം',Tirur:'Thirur,Tiroor,തിരൂർ',Tirurangadi:'Thirurangadi,Tirurangady,Thirurangady,തിരൂരങ്ങാടി',Wandoor:'Vandoor,Wandur,Vandur,വണ്ടൂർ',Kozhikode:'Calicut,Kozikode,Kozhikod,കോഴിക്കോട്',Vadakara:'Vatakara,Badagara,Vadagara,വടകര',Thamarassery:'Thamarasseri,Thamarasery,Tamarassery,താമരശ്ശേരി',Wayanad:'Wynad,Wayand,വയനാട്',
Kannur:'Cannanore,Kannoor,കണ്ണൂർ',Thaliparamba:'Taliparamba,Thaliparambu,Taliparambu,Thaliparamb,തളിപ്പറമ്പ്,തളിപ്പറമ്പ',Thalassery:'Tellicherry,Thalasseri,Thalacherry,Tellichery,തലശ്ശേരി',Kasaragod:'Kasargod,Kasargode,Kasaragode,Kasarkod,Kasarkode,Kasergod,കാസർഗോഡ്,കാസർകോട്,കാസറഗോഡ്,കാസറകോട്',Kanhangad:'Kanjangad,Kanhagad,Kannangad,Kanjagad,Kanhangadu,Hosdurg,Hosdurga,കാഞ്ഞങ്ങാട്'};
function districtFinder(districts){const ids=new Map(),cache=new Map();
  for(const d of districts)ids.set(districtKey(d.name),Number(d.id));
  for(const n in ALSO){const id=ids.get(districtKey(n));if(id!==undefined)for(const a of ALSO[n].split(',')){const k=districtKey(a);if(!ids.has(k))ids.set(k,id)}}
  return raw=>{let r=cache.get(raw);if(!r){const key=districtKey(raw);cache.set(raw,r={key,id:ids.get(key)})}return r}}

/* rows: the whole sheet. opts: {districts, header: index of the heading row (0; -1 when none), section and district_id for the whole file
 * when there is no such column, picks: {districtKey: id} chosen by the person, date1904}. lines[i] is the sheet line of good[i]. */
function plan(rows,map,opts={}){
  const find=districtFinder(opts.districts||[]),picks=opts.picks||{},head=opts.header??0,has=f=>map[f]!==undefined&&map[f]!==null&&map[f]!==''&&map[f]>=0;
  const used=Object.keys(HEADS).filter(has),good=[],bad=[],lines=[],ids=new Set(),unknown=new Map(),places=new Set(),warn={date:0,unit:0,id:0},count={scout:0,guide:0,districts:0};let empty=0;
  const title=rows[head]||NONE;
  for(let n=head+1;n<rows.length;n++){
    const r=rows[n];if(!r.length)continue;
    const cell=f=>has(f)?r[map[f]]??'':'';
    if(!used.some(f=>tidy(cell(f)))){if(r.some(c=>c&&c.trim()))empty++;continue}
    if(used.every(f=>cell(f)===(title[map[f]]??'')))continue;   // the headings again, as on printed pages
    const name=tidy(cell('name')),id=bsgId(cell('bsg_id')),section=has('section')?sectionOf(cell('section')):opts.section||'';
    let place=Number(opts.district_id)||0,why='';
    if(has('district')){const raw=tidy(cell('district')),d=raw?find(raw):{key:''};place=d.id;
      if(place===undefined){const u=unknown.get(d.key)||{key:d.key,name:raw,count:0};u.count++;unknown.set(d.key,u);place=own(picks,d.key)?Number(picks[d.key]):0}
      if(!place)why=raw?'District not recognised':'District is missing'}
    else if(!place)why='District is missing';
    const unit=optional(cell('unit')),centre=optional(cell('centre')),reg=optional(cell('reg_no'));
    why=!id?'BSG ID is needed':/^\d{12}$/.test(id)?'This looks like an Aadhaar number, not a BSG ID':id.length>30?'BSG ID is too long':!/^[A-Z0-9_-]+$/.test(id)?'BSG ID may have only letters, numbers, - and _':!name?'Name is needed':name.length>100?'Name is too long':!section?'Scout or Guide is not clear':why||(unit.length>100?'Unit name is too long':centre.length>100?'Centre name is too long':reg.length>30?'Chest number is too long':ids.has(id)?'Same BSG ID twice in the file':'');
    if(why){bad.push({line:n+1,why,name});continue}
    ids.add(id);const born=optional(cell('date_of_birth')),dob=born&&birth(born,opts.date1904);
    if(born&&!dob)warn.date++;if(!unit)warn.unit++;if(!/^BSG\d{9}$/.test(id))warn.id++;
    count[section]++;places.add(place);lines.push(n+1);
    good.push({bsg_id:id,name,section,gender:genderOf(cell('gender')),date_of_birth:dob,unit,district_id:place,centre,reg_no:reg})}
  count.districts=places.size;
  return{good,bad,lines,unknown:[...unknown.values()],empty,warn,count}}
// Text that a spreadsheet would run as a formula gets a ' in front.
const csvCell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
const csv=rows=>'\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
// Lost connection, or a page that is not JSON (Google shows one when it is overloaded). The server's own refusals are not retried.
const retry=x=>['TypeError','SyntaxError','AbortError','NetworkError','TimeoutError'].includes(x?.name)||/failed to fetch|networkerror|load failed|could not connect|the server is busy/i.test(x?.message||'');

/* ---------- the screen ---------- */
const FIELDS=[['bsg_id','BSG ID'],['name','Name'],['section','Section'],['gender','Gender'],['date_of_birth','Date of birth'],['unit','Unit or school name'],['district','Educational district'],['centre','Exam centre'],['reg_no','Chest number']];
// S lives outside the page part it is drawn in, so another tab or language does not lose the work or stop an upload.
let ui=null,S={};
const T=(k,...a)=>ui.esc(ui.t(k,...a)),count=n=>Number(n).toLocaleString('en-IN'),letter=i=>{let s='';for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s};
const choice=(name,label,list,value,first)=>`<label style="overflow-wrap:anywhere">${label}<select name="${ui.esc(name)}">${first===undefined?'':`<option value="">${first}</option>`}${list.map(([v,n])=>`<option value="${ui.esc(v)}"${String(v)===String(value??'')?' selected':''}>${n}</option>`).join('')}</select></label>`;
const table=(h,rows)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${T(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const totals=list=>`<div class="scroll"><table><tbody>${list.map(([k,n,note,cls])=>`<tr><th scope="row" style="white-space:normal">${T(k)}</th><td><b${cls?` class="${cls}"`:''}>${count(n)}</b>${note?`<br><span class="mut">${T(note)}</span>`:''}</td></tr>`).join('')}</tbody></table></div>`;
const sheet=()=>S.sheets[S.si],mapped=f=>S.map[f]>=0,distName=id=>(ui.districts.find(d=>Number(d.id)===Number(id))||{}).name||'';
const dists=()=>ui.districts.map(d=>[d.id,ui.esc(d.name)]);
const problems=()=>[...S.plan.bad,...(S.up?.bad||[])].sort((a,b)=>a.line-b.line);
const problemTable=list=>`<p class="mut">${T('First {0} of {1}',count(Math.min(20,list.length)),count(list.length))}</p>`+table(['Line','Name','Reason'],list.slice(0,20).map(b=>[b.line,ui.esc(b.name),T(b.why)]))+`<div class="bar"><button type="button" data-im="problems">${T('Download all problem rows (CSV)')}</button></div>`;
function useSheet(i){S.si=i;const s=sheet();S.header=findHeader(s.rows);setHeader(Math.max(0,S.header));S.section=mapped('section')?'':sectionOf(s.name)}
function setHeader(h){S.header=h;S.map=guess(h<0?[]:sheet().rows[h])}
function replan(){S.plan=plan(sheet().rows,S.map,{districts:ui.districts,header:S.header,section:S.section,district_id:S.district,picks:S.picks,date1904:sheet().date1904})}
const missing=()=>!mapped('bsg_id')||!mapped('name')?'Choose the columns for BSG ID and name.':!mapped('section')&&!S.section?'Choose Scouts or Guides for the whole file.':!mapped('district')&&!S.district?'Choose the district for the whole file.':'';

const P={
file(){return`<div class="bar"><label>${T('Registration list (Excel .xlsx or CSV)')}<input type="file" name="im-file" accept=".xlsx,.xlsm,.xls,.csv,.tsv"></label></div><p>${T('Only the columns chosen here are uploaded.')}</p>${S.busy?`<p role="status">${T('Reading the file…')}</p>`:S.err?`<p class="fail" role="alert">${T(S.err)}</p>`:S.file?`<p style="overflow-wrap:anywhere"><b>${ui.esc(S.file)}</b></p>`:''}`},
cols(){if(!S.sheets)return'';const rows=sheet().rows,many=S.sheets.length>1;
  const pick=many?choice('im-sheet',T('Sheet'),S.sheets.map((s,i)=>[i,s.hidden?T('{0} (hidden)',s.name):ui.esc(s.name)]),S.si):'';
  if(!rows.length)return`<div class="bar">${pick}</div><p class="fail">${T('This sheet is empty.')}</p>`;
  const top=rows.slice(0,10).map((r,i)=>[i,T('Row {0}',i+1)+': '+ui.esc(r.filter(c=>c.trim()).map(tidy).join(', ').slice(0,60))]).concat([[-1,T('No headings')]]);
  let wide=0;for(const r of rows.slice(0,200))wide=Math.max(wide,r.length);
  const head=S.header<0?NONE:rows[S.header],list=Array.from({length:wide},(x,i)=>[i,letter(i)+(tidy(head[i])?': '+ui.esc(tidy(head[i]).slice(0,60)):'')]);
  return`<div class="bar">${pick}${choice('im-head',T('Row with the headings'),top,S.header)}</div><h3>${T('Which column is which?')}</h3><div class="bar">${FIELDS.map(([f,n])=>choice('im-c-'+f,T(n),list,mapped(f)?S.map[f]:'',T('Not in this file'))).join('')}</div>
  <div class="bar">${mapped('section')?'':choice('im-section',T('Scouts or Guides (whole file)'),[['scout',T('All are Scouts')],['guide',T('All are Guides')]],S.section,T('Choose'))}${mapped('district')?'':choice('im-district',T('District (whole file)'),dists(),S.district,T('Choose'))}</div>`},
dist(){const u=S.plan&&!missing()&&mapped('district')?S.plan.unknown:[];if(!u.length)return'';
  if(u.length>100)return`<p class="fail">${T('These do not look like district names. Choose another column for the district.')}</p>`;
  return`<h3>${T('District names not recognised')}</h3><p>${T('Choose the district for each name. Rows without a district are not uploaded.')}</p><div class="bar">${u.map((x,i)=>choice('im-d-'+i,T('{0} ({1} rows)',x.name||ui.t('(blank)'),count(x.count)),dists(),S.picks[x.key],T('Choose'))).join('')}</div>`},
sum(){if(!S.sheets||!sheet().rows.length)return'';const need=missing(),p=S.plan;if(need)return`<p class="fail" role="status">${T(need)}</p>`;
  const day=d=>d.split('-').reverse().join('/');
  return`<h3>${T('Check before uploading')}</h3>`+totals([['Ready to upload',p.good.length],['Scouts',p.count.scout],['Guides',p.count.guide],['Districts',p.count.districts],
    ...[['No unit name',p.warn.unit,'Every teacher of the district can edit these children.'],['Dates of birth not read',p.warn.date,'These are uploaded without a date of birth.','fail'],['Unusual BSG IDs',p.warn.id,'Not BSG and 9 digits. Check these in the file.','fail'],['Rows without details',p.empty,'Skipped.'],['Rows with problems',p.bad.length,'These are not uploaded.','fail']].filter(x=>x[1])])+
  (p.bad.length?`<h3>${T('Rows with problems')}</h3>`+problemTable(p.bad):'')+
  (p.good.length?`<h3>${T('First children in the list')}</h3>`+table(FIELDS.map(f=>f[1]),p.good.slice(0,5).map(k=>[k.bsg_id,k.name,ui.t(k.section==='guide'?'Guide':'Scout'),k.gender&&ui.t(k.gender==='M'?'Male':'Female'),day(k.date_of_birth),k.unit,distName(k.district_id),k.centre,k.reg_no].map(ui.esc)))+
    `<p>${T('Children already stored are skipped, so the same file can be uploaded again safely.')}</p><div class="bar"><button type="button" class="pri" data-im="upload">${T('Upload {0} children',count(p.good.length))}</button></div>`:'')},
up(){const u=S.up,all=S.plan.good.length,other=`<button type="button" data-im="reset">${T('Choose another file')}</button>`;
  const bar=`<progress max="${all}" value="${u.pos}" style="width:100%;height:18px" aria-label="${T('Uploading')}"></progress><p role="status" data-p="count">${T('{0} of {1}',count(u.pos),count(all))}</p>`,sofar=()=>totals([['Added',u.added],['Already there',u.already],['Rows with problems',problems().length]]);
  if(u.state==='run')return`<h3>${T('Uploading')}</h3>${bar}<p class="fail" data-p="wait">${u.wait?T('Connection problem. Trying again…'):''}</p><p>${T('Keep this page open until it finishes.')}</p>`;
  if(u.state==='stop')return`<h3>${T('Upload stopped')}</h3>${bar}<p class="fail" role="alert">${T(u.err)}</p>${sofar()}<p>${T('Children already stored are skipped, so the same file can be uploaded again safely.')}</p><div class="bar"><button type="button" class="pri" data-im="continue">${T('Continue')}</button>${other}</div>`;
  const b=problems();return`<h3>${T('Upload finished')}</h3>${sofar()}${b.length?`<h3>${T('Rows with problems')}</h3>`+problemTable(b):''}<div class="bar">${S.sheets.length>1?`<button type="button" class="pri" data-im="sheet">${T('Choose another sheet')}</button>`:''}${other}</div>`}};
const box=n=>ui.root.querySelector(`[data-p=${n}]`);
const put=(...names)=>names.forEach(n=>box(n).innerHTML=P[n]());
function render(){if(!ui)return;ui.root.innerHTML=S.up?`<p style="overflow-wrap:anywhere"><b>${ui.esc(S.file)}</b></p>${P.up()}`:'<div data-p="file"></div><div data-p="cols"></div><div data-p="dist"></div><div data-p="sum"></div>';if(!S.up)put('file','cols','dist','sum')}
// During an upload only the numbers change, so a screen reader is not sent back to the top.
function tick(){const u=S.up,all=S.plan.good.length,bar=ui.root.querySelector('progress');if(!bar||u.state!=='run')return render();
  bar.value=u.pos;box('count').textContent=ui.t('{0} of {1}',count(u.pos),count(all));box('wait').textContent=u.wait?ui.t('Connection problem. Trying again…'):''}

async function choose(file){const mine=S={busy:true,picks:{},section:'',district:''};render();
  try{const sheets=await readFile(file);if(S!==mine)return;const order=sheets.map((s,i)=>i).sort((a,b)=>!!sheets[a].hidden-!!sheets[b].hidden);
    S.sheets=sheets;S.file=file.name;useSheet(order.find(i=>findHeader(sheets[i].rows)>=0)??order.find(i=>sheets[i].rows.length)??0);replan()}
  catch(x){if(S!==mine)return;S.sheets=null;S.err=x.user?x.message:UNREAD}
  S.busy=false;render()}
const guard=e=>{e.preventDefault();e.returnValue=''};
async function upload(){
  const mine=S,u=S.up=S.up||{pos:0,added:0,already:0,bad:[]},{good,lines}=S.plan;if(u.state==='run')return;
  u.state='run';u.err='';render();addEventListener('beforeunload',guard);
  try{while(u.pos<good.length&&S===mine){
      const rows=good.slice(u.pos,u.pos+SIZE);let r;
      for(let n=0;;n++)try{r=await ui.api('import.batch',{rows});break}
        catch(x){if(n>=RPImport.pauses.length||!retry(x))throw x;u.wait=true;tick();await sleep(RPImport.pauses[n]);u.wait=false;tick()}
      if(typeof r?.added!=='number')throw new Error('Something went wrong.');
      u.added+=r.added;u.already+=Number(r.already)||0;
      for(const b of r.bad||[])if(rows[b.i])u.bad.push({line:lines[u.pos+b.i],why:String(b.why),name:rows[b.i].name});
      u.pos+=rows.length;if(S===mine)tick()}
    u.state='done'}
  catch(x){u.state='stop';u.err=x?.message||'Something went wrong.'}
  removeEventListener('beforeunload',guard);if(S!==mine)return;
  render();if(u.state==='done'){ui.toast?.(ui.t('Upload finished'));await ui.done?.()}}
// Line, reason and the chosen columns only, so that phone or Aadhaar columns are not copied into one more file.
function saveProblems(){const f=FIELDS.filter(x=>mapped(x[0])),rows=sheet().rows;
  const text=csv([['Line','Reason',...f.map(x=>x[1])].map(x=>ui.t(x)),...problems().map(b=>[b.line,ui.t(b.why),...f.map(x=>rows[b.line-1][S.map[x[0]]])])]);
  if(window.RPFile?.save){window.RPFile.save('problem-rows.csv','text/csv',text).catch(()=>{});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));
  a.download='problem-rows.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
const reset=()=>{S={}};
function onChange(e){const el=e.target,n=el.name||'',v=el.value;
  if(n==='im-file'){if(el.files[0])choose(el.files[0]);return}
  if(!S.sheets||S.up)return;
  if(n==='im-sheet'||n==='im-head'){n==='im-sheet'?useSheet(+v):setHeader(+v);replan();put('cols','dist','sum');ui.root.querySelector(`[name=${n}]`)?.focus();return}
  if(n.startsWith('im-c-')){S.map[n.slice(5)]=v===''?-1:+v;replan();if(n==='im-c-section'||n==='im-c-district'){put('cols');ui.root.querySelector(`[name=${n}]`).focus()}put('dist','sum');return}
  if(n.startsWith('im-d-')){const k=S.plan.unknown[n.slice(5)].key;if(v)S.picks[k]=+v;else delete S.picks[k];replan();put('sum');return}
  if(n==='im-section')S.section=v;else if(n==='im-district')S.district=v;else return;
  replan();put('dist','sum')}
function onClick(e){const b=e.target.closest('[data-im]');if(!b)return;const a=b.dataset.im;
  if(a==='upload'||a==='continue')upload();else if(a==='problems')saveProblems();else if(a==='sheet'){S.up=null;render()}else if(a==='reset'){reset();render()}}
function open(o){const root=document.createElement('div');root.addEventListener('change',onChange);root.addEventListener('click',onClick);
  ui={...o,root,districts:o.districts||[]};o.el.replaceChildren(root);render()}

// reset() forgets the chosen file, for sign-out. pauses: waits before each retry, in milliseconds.
const RPImport={readFile,plan,guess,open,reset,ML,pauses:[2000,5000,10000],findHeader,parseCsv,num,birth,sectionOf,genderOf,bsgId,districtFinder,districtKey,csv,retry};
if(typeof window!=='undefined')window.RPImport=RPImport;
if(typeof module!=='undefined'&&module.exports)module.exports=RPImport;
})();
