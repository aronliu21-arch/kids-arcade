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
async function kids(){const db=await binders();if(!db)return [];try{return await done(db.transaction('binders','readonly').objectStore('binders').getAllKeys())}finally{db.close()}}
/* {updated, slots:[100 keys or null], cards:{key:{name,set,number,image:Blob}}} or null */
async function binder(kid){const db=await binders();if(!db)return null;try{return await done(db.transaction('binders','readonly').objectStore('binders').get(kid))||null}finally{db.close()}}
let own=null;
const open=()=>own||=(()=>{const r=indexedDB.open(OWN,1);r.onupgradeneeded=()=>{r.result.createObjectStore('cards');r.result.createObjectStore('meta')};return done(r)})();
const read=async(store,key)=>done((await open()).transaction(store).objectStore(store).get(key));
async function write(store,rows){const t=(await open()).transaction(store,'readwrite');for(const [k,v] of rows)t.objectStore(store).put(v,k);return new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}
async function have(){const db=await open(),st=db.transaction('cards').objectStore('cards'),[ks,vs]=await Promise.all([done(st.getAllKeys()),done(st.getAll())]);return Object.fromEntries(ks.map((k,i)=>[k,vs[i].h]))}
const card=k=>read('cards',k),rules=()=>read('meta','rules');

/* Take battle data from the card store page that opened this one. It says which cards it needs and what it has. */
async function receive(nonce,tell){
 const from=window.opener;if(!from)throw Error('請從 MacBook 的卡片商店頁面開始。');
 const want=new Set();for(const k of await kids())for(const x of (await binder(k))?.slots||[])if(x)want.add(x);
 if(!want.size)throw Error('這台平板還沒有儲存最愛100，請先在卡包商店同步卡冊。');
 const old=await have();let got=0;
 return new Promise((ok,no)=>{
  let timer=setTimeout(()=>no(Error('卡片商店沒有回應，請再試一次。')),30000);
  addEventListener('message',async e=>{
   if(e.source!==from||e.origin.toLowerCase()!==(window.TEST_MAC||MAC)||e.data?.nonce!==nonce)return;const d=e.data;clearTimeout(timer);
   timer=setTimeout(()=>no(Error('傳送中斷，請再試一次。')),30000);
   try{
    if(d.type==='cd-rules'){if(!d.rules?.attacks||!d.rules?.abilities)throw Error('資料錯誤');await write('meta',[['rules',d.rules]])}
    else if(d.type==='cd-cards'){
     const rows=d.cards.filter(c=>want.has(c.key)&&(c.cut===null||c.cut instanceof Blob&&c.cut.size<2e6)).map(({key,...v})=>[key,v]);
     await write('cards',rows);got+=rows.length;tell('已收到 '+got+' / '+d.total+' 張')}
    else if(d.type==='cd-done'){clearTimeout(timer);await write('meta',[['updated',Date.now()]]);from.postMessage({type:'cd-saved',nonce,n:d.n},e.origin);return ok(got)}
    else return;
    from.postMessage({type:'cd-saved',nonce,n:d.n},e.origin)
   }catch(err){clearTimeout(timer);from.postMessage({type:'cd-error',nonce,message:err.message},e.origin);no(err)}
  });
  from.postMessage({type:'cd-ready',nonce,want:[...want],have:old},window.TEST_MAC||MAC)
 })
}
return {MAC,kids,binder,card,rules,have,receive,updated:()=>read('meta','updated')}
})();
