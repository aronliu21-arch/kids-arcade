/* ================= the book shelf: saved on this iPad (IndexedDB) ================= */
let dbp=null;
function db(){if(dbp)return dbp;dbp=new Promise((res,rej)=>{try{const r=indexedDB.open('story-books-1',1);r.onupgradeneeded=()=>r.result.createObjectStore('books',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});return dbp}
async function dbPut(s){try{const d=await db();await new Promise((res,rej)=>{const t=d.transaction('books','readwrite');t.objectStore('books').put(s);t.oncomplete=res;t.onerror=()=>rej(t.error)});return true}catch(e){console.warn(e);return false}}
async function dbAll(){try{const d=await db();return await new Promise(res=>{const r=d.transaction('books').objectStore('books').getAll();r.onsuccess=()=>res(r.result||[]);r.onerror=()=>res([])})}catch(e){return[]}}
async function dbDel(id){try{const d=await db();await new Promise(res=>{const t=d.transaction('books','readwrite');t.objectStore('books').delete(id);t.oncomplete=res;t.onerror=res})}catch(e){}}
function touch(){dirty=true;if(book)book.updated=Date.now()}
async function saveNow(){if(!book||!dirty||window.BOOK_EMBED)return;dirty=false;if(!await dbPut(book)){dirty=true;toast('⚠️ Could not save — iPad storage may be full 存不下,iPad 空間可能滿了')}}
setInterval(saveNow,30000);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});addEventListener('pagehide',saveNow);
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const AUTHORS={nora:['Nora','幼晴','#7048e8'],lucas:['Lucas','陸晨','#f76707'],milo:['Milo','洛明','#2f9e44']};
const MAXI=30;// items per page: characters + story steps
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function newPage(prev){return{id:uid(),bg:prev?prev.bg:'meadow',fx:'none',actors:prev?prev.actors.map(a=>({...a,id:uid()})):[],steps:[]}}
function pageItems(pg){return pg.actors.length+pg.steps.length}
// remove pictures/recordings no page uses any more (keeps saved books small)
function pruneMedia(bk){const used=new Set();bk.pages.forEach(p=>{if(p.bg.startsWith('img:'))used.add(p.bg.slice(4));p.actors.forEach(a=>a.img&&used.add(a.img));p.steps.forEach(s=>s.rec&&used.add(s.rec))});
  Object.keys(bk.media).forEach(k=>{if(!used.has(k))delete bk.media[k]})}
