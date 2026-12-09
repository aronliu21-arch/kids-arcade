/* ================= save & share a finished book ================= */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const safeName=t=>String(t||'Book').replace(/[\\/:*?"<>|]/g,'').slice(0,50);
const fileBase=()=>`${AUTHORS[book.author]?AUTHORS[book.author][0]+' - ':''}${safeName(book.title)} - ${today()}`;
// iPad/iPhone share sheet (Photos, Google Photos app, Files, Drive, AirDrop…); computers download. Call straight from a tap.
function shareFiles(files,title){if(window.KASave)return KASave.share(files,title);
  const fs=files.map(f=>new File([f.blob],f.name,{type:f.blob.type}));try{if(navigator.canShare&&navigator.canShare({files:fs}))return navigator.share({files:fs,title}).then(()=>'shared',()=>'cancelled')}catch(e){}
  fs.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove()},i*300));return Promise.resolve('downloaded')}
const busy=(msg,btns)=>{$('gpBusy').style.display='flex';$('gpMsg').innerHTML=msg;$('gpBtns').innerHTML='';(btns||[]).forEach(([t,cls,f])=>{const b=document.createElement('button');b.className='btn '+(cls||'');b.style.cssText='font-size:20px;min-height:58px;color:'+(cls?'#fff':'#2b2118');b.innerHTML=t;b.onclick=function(){return f.call(b)};$('gpBtns').appendChild(b)})};
const unbusy=()=>{$('gpBusy').style.display='none';$('gpPrev').style.display='none';$('gpBar').style.display='none'};
const sub=t=>`<small style="display:block;font-size:15px;font-weight:600;margin-top:6px;opacity:.85">${t}</small>`;

async function shareMenu(){if(!await ensureSaved())return;const b=sheet('📤 Share a copy of “'+book.title+'” 分享副本');const canVid=!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream);
  b.innerHTML=`<div class="hint" style="color:#2f9e44;font-size:14px">✓ Saved to My Books first 已先存進書架 — the copy has every change so far.</div><div class="opt3">
   <button id="smFile" type="button"><i aria-hidden="true">📘</i><span>Editable book file 可編輯的書檔<small>Story Maker file (.html). Open it again with 📥 to read or keep editing. 用 📥 打開可以繼續編輯</small></span></button>
   ${canVid?'<button id="smMovie" type="button"><i aria-hidden="true">🎬</i><span>Movie (video) 影片<small>Plays every page with moves, recorded voices and sounds. For Photos or Google Photos. 不能再編輯</small></span></button>':''}
   <button id="smPics" type="button"><i aria-hidden="true">🖼️</i><span>Page pictures (photos) 每頁照片<small>One still picture per page with the words. 每頁一張圖,不能再編輯</small></span></button></div>
   <div class="hint">On the share screen choose “Save Video / Save Images” for Photos, or Google Photos for a Google album. 在分享畫面選「儲存」或 Google 相簿。</div>`;
  if($('smMovie'))$('smMovie').onclick=()=>{closeSheet();makeMovie()};$('smPics').onclick=()=>{closeSheet();makePictures()};$('smFile').onclick=()=>{closeSheet();makeBookFile()}}

// Google Photos album (shared arcade uploader), shown after a movie or pictures are made
// v3.16: remember on the book when it reached Google Photos (rev at upload) so the shelf can show ☁️✓ / ☁️✏️
async function markUploaded(bk){if(!bk)return;const gp={rev:bk.rev||0,at:Date.now()};bk.gp=gp;try{const cur=await dbGet(bk.id);if(cur){cur.gp=gp;await dbPut(cur)}}catch(e){console.warn('markUploaded',e)}}
function gpButton(items,label){if(!window.KAPhotos||!AUTHORS[book.author])return null;return['☁️ Google album 上傳相簿','blue',function(){
  if(!KAPhotos.isConnected()){toast('A parent needs to connect Google once 需要家長連結 Google一次',4000);try{KAPhotos.connect()}catch(e){}return}
  const btn=this,keepMsg=$('gpMsg').innerHTML,keep=[...$('gpBtns').children],tot=items.reduce((t,f)=>t+f.blob.size,0),MB=x=>(x/1048576).toFixed(1);
  const bar=v=>{$('gpBar').style.display='block';$('gpBarIn').style.width=Math.round(v*100)+'%'};
  busy('☁️ Uploading to Google Photos… 上傳中'+sub('Getting ready 準備中 · Keep this screen open 請不要離開'));bar(0);
  const onProgress=p=>{const lab=p.n>1?` · ${p.i}/${p.n}`:'';
    if(p.stage==='pass')$('gpMsg').innerHTML='☁️ Uploading to Google Photos… 上傳中'+sub('Asking Google for a pass 向 Google 取得通行證'+lab);
    else if(p.stage==='fix')$('gpMsg').innerHTML='☁️ Uploading to Google Photos… 上傳中'+sub('Getting the movie ready for Google 整理影片中'+lab);
    else if(p.stage==='send'){const f=p.total?p.loaded/p.total:0;bar(((p.i-1)+f)/(p.n||1));$('gpMsg').innerHTML=`☁️ Uploading… 上傳中 ${Math.round(f*100)}%`+sub(`${MB(p.loaded)} / ${MB(p.total)} MB${lab} · Keep this screen open 請不要離開`)}
    else if(p.stage==='album'){bar(p.i/(p.n||1));$('gpMsg').innerHTML='☁️ Adding to the album… 放進相簿中'+sub('“'+KAPhotos.albumName(book.author)+'”'+lab)}};
  const back=(line,ok)=>{$('gpBar').style.display='none';$('gpMsg').innerHTML=line+'<hr style="border:0;border-top:1px solid #fff3;margin:10px 0">'+keepMsg;$('gpBtns').innerHTML='';keep.forEach(n=>{if(!(ok&&n===btn))$('gpBtns').appendChild(n)})};
  const retry=()=>{busy('☁️ Trying again… 再試一次');bar(0);KAPhotos.flush({onProgress}).then(()=>done({uploaded:KAPhotos.lastError()?0:1,error:KAPhotos.lastError()}))};
  const bk0=book;const done=x=>{if(x.uploaded){markUploaded(bk0);back(`✅ Saved to Google Photos 已存到 Google 相簿`+sub('Album 相簿: “'+KAPhotos.albumName(book.author)+'” · '+MB(tot)+' MB'),true);SFX('tada')}
    else{back('⚠️ Upload didn’t finish 沒有上傳完成'+sub((x.error||'unknown error')+' · It stays on this iPad and will try again 會保留並自動再試'),true);
      const r=document.createElement('button');r.className='btn blue';r.style.cssText='font-size:20px;min-height:58px;color:#fff';r.innerHTML='🔁 Try again 再試一次';r.onclick=retry;$('gpBtns').prepend(r)}};
  KAPhotos.upload(book.author,items.map(f=>({blob:f.blob,name:f.name,label})),'Story Maker',{onProgress}).then(x=>x.dup?done({uploaded:1}):done(x)).catch(e=>done({uploaded:0,error:String(e&&e.message||e)}))}]}

function makePictures(){busy('🖼️ Making your pages… 製作頁面中…'+sub('Keep this screen open 請不要離開'));
  (async()=>{const bk=book,out=[];for(let i=0;i<bk.pages.length;i++){const c=await pageStill(bk.pages[i],bk,1200,true);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));freeCanvas(c);out.push({blob,name:`${fileBase()} - p${i+1}.jpg`})}return out})()
  .then(files=>busy(`✅ ${files.length} page${files.length>1?'s':''} ready! 頁面做好了`+sub('Tap Save, then “Save Images” (or Google Photos) 點「存起來」'),[
      ['📲 Save 存起來','go',()=>shareFiles(files,book.title).then(r=>{toast(r==='shared'||r==='downloaded'?'🖼️ Saved! 存好了':'Not saved yet 還沒存');unbusy()})],
      gpButton(files,book.title),['Later 等一下','',unbusy]].filter(Boolean)))
  .catch(e=>{console.warn(e);toast('That didn’t work — try again 沒有成功');unbusy()})}

function makeBookFile(){const data=JSON.stringify(book).replace(/</g,'\\u003c');
  let html=PAGE_SRC.replace('<head>','<head><script>window.BOOK_EMBED='+data+';<\/script>');
  const blob=new Blob([html],{type:'text/html'}),file={blob,name:fileBase()+'.html'},mb=(blob.size/1048576).toFixed(1);
  busy(`📘 Editable book file ready! 可編輯的書檔做好了 · ${book.pages.length} page${book.pages.length>1?'s':''} · ${mb} MB`+sub('Save it to Files or Google Drive, or AirDrop it. To read it on another iPad: Story Maker → 📥. On a Mac: double-click it. 存到「檔案」或 Google 雲端硬碟;在別台 iPad 用故事工坊的 📥 打開。'),[
    ['📲 Save 存起來','go',()=>shareFiles([file],book.title).then(r=>{toast(r==='cancelled'?'Not saved yet 還沒存':'📘 Saved! 存好了');unbusy()})],['Later 等一下','',unbusy]])}

/* ---- the book movie: plays every page in real time with its moves, recorded voices and sounds ---- */
function vidMime(){return ['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||''}
let moviePrev=null;
async function bookMovie(V,onProg){const mime=vidMime();if(!mime)throw new Error('no recorder');const VW=V.width,VH=V.height,g=V.getContext('2d');
  const host=document.createElement('div');host.style.cssText='position:fixed;left:-4000px;top:0;width:1200px;height:900px;pointer-events:none';document.body.appendChild(host);
  const F='-apple-system,system-ui,"PingFang TC",sans-serif',A=AUTHORS[book.author];let mode='title',stc=null,raf=0,alive=true,pageNo='';
  // title cards: wrap the text and shrink it until every line fits (Chinese can break between any two characters)
  const fitLines=(t,px,wt,maxW,maxL)=>{for(let sz=px;sz>=12;sz=Math.floor(sz*.9)){g.font=`${wt} ${sz}px ${F}`;
      const toks=String(t).match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]|[^\s\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]+|\s+/g)||[''],lines=[];let cur='';
      for(let tk of toks){if(/^\s+$/.test(tk)){if(cur)cur+=' ';continue}
        if(g.measureText(cur+tk).width<=maxW){cur+=tk;continue}if(cur.trim())lines.push(cur.trim());cur='';
        while(g.measureText(tk).width>maxW&&tk.length>1){let i=tk.length;while(i>1&&g.measureText(tk.slice(0,i)).width>maxW)i--;lines.push(tk.slice(0,i));tk=tk.slice(i)}cur=tk}
      if(cur.trim())lines.push(cur.trim());if(lines.length<=maxL)return{lines,sz}}
    return{lines:[String(t).slice(0,30)],sz:12}};
  const cardFit={};const card=(big,small)=>{g.fillStyle='#fff4e0';g.fillRect(0,0,VW,VH);g.textAlign='center';g.textBaseline='middle';
    const ck=big+'\n'+small,L=cardFit[ck]||(cardFit[ck]=[fitLines(big,VW*.075,900,VW*.86,3),small?fitLines(small,VW*.04,700,VW*.86,2):{lines:[],sz:0}]),B=L[0],S=L[1];
    const bh=B.sz*1.2,sh=S.sz*1.3,gap=S.lines.length?VH*.05:0,tot=B.lines.length*bh+gap+S.lines.length*sh;let y=(VH-tot)/2+bh/2;
    g.fillStyle='#e8590c';g.font=`900 ${B.sz}px ${F}`;B.lines.forEach(l=>{g.fillText(l,VW/2,y);y+=bh});
    y+=gap-bh/2+sh/2;g.fillStyle='#5c4a36';g.font=`700 ${S.sz}px ${F}`;S.lines.forEach(l=>{g.fillText(l,VW/2,y);y+=sh});g.textBaseline='alphabetic'};
  function frame(){if(!alive)return;raf=requestAnimationFrame(frame);
    if(mode==='title'){card('📖 '+book.title,A?'by '+A[0]+' '+A[1]:'');return}if(mode==='end'){card('The End 完',book.title);return}
    if(stc){g.drawImage(stc,0,0,VW,VH);g.font=`700 ${VW*.022}px ${F}`;g.textAlign='right';g.fillStyle='rgba(255,255,255,.8)';g.fillText(pageNo,VW-14,VH-14)}}
  ACX();const dest=AC.createMediaStreamDestination();OUTN().connect(dest);
  const stream=V.captureStream(30);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
  const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:1500000,audioBitsPerSecond:64000}),chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  frame();rec.start(1000);
  try{await wait(2500);const n=book.pages.length;
    for(let i=0;i<n;i++){onProg&&onProg(i+1,n);mode='page';pageNo=`${i+1} / ${n}`;const pg=book.pages[i];
      const S=mountStage(host,()=>pg,{quiet:true});stc=host.querySelector('canvas');
      for(let k=0;k<30;k++){await wait(100);if(pg.actors.every(a=>spriteOf(a).ready))break}
      await Promise.all(pg.steps.filter(s=>s.rec).map(s=>decodeClip(s.rec).catch(()=>{})));
      await wait(500);let done=false;S.onDone=()=>{done=true};S.play();const t0=Date.now();
      while(!done&&Date.now()-t0<90000)await wait(100);await wait(pg.steps.length?1200:2500)}
    stopStage();stc=null;mode='end';SFX('tada');await wait(2500)}
  finally{alive=false;cancelAnimationFrame(raf);stopStage();host.remove();try{OUTN().disconnect(dest)}catch(e){}}
  await new Promise(r=>{rec.onstop=r;setTimeout(r,12000);try{rec.requestData()}catch(e){}try{rec.stop()}catch(e){r()}});stream.getTracks().forEach(t=>t.stop());
  const type=mime.split(';')[0];return{blob:new Blob(chunks,{type}),name:fileBase()+(type==='video/mp4'?'.mp4':'.webm')}}
// v3.15: several books in a row — each movie is made, then sent to its author's album; a summary at the end
async function batchPhotos(ids){if(!ids.length)return;const V=$('gpPrev');V.width=960;V.height=720;const res=[];let stop=false,lock=null;
  try{lock=await navigator.wakeLock.request('screen')}catch(e){}
  const stopBtn=()=>[['⏹ Stop after this book 這本做完就停','',function(){stop=true;this.disabled=true;this.innerHTML='Stopping after this book 這本做完就停'}]];
  for(let i=0;i<ids.length&&!stop;i++){const bk=await dbGet(ids[i]);if(!bk)continue;book=bk;SV.saved[bk.id]=bk.rev||0;
    const head=`☁️ Book ${i+1} of ${ids.length} 第 ${i+1}/${ids.length} 本<br><b>“${esc(bk.title)}”</b>`;
    V.style.display='block';$('gpBar').style.display='block';$('gpBarIn').style.width='0%';
    busy(head+sub('🎬 Making the movie 做影片中 · Keep this screen open 請不要離開'),stopBtn());
    let file=null;try{file=await bookMovie(V,(a,n)=>{$('gpBarIn').style.width=Math.round(a/n*100)+'%'})}catch(e){console.warn(e)}
    V.style.display='none';if(!file){res.push([bk,'⚠️ Movie not made 影片沒做成']);continue}
    const MB=x=>(x/1048576).toFixed(1),msg=t=>{$('gpMsg').innerHTML=head+sub(t)};msg('☁️ Uploading 上傳中…');$('gpBarIn').style.width='0%';
    const onProgress=p=>{if(p.stage==='pass')msg('☁️ Asking Google for a pass 取得通行證');else if(p.stage==='fix')msg('☁️ Getting the movie ready 整理影片中');
      else if(p.stage==='send'){const f=p.total?p.loaded/p.total:0;$('gpBarIn').style.width=Math.round(f*100)+'%';msg(`☁️ Uploading 上傳中 ${Math.round(f*100)}% · ${MB(p.loaded)} / ${MB(p.total)} MB`)}
      else if(p.stage==='album')msg('☁️ Adding to the album 放進相簿 “'+KAPhotos.albumName(bk.author)+'”')};
    try{const x=await KAPhotos.upload(bk.author,[{blob:file.blob,name:file.name,label:bk.title}],'Story Maker',{onProgress});
      if(x.dup||x.uploaded)await markUploaded(bk);res.push([bk,x.dup?'✅ Already there 已經上傳過':x.uploaded?`✅ Uploaded 已上傳 · ${MB(file.blob.size)} MB`:'⚠️ Not yet — will try again 還沒上傳,會再試'+(x.error?' ('+String(x.error).slice(0,50)+')':'')])}
    catch(e){res.push([bk,'⚠️ '+String(e&&e.message||e).slice(0,60)])}}
  try{lock&&lock.release()}catch(e){}book=null;$('gpBar').style.display='none';V.style.display='none';
  const good=res.filter(r=>r[1][0]==='✅').length;if(good)SFX('tada');
  busy(`☁️ Google Photos: ${good} of ${res.length} done 完成 ${good}/${res.length}${stop&&res.length<ids.length?' · stopped 已停':''}<div class="gpList">${res.slice(0,8).map(([b,t])=>`<div><b>${esc(b.title)}</b> <small>${AUTHORS[b.author]?AUTHORS[b.author][0]:''}</small><br>${t}</div>`).join('')}${res.length>8?`<div>+${res.length-8} more 還有 ${res.length-8} 本</div>`:''}</div>`,[['OK 好','go',()=>{unbusy();openLib()}]])}
function makeMovie(){const V=$('gpPrev');V.width=960;V.height=720;V.style.display='block';$('gpBar').style.display='block';$('gpBarIn').style.width='0%';
  const typed=book.pages.some(p=>p.steps.some(s=>s.t&&!s.rec));
  busy('🎬 Making your book movie… 正在做書的影片…'+sub('Keep this screen open 請不要離開'+(typed?' · Typed words show in bubbles; only recorded 🎤 voices are heard in the movie 打字的話會出現在對話框,錄音的聲音才會在影片裡':'')));
  bookMovie(V,(i,n)=>{$('gpBarIn').style.width=Math.round(i/n*100)+'%'}).then(file=>{V.style.display='none';$('gpBar').style.display='none';const mb=(file.blob.size/1048576).toFixed(1);
      busy(`✅ Your book movie is ready! 影片做好了 · ${mb} MB`+sub('Tap Save, then “Save Video” (or Google Photos) 點「存起來」再點「儲存影片」'),[
        ['📲 Save 存起來','go',()=>shareFiles([file],book.title).then(r=>{toast(r==='shared'||r==='downloaded'?'🎬 Saved! 存好了':'Not saved yet 還沒存');unbusy()})],
        gpButton([file],book.title),['Later 等一下','',unbusy]].filter(Boolean))})
    .catch(e=>{console.warn(e);unbusy();toast('This device can’t make the movie — try Page pictures 這台不能做影片')})}

/* ---------- start ---------- */
if(window.BOOK_EMBED){book=window.BOOK_EMBED;$('intro').classList.add('gone');openRead(0,'lib')}else recoverDrafts().finally(openLib);
window.__test={state:()=>({screen:[...document.querySelectorAll('.screen.on')].map(s=>s.id)[0],book:book?{pages:book.pages.length,items:book.pages.map(pageItems),title:book.title}:null,pi:ed.pi,sel:ed.sel,playing:ed.playing,version:VERSION}),
  solve:()=>{}};
// handles for automated playtests (harmless for players)
window.__sm={batchPhotos,setPick,openLib,newBook,openEdit,openRead,pickChar,pickBg,pickFx,actSheet,soundSheet,saySheet,shareMenu,makeBookFile,makePictures,makeMovie,bookMovie,addActor,addStep,curPg,ed,theEnd,stepMenu,recSheet,renderPanel,closeSheet,flushSave,saveNow:flushSave,dbGet,SV,
  get book(){return book},set book(v){book=v},get ES(){return ES},get RS(){return RS},PAGE_SRC_len:()=>PAGE_SRC.length};
