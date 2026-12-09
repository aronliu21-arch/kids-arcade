/* Kids Arcade · Google Photos uploader (shared by all games)
   One album per kid, made by this app: "Nora's Creations 幼晴的作品" …
   Uploads wait in a queue on this device (IndexedDB) if Google isn't connected or the device is offline.
   Usage:
     KAPhotos.connect()                          // parent gate → Google sign-in (call from a tap)
     KAPhotos.upload(kid, itemsOrPromise, game)  // call from a tap; items = [{blob,name,label}]
     KAPhotos.onChange(fn)  → fn({ready,connected,waiting})
*/
(function(){
  const CLIENT_ID='394910817371-7jaj1hskdg9ilqelubphp9mtsud6pqah.apps.googleusercontent.com';
  const SCOPES='https://www.googleapis.com/auth/photoslibrary.appendonly https://www.googleapis.com/auth/photoslibrary.readonly.appcreateddata';
  const API='https://photoslibrary.googleapis.com/v1/';
  const ALBUM={nora:"Nora's Creations 幼晴的作品",lucas:"Lucas's Creations 陸晨的作品",milo:"Milo's Creations 洛明的作品"};
  const NAME={nora:'Nora',lucas:'Lucas',milo:'Milo'};
  const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
  // Helper on the parent's Google account (tools/photos-helper): one tap, no sign-in. Empty = old sign-in way.
  const HOOK='https://script.google.com/macros/s/AKfycbyLtVLG2CuxnNfpAkylhQwCU4ZfZHUVkTtIQJ14roFSuRKdECaQdpynw197TF0aQzW0bQ/exec';
  const helperOn=()=>!!(HOOK&&ls.get('gp.code'));
  const listeners=[];let tokenClient=null,tokenWait=null,flushing=false;
  const tokenValid=()=>!!ls.get('gp.token')&&+ls.get('gp.exp')>Date.now();

  /* ---- queue (IndexedDB) ---- */
  let dbp=null;
  function db(){return dbp=dbp||new Promise((res,rej)=>{const r=indexedDB.open('ka-gphotos',1);r.onupgradeneeded=()=>r.result.createObjectStore('queue',{autoIncrement:true});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
  async function qAll(){const d=await db();return new Promise(res=>{const out=[];const c=d.transaction('queue').objectStore('queue').openCursor();
    c.onsuccess=()=>{const cur=c.result;if(cur){out.push({key:cur.key,...cur.value});cur.continue()}else res(out)};c.onerror=()=>res(out)})}
  async function qAdd(v){const d=await db();return new Promise((res,rej)=>{const bad=()=>rej(new Error('could not save the movie on this device (storage full?) 存不進這台裝置,空間可能不夠'));try{const t=d.transaction('queue','readwrite');t.objectStore('queue').add(v);t.oncomplete=res;t.onerror=bad;t.onabort=bad}catch(e){bad()}})}
  async function qDel(k){const d=await db();return new Promise(res=>{const t=d.transaction('queue','readwrite');t.objectStore('queue').delete(k);t.oncomplete=res;t.onerror=res;t.onabort=res})}

  /* ---- Google sign-in ---- */
  function loadGIS(){if(window.google&&google.accounts&&google.accounts.oauth2){setup();return}
    const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.onload=setup;document.head.appendChild(sc)}
  function setup(){try{tokenClient=google.accounts.oauth2.initTokenClient({client_id:CLIENT_ID,scope:SCOPES,
    callback:r=>{const w=tokenWait;tokenWait=null;if(r.error||!r.access_token){w&&w.rej(r.error||'no token');return}
      ls.set('gp.token',r.access_token);ls.set('gp.exp',Date.now()+(r.expires_in-60)*1000);ls.set('gp.connected','1');emit();w&&w.res(r.access_token)},
    error_callback:e=>{const w=tokenWait;tokenWait=null;w&&w.rej(e&&e.type||'popup')}})}catch(e){console.warn(e)}emit();flush()}
  // Must run inside a tap, or the browser blocks Google's window.
  function askToken(prompt){return new Promise((res,rej)=>{if(!tokenClient)return rej('not ready');tokenWait={res,rej};tokenClient.requestAccessToken({prompt})})}

  async function gfetch(path,opt={}){const ac=new AbortController(),tt=setTimeout(()=>ac.abort(),60000);let r;try{r=await fetch(path.startsWith('http')?path:API+path,{...opt,signal:ac.signal,headers:{...(opt.headers||{}),Authorization:'Bearer '+ls.get('gp.token')}})}catch(e){throw new Error(e&&e.name==='AbortError'?'timed out 太久了':'network — check Wi-Fi 網路斷了')}finally{clearTimeout(tt)}
    if(r.status===401){ls.del('gp.token');throw new Error('auth')}if(!r.ok)throw new Error('http '+r.status+' '+await r.text());return r}
  async function albumId(kid,fresh){let id=!fresh&&ls.get('gp.album2.'+kid);if(id)return id;
    let page='';do{const j=await (await gfetch('albums?pageSize=50&excludeNonAppCreatedData=true'+(page?'&pageToken='+page:''))).json();
      const hit=(j.albums||[]).find(a=>a.title===ALBUM[kid]);if(hit){ls.set('gp.album2.'+kid,hit.id);return hit.id}page=j.nextPageToken||''}while(page);
    const a=await (await gfetch('albums',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({album:{title:ALBUM[kid]}})})).json();
    ls.set('gp.album2.'+kid,a.id);return a.id}
  async function uploadOne(it){
    const utok=await sendBytes(live.get(it.time+'|'+it.name)||it.blob);prog({stage:'album'});
    const make=async fresh=>gfetch('mediaItems:batchCreate',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({albumId:await albumId(it.kid,fresh),newMediaItems:[{description:[it.label||it.name,it.game,NAME[it.kid]].filter(Boolean).join(' · ').slice(0,990),simpleMediaItem:{fileName:it.name,uploadToken:utok}}]})});
    let r;try{r=await make(false)}catch(e){if(String(e).includes('auth'))throw e;ls.del('gp.album2.'+it.kid);r=await make(true)}
    const st=((await r.json()).newMediaItemResults||[{}])[0].status||{};if(st.code)throw new Error((st.message||'create failed')+' ['+sentInfo+']');ls.set('gp.sent.'+it.name+'|'+(it.blob&&it.blob.size),Date.now());live.delete(it.time+'|'+it.name)}
  // progress for the screen that started the upload: {stage:'pass'|'send'|'album', loaded, total, i, n}
  let progCb=null,progI=0,progN=0;const prog=o=>{if(progCb)try{progCb({i:progI,n:progN,...o})}catch(e){}};
  // raw bytes go up with XHR so we can see how far along it is (fetch can't report upload progress)
  // fresh files are kept in memory too: iPad Safari can hand back an empty or damaged copy of a big file read from IndexedDB
  const live=new Map();let sentInfo='';
  async function sendBytes(blob){
    // browsers record "fragmented" MP4, which Google Photos refuses or never finishes processing: repack it first
    if(window.KAmp4&&/mp4/.test(blob.type||'')){prog({stage:'fix'});try{blob=await KAmp4.fix(blob)}catch(e){console.warn('mp4fix',e)}}
    let buf;try{buf=await blob.arrayBuffer()}catch(e){throw new Error('this device could not read the saved file 讀不到檔案 — make the movie again')}
    const u=new Uint8Array(buf),tag=String.fromCharCode(...u.slice(4,8)),head=tag==='ftyp'?'mp4':(u[0]===0x1a&&u[1]===0x45)?'webm':u[0]===0xff&&u[1]===0xd8?'jpg':u[0]===0x89?'png':'unknown '+[...u.slice(0,8)].map(x=>x.toString(16)).join('');
    sentInfo=(u.length/1048576).toFixed(1)+' MB '+head+(u.length!==blob.size?' of '+(blob.size/1048576).toFixed(1):'');
    if(!u.length)throw new Error('the saved file is empty on this device 檔案是空的 — make the movie again');
    return new Promise((res0,rej0)=>{let tm=0;const stall=()=>{clearTimeout(tm);tm=setTimeout(()=>{try{x.abort()}catch(e){}rej0(new Error('timed out 太久了'))},120000)};const res=v=>{clearTimeout(tm);res0(v)},rej=e=>{clearTimeout(tm);rej0(e)};const x=new XMLHttpRequest();x.open('POST',API+'uploads');
    x.setRequestHeader('Authorization','Bearer '+ls.get('gp.token'));x.setRequestHeader('Content-type','application/octet-stream');
    x.setRequestHeader('X-Goog-Upload-Content-Type',blob.type||'image/png');x.setRequestHeader('X-Goog-Upload-Protocol','raw');
    x.upload.onprogress=e=>{stall();prog({stage:'send',loaded:e.loaded,total:e.lengthComputable?e.total:u.length})};
    x.onload=()=>{if(x.status===401){ls.del('gp.token');rej(new Error('auth'))}else if(x.status<200||x.status>299)rej(new Error('http '+x.status+' '+String(x.responseText||'').slice(0,80)));else res(x.responseText)};
    x.onerror=()=>rej(new Error('network — check Wi-Fi 網路斷了'));x.ontimeout=()=>rej(new Error('timed out 太久了'));
    prog({stage:'send',loaded:0,total:u.length});stall();x.send(u)})}
  async function hook(body){const ac=new AbortController(),tt=setTimeout(()=>ac.abort(),45000);let r;try{r=await fetch(HOOK,{method:'POST',signal:ac.signal,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)})}catch(e){throw new Error(e&&e.name==='AbortError'?'timed out 太久了':'network — check Wi-Fi 網路斷了')}finally{clearTimeout(tt)}
    if(!r.ok)throw new Error('http '+r.status);const j=await r.json();if(j.error==='code'){ls.del('gp.code');throw new Error('parent code not accepted — enter it again 代碼不對,請重新輸入')}if(!j.ok)throw new Error(j.error||'helper');return j}
  // the helper hands out a 1-hour Photos pass + album ids; the file then goes straight to Google Photos (no size limit)
  async function helperPass(fresh){prog({stage:'pass'});const j=await hook({code:ls.get('gp.code'),token:true,fresh:!!fresh});
    ls.set('gp.token',j.token);ls.set('gp.exp',Date.now()+45*60*1000);Object.keys(j.albums||{}).forEach(k=>ls.set('gp.album2.'+k,j.albums[k]))}
  async function uploadHelper(it){
    if(!tokenValid())await helperPass();
    try{await uploadOne(it)}catch(e){if(!String(e).includes('auth'))throw e;await helperPass(true);await uploadOne(it)}}
  // one flush at a time; a second call waits for the running one, then runs (so a fresh upload is never skipped)
  let flushP=null,lastKids=[],lastErr='';
  async function flush(opt){while(flushP)await flushP.catch(()=>{});const viaHook=helperOn();if(!(viaHook||tokenValid())){lastErr='not connected on this device — a parent needs to enter the code again 這台需要家長重新輸入代碼';return 0}
    flushing=true;let n=0;lastKids=[];lastErr='';progCb=opt&&opt.onProgress||null;
    flushP=(async()=>{const all=(await qAll()).filter(x=>!(opt&&opt.only)||x.time===opt.only);progN=all.length;progI=0;for(const it of all){progI++;try{await (viaHook?uploadHelper(it):uploadOne(it));await qDel(it.key);n++;if(!lastKids.includes(it.kid))lastKids.push(it.kid)}
      catch(e){console.warn('upload',e);lastErr=String(e&&e.message||e);if(/auth|network|timed out|http 5|code|helper/.test(lastErr))break;
        // Google refused the file itself: drop it after 2 tries so it can't block or re-upload forever (the kid can still Save it)
        const fk='gp.fail.'+it.key,f=(+ls.get(fk)||0)+1;if(f>=2){await qDel(it.key);ls.del(fk)}else ls.set(fk,f)}}})();
    try{await flushP}finally{flushP=null;flushing=false;progCb=null;emit()}
    return n}
  const savedMsg=n=>'✅ Saved to Google Photos 已存到 Google 相簿 → '+lastKids.map(k=>'“'+ALBUM[k]+'”').join(', ');
  const failMsg=()=>'⚠️ Not uploaded yet — it will try again 還沒上傳,會再試'+(lastErr?' ('+lastErr.slice(0,60)+')':'');

  async function state(){const waiting=(await qAll().catch(()=>[])).length;return{ready:!!(HOOK||tokenClient),connected:HOOK?helperOn():!!ls.get('gp.connected'),waiting}}
  async function emit(){const s=await state();listeners.forEach(f=>{try{f(s)}catch(e){}})}

  /* ---- parent gate (3-digit × 2-digit) ---- */
  let gate=null,ans=0;
  function gateUI(){if(gate)return gate;gate=document.createElement('div');
    gate.style.cssText='display:none;position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2147483100;align-items:center;justify-content:center;font-family:-apple-system,system-ui,"PingFang TC",sans-serif';
    gate.innerHTML='<div style="background:#fff;border-radius:20px;padding:22px;max-width:340px;width:90%;text-align:center;box-shadow:0 10px 40px #0005">'+
      '<b style="font-size:20px">Parents only 家長專用</b><p style="margin:6px 0;color:#555;font-size:14px">Connect Google Photos 連結 Google 相簿</p>'+
      '<p data-q style="font-size:26px;font-weight:800;margin:10px 0"></p>'+
      '<input data-a inputmode="numeric" autocomplete="off" style="font-size:22px;width:160px;padding:10px;border-radius:12px;border:2px solid #ccc;text-align:center">'+
      '<p data-m style="color:#c92a2a;min-height:20px;margin:6px 0;font-size:14px"></p>'+
      '<div style="display:flex;gap:10px;justify-content:center"><button data-ok style="min-height:52px;padding:0 20px;font-size:18px;font-weight:700;border:0;border-radius:14px;background:#2f9e44;color:#fff">Connect 連結</button>'+
      '<button data-no style="min-height:52px;padding:0 20px;font-size:18px;font-weight:700;border:0;border-radius:14px;background:#e9ecef">Cancel 取消</button></div></div>';
    document.body.appendChild(gate);const q=s=>gate.querySelector(s);
    q('[data-no]').onclick=()=>{gate.remove();gate=null};
    q('[data-a]').addEventListener('keydown',e=>{if(e.key==='Enter')q('[data-ok]').click()});
    q('[data-ok]').onclick=()=>{if(+q('[data-a]').value!==ans){q('[data-m]').textContent='Try again 再試一次';newQ();return}
      if(HOOK){codeStep();return}
      gate.style.display='none';
      askToken('consent').then(()=>flush()).then(n=>toast('Google Photos connected ✓ 已連結'+(n?` · ${n} uploaded 已上傳`:''))).catch(()=>toast('Not connected 沒有連結'))};
    return gate}
  // after the math: type the parent code once; this device remembers it
  function codeStep(){const q=s=>gate.querySelector(s);let busy=false;
    q('p').textContent='Type the parent code (once per device) 輸入家長密碼(每台只要一次)';q('[data-q]').textContent='🔑';
    const a=q('[data-a]');a.value='';a.type='password';a.removeAttribute('inputmode');q('[data-m]').textContent='';a.focus();
    q('[data-ok]').onclick=async()=>{if(busy)return;const code=a.value.trim();if(!code)return;busy=true;q('[data-m]').textContent='Checking… 檢查中';
      try{await hook({code,check:true});ls.set('gp.code',code);gate.remove();gate=null;emit();
        const n=await flush();toast(n?savedMsg(n):lastErr?failMsg():'Google Photos connected ✓ 已連結')}
      catch(e){q('[data-m]').textContent=String(e).includes('code')?'Wrong code 密碼不對':'No connection — try again 連不上,再試一次'}busy=false}}
  function newQ(){const a=100+Math.floor(Math.random()*900),b=10+Math.floor(Math.random()*90);ans=a*b;gate.querySelector('[data-q]').textContent=`${a} × ${b} = ?`;gate.querySelector('[data-a]').value=''}
  function connect(){if(HOOK){gateUI();newQ();gate.querySelector('[data-m]').textContent='';gate.style.display='flex';setTimeout(()=>gate.querySelector('[data-a]').focus(),50);return}
    if(!tokenClient){toast('Google is still loading… 載入中');loadGIS();return}gateUI();newQ();gate.querySelector('[data-m]').textContent='';gate.style.display='flex';setTimeout(()=>gate.querySelector('[data-a]').focus(),50)}

  let tEl=null,tT=0;
  function toast(m){if(!tEl){tEl=document.createElement('div');tEl.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#fff;color:#212529;border:3px solid #ffd43b;box-shadow:0 6px 24px #000a;padding:12px 18px;border-radius:14px;font:600 16px -apple-system,system-ui,"PingFang TC",sans-serif;z-index:2147483200;max-width:90%;text-align:center;transition:opacity .3s';document.body.appendChild(tEl)}
    tEl.textContent=m;tEl.style.opacity=1;clearTimeout(tT);tT=setTimeout(()=>tEl.style.opacity=0,3200)}

  /* ---- upload: call straight from the kid's tap ----
     returns {uploaded:n, queued:m}. Items wait on this device until Google is connected. */
  function upload(kid,items,game,opt){
    // ask for a fresh token right away while we're still inside the tap
    const tokP=!HOOK&&ls.get('gp.connected')&&!tokenValid()&&tokenClient?askToken('').catch(()=>{}):null;
    return (async()=>{const list=await items;const t=Date.now();
      const fresh=list.filter(it=>{const k='gp.sent.'+it.name+'|'+(it.blob&&it.blob.size);return !(+ls.get(k)>Date.now()-30*60*1000)});
      if(!fresh.length){toast('✅ Already in Google Photos 已經上傳過了');return{uploaded:list.length,queued:0,dup:true}}
      for(const it of fresh){live.set(t+'|'+it.name,it.blob);await qAdd({kid,blob:it.blob,name:it.name,label:it.label||'',game:game||'',time:t})}
      if(tokP)await tokP;
      await flush({...(opt||{}),only:t});const left=(await qAll()).filter(x=>x.time===t).length;emit();
      if(HOOK&&helperOn()&&left===fresh.length&&!(opt&&opt.onProgress))toast(failMsg());
      return{uploaded:fresh.length-left,queued:left,error:left?lastErr:''}})()}

  /* stash: put a picture in the queue without uploading now (used when a kid leaves without saving).
     unstash(key) takes it back out if it hasn't uploaded yet (e.g. the kid came back and kept drawing). */
  async function stash(kid,it,game){const d=await db();return new Promise(res=>{const t=d.transaction('queue','readwrite');const r=t.objectStore('queue').add({kid,blob:it.blob,name:it.name,label:it.label||'',game:game||'',time:Date.now()});
    t.oncomplete=()=>{emit();res(r.result)};t.onerror=()=>res(null)})}
  async function unstash(key){if(key==null||flushing)return false;const all=await qAll();if(!all.some(x=>x.key===key))return false;await qDel(key);emit();return true}

  addEventListener('online',()=>flush());
  // with the helper, the old Google sign-in is never loaded (its popup fails in Home Screen apps)
  const boot=()=>{if(HOOK){emit();flush()}else loadGIS()};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.KAPhotos={connect,upload,flush,stash,unstash,state,toast,albumName:k=>ALBUM[k],
    onChange(f){listeners.push(f);state().then(s=>{try{f(s)}catch(e){}})},
    isConnected:()=>HOOK?helperOn():!!ls.get('gp.connected'),lastError:()=>lastErr};
})();
