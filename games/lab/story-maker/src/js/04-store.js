/* ================= the book shelf: saved on this iPad (IndexedDB) =================
   Saving rules (v2.1): every edit bumps book.rev and schedules a save; saves run one at a time in order, each is read back
   to confirm, and leaving the editor / reading / sharing waits for the save. A failed save never sends the child back to
   the older copy: the draft stays open with a "Try again" message. Safari can drop the database connection, so a
   failed call reopens it once before giving up. */
let dbp=null,DBH=null;
function db(){if(dbp)return dbp;try{indexedDB.databases&&indexedDB.databases().catch(()=>{})}catch(e){}dbp=new Promise((res,rej)=>{try{const r=indexedDB.open('story-books-1',1);r.onupgradeneeded=()=>r.result.createObjectStore('books',{keyPath:'id'});
  r.onsuccess=()=>{const d=r.result;DBH=d;d.onclose=()=>{dbp=null;DBH=null};d.onversionchange=()=>{try{d.close()}catch(e){}dbp=null;DBH=null};res(d)};r.onerror=()=>{dbp=null;rej(r.error)};r.onblocked=()=>{dbp=null;rej(new Error('blocked'))}}catch(e){dbp=null;rej(e)}});return dbp}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
// v2.7: Safari can leave IndexedDB hanging with no answer at all; give up after a few seconds so saving never sticks on "Saving…" (it retries, and a localStorage backup is kept)
const withTO=(p,ms,w)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout '+w)),ms))]);
async function withDb(fn){let err;for(let k=0;k<2;k++){try{return await withTO((async()=>fn(await withTO(db(),5000,'open')))(),12000,'db')}catch(e){err=e;console.warn('db',e);try{DBH&&DBH.close()}catch(_){}DBH=null;dbp=null;await pause(200)}}throw err}
const txDone=t=>new Promise((res,rej)=>{t.oncomplete=res;t.onerror=()=>rej(t.error||new Error('tx error'));t.onabort=()=>rej(t.error||new Error('tx abort'))});
const reqP=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
function dbPut(s){return withDb(async d=>{const t=d.transaction('books','readwrite');t.objectStore('books').put(s);await txDone(t)})}
function dbGet(id){return withDb(d=>reqP(d.transaction('books').objectStore('books').get(id)))}
async function dbAll(){try{return (await withDb(d=>reqP(d.transaction('books').objectStore('books').getAll())))||[]}catch(e){toast('⚠️ Could not open My Books — reload the page 書架打不開,請重新整理');return[]}}
async function dbDel(id){try{await withDb(async d=>{const t=d.transaction('books','readwrite');t.objectStore('books').delete(id);await txDone(t)})}catch(e){}}

const SV={chain:Promise.resolve(true),timer:0,saved:{},state:'saved'};
function markLoaded(bk){SV.saved[bk.id]=bk.rev||0;setSaveUI('saved')}
// call after every change to the open book
function touch(){if(!book)return;book.updated=Date.now();book.rev=(book.rev||0)+1;dirty=true;setSaveUI('dirty');clearTimeout(SV.timer);SV.timer=setTimeout(flushSave,400)}
// save the open book now (queued after any save in flight). Resolves true once the newest edits are safely stored.
function flushSave(){clearTimeout(SV.timer);const bk=book;if(!bk||window.BOOK_EMBED)return Promise.resolve(true);SV.chain=SV.chain.then(()=>saveBook(bk),()=>saveBook(bk));return SV.chain}
async function saveBook(bk){const want=bk.rev||0;if((SV.saved[bk.id]??-1)>=want&&SV.saved[bk.id]!=null){if(bk===book){dirty=false;setSaveUI('saved')}return true}// v2.7: nothing new to save → show Saved (was stuck on Saving…)
  if(bk===book)setSaveUI('saving');
  try{let rev=0;await withDb(async d=>{rev=bk.rev||0;const t=d.transaction('books','readwrite');t.objectStore('books').put(bk);await txDone(t)});
    const back=await dbGet(bk.id);if(!back||(back.rev||0)<rev)throw new Error('read-back mismatch');
    SV.saved[bk.id]=Math.max(SV.saved[bk.id]??-1,rev);try{localStorage.removeItem('sm.draft.'+bk.id)}catch(e){}
    if(bk===book){const fresh=(bk.rev||0)<=SV.saved[bk.id];if(fresh)dirty=false;setSaveUI(fresh?'saved':'dirty');if(!fresh){clearTimeout(SV.timer);SV.timer=setTimeout(flushSave,300)}}return true}
  catch(e){console.warn('save failed',e);try{localStorage.setItem('sm.draft.'+bk.id,JSON.stringify(bk))}catch(_){}if(bk===book)setSaveUI('error');return false}}
// before leaving the editor, reading or sharing: wait for the save; on failure keep the child here with a retry
async function ensureSaved(){if(!book||window.BOOK_EMBED)return true;if(await flushSave())return true;saveFailBox();return false}
function saveFailBox(){const b=sheet('⚠️ Not saved yet 還沒存好');b.innerHTML=`<div style="font-size:17px;font-weight:700">Your changes are still here, but they could not be saved to My Books. 你的修改還在,但還沒有存進書架。</div>
  <div class="bigrow"><button class="btn go" id="sfRetry" style="min-height:58px">🔁 Try again 再試一次</button><button class="btn" id="sfStay" style="min-height:58px">✏️ Keep editing 繼續編輯</button></div>`;
  $('sfStay').onclick=closeSheet;$('sfRetry').onclick=async()=>{$('sfRetry').textContent='Saving… 儲存中';const ok=await flushSave();if(ok){closeSheet();toast('✅ Saved to My Books 已存到我的書')}else{$('sfRetry').textContent='🔁 Try again 再試一次';toast('Still not saved — try again in a moment 還是沒存好')}}}
function setSaveUI(st){SV.state=st;const el=$('eSaveSt');if(!el)return;el.textContent={saved:'✓ Saved 已存',saving:'Saving… 儲存中',dirty:'Saving… 儲存中',error:'⚠️ Not saved 未存'}[st]||'';const b=$('eSave');if(b)b.classList.toggle('warn',st==='error')}
setInterval(()=>{if(book&&SV.state!=='saved')flushSave()},20000);
// leaving the page: start the write right now (no awaits, so it is queued before the page unloads) and keep a local backup
function leaving(){const bk=book;if(!bk||window.BOOK_EMBED||(SV.saved[bk.id]??-1)>=(bk.rev||0))return;
  try{localStorage.setItem('sm.draft.'+bk.id,JSON.stringify(bk))}catch(e){}
  try{if(DBH){const t=DBH.transaction('books','readwrite');t.objectStore('books').put(bk);t.oncomplete=()=>{SV.saved[bk.id]=Math.max(SV.saved[bk.id]??-1,bk.rev||0)}}}catch(e){}flushSave()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leaving()});addEventListener('pagehide',leaving);addEventListener('beforeunload',leaving);
// on start: bring back any local backup that is newer than the shelf copy
async function recoverDrafts(){let keys=[];try{keys=Object.keys(localStorage).filter(k=>k.startsWith('sm.draft.'))}catch(e){}
  for(const k of keys){try{const d=JSON.parse(localStorage.getItem(k));const cur=await dbGet(d.id);if(!cur||(d.rev||0)>(cur.rev||0))await dbPut(d);localStorage.removeItem(k)}catch(e){console.warn('draft',e)}}}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const AUTHORS={nora:['Nora','幼晴','#7048e8'],lucas:['Lucas','陸晨','#f76707'],milo:['Milo','洛明','#2f9e44']};
const MAXI=10;// items per page: characters + story steps (v3.12: 10 for every kid)
const MAXS=8;// v2.3: story steps (moves) per page (same for every kid)
// v3.11: per-author page limits — Lucas gets short pages (fewer items, less talking) so his story spreads over more pages
// v3.13: the same for every kid — 10 items, 8 moves, 15 s of talking, 10 s per recording
const PAGE_LIM={items:MAXI,moves:MAXS,rec:10,audio:15,txt:120};
const LIM=()=>PAGE_LIM;
const txtSecs=t=>[...(t||'')].reduce((n,c)=>n+(/[㐀-鿿]/.test(c)?.25:.07),0);
const stepSecs=s=>(s.rec?(s.sec||(book.media[s.rec]||'').length/10700):0)+(s.k==='say'||s.k==='shout'||s.k==='think'?txtSecs(s.t):0);
function pageAudio(pg){return pg.steps.reduce((n,s)=>n+stepSecs(s),0)}
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function newPage(prev){return{id:uid(),bg:prev?prev.bg:'meadow',fx:'none',actors:prev?prev.actors.map(a=>({...a,id:uid()})):[],steps:[]}}
function pageItems(pg){return pg.actors.length+pg.steps.length}
// remove pictures/recordings no page uses any more (keeps saved books small)
function pruneMedia(bk){const used=new Set();bk.pages.forEach(p=>{if(p.bg.startsWith('img:'))used.add(p.bg.slice(4));p.actors.forEach(a=>a.img&&used.add(a.img));p.steps.forEach(s=>s.rec&&used.add(s.rec))});
  Object.keys(bk.media).forEach(k=>{if(!used.has(k))delete bk.media[k]})}
