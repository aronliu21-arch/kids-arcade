'use strict';
/* What this tablet keeps.
   Binder: the pack opener's own saved Top 100 (IndexedDB "cpo-offline-v1"). Only ever read here.
   Battle data: numbers, Chinese names, moving characters and effect rules, sent by the Mac's card store page
   (never from this public site) and kept in this game's own database, "card-duel-v1". */
const Store=(()=>{
const BINDER='cpo-offline-v1',OWN='card-duel-v1',MAC='http://macbook-air.local:8765';
const done=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function binders(){
 // Opening without a version never upgrades it; if it is not there yet, the half-made one is dropped again.
 let missing=false;const r=indexedDB.open(BINDER);r.onupgradeneeded=()=>{missing=true;r.transaction.abort()};
 let db;try{db=await done(r)}catch(e){if(missing)return null;throw e}
 if(!db.objectStoreNames.contains('binders')){db.close();return null}
 return db
}
async function saved(){const db=await binders();if(!db)return [];try{return await done(db.transaction('binders','readonly').objectStore('binders').getAllKeys())}finally{db.close()}}
// A browser without the pack opener's binder may hold a copy of the Top 100 from the Mac. The real one always comes first.
async function kids(){const real=await saved(),st=(await open()).transaction('meta').objectStore('meta');return [...new Set([...real,...(await done(st.getAllKeys(IDBKeyRange.bound('top:','top:\uffff')))).map(k=>k.slice(4))])]}
/* {updated, slots:[100 keys or null], cards:{key:{name,set,number,image:Blob}}} or null */
async function binder(kid){const db=await binders();let b=null;if(db)try{b=await done(db.transaction('binders','readonly').objectStore('binders').get(kid))}finally{db.close()}if(b)return b;const t=await read('meta','top:'+kid);return t?{...t,copied:t.copied||1}:null}
let own=null;
const open=()=>own||=(()=>{const r=indexedDB.open(OWN,1);r.onupgradeneeded=()=>{r.result.createObjectStore('cards');r.result.createObjectStore('meta')};return done(r)})();
const read=async(store,key)=>done((await open()).transaction(store).objectStore(store).get(key));
async function write(store,rows){const t=(await open()).transaction(store,'readwrite');for(const [k,v] of rows)t.objectStore(store).put(v,k);return new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}
async function have(){const db=await open(),st=db.transaction('cards').objectStore('cards'),[ks,vs]=await Promise.all([done(st.getAllKeys()),done(st.getAll())]);return Object.fromEntries(ks.map((k,i)=>[k,vs[i].h]))}
const card=k=>read('cards',k),rules=()=>read('meta','rules'),voice=()=>read('meta','voice'),clip=async r=>{const b=await read('meta','clip:'+r.file);if(!b)throw Error('No recording');return b.blob};

/* Narrator recordings already here, by file name, and tidying away the ones no line uses any more. */
async function clips(){const db=await open(),st=db.transaction('meta').objectStore('meta'),r=IDBKeyRange.bound('clip:','clip:\uffff'),[ks,vs]=await Promise.all([done(st.getAllKeys(r)),done(st.getAll(r))]);return Object.fromEntries(ks.map((k,i)=>[k.slice(5),vs[i].h]))}
async function dropOldClips(rows){const keep=new Set(rows.map(r=>r.file));for(const f of Object.keys(await clips()))if(!keep.has(f))(await open()).transaction('meta','readwrite').objectStore('meta').delete('clip:'+f)}
/* One parcel from the Mac's card store page (battle-send.js): rules, cards, recordings and perhaps a copied Top 100. Only what is new is written. */
const fail=(code,text)=>Object.assign(Error(text),{code});
async function unpack(pack,tell){
 if(!(pack instanceof Blob)||pack.size>2e8)throw fail('C5','這不是遊戲的檔案。Not the right file.');
 const buf=await pack.arrayBuffer(),dv=new DataView(buf),text=(a,n)=>new TextDecoder().decode(new Uint8Array(buf,a,n));let d,from;
 try{if(text(0,6)!=='CDUEL1')throw 0;const n=dv.getUint32(6);d=JSON.parse(text(10,n));from=10+n;if(!d.rules?.attacks||!d.rules?.abilities||!Array.isArray(d.cards))throw 0}catch{throw fail('C5','這不是遊戲的檔案。Not the right file.')}
 const blob=(r,max)=>{if(!Array.isArray(r)||!(r[1]<=max)||from+r[0]+r[1]>buf.byteLength)throw fail('C5','檔案不完整，請再試一次。The file is not complete.');return new Blob([new Uint8Array(buf,from+r[0],r[1])],{type:r[2]})};
 try{
  await write('meta',[['rules',d.rules]]);
  if(d.top){const t=d.top,ks=t.slots?.filter(Boolean);if(!/^(nora|lucas)$/.test(t.kid)||!ks?.length||ks.length>100)throw fail('C5','資料錯誤');
   await write('meta',[['top:'+t.kid,{kid:t.kid,updated:t.updated,copied:Date.now(),slots:t.slots,cards:Object.fromEntries(Object.entries(t.cards).map(([k,c])=>[k,{...c,image:blob(c.image,2e6)}]))}]])}
  const old=await have(),cards=d.cards.filter(c=>old[c.key]!==c.h);
  for(let i=0;i<cards.length;i+=8){await write('cards',cards.slice(i,i+8).map(({key,...v})=>[key,{...v,cut:v.cut&&blob(v.cut,2e6)}]));tell('🃏 '+Math.min(i+8,cards.length)+' / '+cards.length)}
  if(d.rows){const heard=await clips(),fresh=d.clips.filter(c=>heard[c.file]!==c.h);
   for(let i=0;i<fresh.length;i+=40){await write('meta',fresh.slice(i,i+40).map(c=>['clip:'+c.file,{h:c.h,blob:blob(c.blob,3e6)}]));tell('🔊 '+Math.min(i+40,fresh.length)+' / '+fresh.length)}
   await write('meta',[['voice',d.rows]]);await dropOldClips(d.rows)}
  await write('meta',[['updated',Date.now()]]);return {cards:d.cards.length,clips:d.rows?d.clips.length:0}
 }catch(e){throw e.code&&typeof e.code==='string'?e:fail('C4',/quota/i.test(e?.name+e?.message)?'平板沒有空間了。This tablet is full.':'存不進平板。Could not save here. '+(e?.name||''))}
}
/* The store page opened this one. Ask for the parcel until it comes; both pages need only one message each. */
function receive(nonce,tell,store=window.opener){return new Promise((ok,no)=>{
 const mac=window.TEST_MAC||MAC,since=Date.now();let got=false;if(!store)return no(fail('C1','兩個頁面沒有連上。The two pages are not connected.'));
 const stop=()=>{clearInterval(t);removeEventListener('message',h)},ask=()=>{
  if(got)return;if(store.closed){stop();return no(fail('C3','另一個分頁關掉了。The other tab was closed.'))}
  if(Date.now()-since>40000){stop();return no(fail('C2','MacBook 的頁面沒有回應。The MacBook page did not answer.'))}
  try{store.postMessage({type:'cd-ready',nonce},mac)}catch{}};
 const h=async e=>{if(got||e.source!==store||e.origin.toLowerCase()!==mac||e.data?.nonce!==nonce||e.data.type!=='cd-all')return;got=true;stop();
  const tellStore=m=>{try{store.postMessage({...m,nonce},mac)}catch{}};
  try{const r=await unpack(e.data.pack,tell);tellStore({type:'cd-saved'});ok(r)}catch(x){tellStore({type:'cd-error',message:(x.code||'')+' '+x.message});no(x)}};
 addEventListener('message',h);const t=setInterval(ask,1000);ask()
})}
return {MAC,kids,binder,card,rules,voice,clip,have,receive,unpack,updated:()=>read('meta','updated')}
})();
