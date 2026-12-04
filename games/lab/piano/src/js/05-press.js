function press(n){keysAudio(true);if(!P)return;
  // the piano ALWAYS sounds when a key is touched; "scoring" only decides whether the press counts as an answer
  var scoring=!(P.countingIn||P.phase==="theory"||P.phase==="result"||P.busy);if(scoring&&kid!=="milo")hush(); // a counted press (Milo keeps hearing his instructions) stops the voice so it never talks over the piano
  if(P.phase==="guided"||P.phase==="q"||P.phase==="rhythm")tone(n,0,.28,.45,.18);else if(P.phase==="song"&&P.notes&&P.notes[P.k])tone(n,0,P.notes[P.k].d*(metroOn?60/beatTempo():kid==="milo"?.72:.6)*.86,.45,.07);else tone(n,0,0.6);if(!scoring)return;
  noteTrail(n);if(document.body.classList.contains("concertMode"))audienceBeat();if(P.phase==="compose"){if(P.melody.length<16&&NOTES.includes(n)){P.melody.push(n);kd.melody=P.melody.slice();db.save();composeDraw();}return;}
  if(P.phase==="studio"){explorePress(n);return;}if(P.phase==="explore"){explorePress(n);return;}if(P.phase==="rhythm"){rhythmPress(n);return;}if(P.phase==="guided")guidedPress(n);else if(P.phase==="q")drillPress(n);else if(P.phase==="song")songPress(n);}
function drillPress(n){var q=P.rounds[P.ri],want=q.ns[P.pos];
  if(n===want){flash(n,"ok");P.pos++;
    if(kid==="nora")$("show").innerHTML=staff(q.ns,{now:P.pos,done:P.pos,gap:40,names:q.ns.length===1});
    if(P.pos<q.ns.length)return;
    petDance();var got=KAKit.score(P.tryNo);P.pts+=got;record(q,true,q.ns.join(""));if(kid!=="milo")KAKit.sfx("ding");
    msg(kid==="milo"?"Yay!":"Great!",kid==="milo"?"好棒！":"很棒！");if(kid==="milo")later(function(){say("Yay!","好棒！");},350);
    P.busy=true;later(nextQ,kid==="nora"?700:900);return;}
  flash(n,"bad");try{if(!TEST)KA.answer({q:q.ns.join(" "),qid:q.id,given:n,expected:want,correct:false,tryNo:P.tryNo,topic:P.m.en});}catch(e){}if(kid!=="milo")KAKit.sfx("buzz");
  if(P.firstSteps&&!P.lightsOff){P.tryNo=2;glow([want]);msg("Tap the glowing key","彈亮亮的琴鍵");return;}
  if(P.tryNo===1){P.tryNo=2;P.pos=0;
    if(kid==="nora"){$("show").innerHTML=staff(q.ns,{now:0,gap:40,names:q.ns.length===1});msg("Try again from the first note","再試一次");}
    else if(kid==="lucas"){kbMode({col:false,lab:true});msg("Try again: look at the letters","再試一次");}
    else{glow([want]);msg("Try again","再試一次");say("Try again. Find "+CNAME[want][0]+".","再試一次，找"+CNAME[want][1]+"。");}
    return;}
  if(kid==="nora"&&!kd.seen.includes(q.id)){kd.seen.push(q.id);db.save();}var ans=q.ns.map(label).join(" ");glow(q.ns);
  q.ns.forEach(function(x,i){tone(x,i*0.45,.3,.45,.12);});
  msg("It was "+ans,"答案是 "+ans);if(kid!=="nora")say("It was "+ans+".","答案是 "+ans+"。");
  P.busy=true;later(nextQ,1700+q.ns.length*300);}
function record(q,ok,given){if(kid==="nora"&&kd.seen.indexOf(q.id)<0)kd.seen.push(q.id);db.save();
  try{if(!TEST)KA.answer({q:q.ns.join(" "),qid:q.id,given:given,expected:q.ns.join(""),correct:ok,tryNo:P.tryNo,topic:P.m.en});}catch(e){}}
function nextQ(){if(!P)return;P.ri++;if(P.ri>=P.rounds.length)return finish();ask();}

/* songs: wait mode — the song waits for the right key */
function studio(){music(false);stopMission();P={phase:"studio",busy:false,say:null};show("sPlay");$("playT").innerHTML=T("Recording studio","錄音室");setProg(0);msg();kbMode({col:true,lab:true});prompt("Play and sing! Tap record.","彈琴、唱歌！點錄音。",false);$("show").innerHTML='<div class="studio"><div class="row"><button id="recordGo" class="cta"><i class=art-record></i> '+T("Record","錄音")+'</button><button id="recordStop" class="small" disabled><i class=art-stop></i> '+T("Stop","停止")+'</button></div><div id="recordStatus" role="status"></div><audio id="recordAudio" controls hidden></audio><button id="recordSave" class="small" hidden><i class=art-save></i> '+T("Save recording","儲存錄音")+'</button></div>';$("recordGo").onclick=startRecording;$("recordStop").onclick=stopRecording;$("recordSave").onclick=saveRecording;refreshRecording();}
function refreshRecording(){if(!P||P.phase!=="studio")return;var saved=recordings[kid],a=$("recordAudio");$("recordGo").disabled=!!rec;$("recordStop").disabled=!rec;if(saved){a.src=saved.url;a.hidden=false;$("recordSave").hidden=false;}else{a.hidden=true;$("recordSave").hidden=true;}}
async function startRecording(){if(rec||!P||P.phase!=="studio")return;var owner=kid,session=P,request=++recRequest,stream=null,source=null,dest=null;var status=$("recordStatus");$("recordGo").disabled=true;status.innerHTML="<i class=art-mic></i> …";
 try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder)throw Error("unsupported");var ac=KAKit.ac();if(!ac)throw Error("audio unavailable");if(ac.state==="suspended")await ac.resume();stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});if(request!==recRequest||P!==session){stream.getTracks().forEach(function(t){t.stop();});return;}dest=ac.createMediaStreamDestination();source=ac.createMediaStreamSource(stream);source.connect(dest);var recorder=new MediaRecorder(dest.stream),chunks=[],obj={recorder:recorder,dest:dest,source:source,stream:stream,owner:owner,timer:null};rec=obj;recorder.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};recorder.onstop=function(){clearTimeout(obj.timer);try{source.disconnect();}catch(e){}stream.getTracks().forEach(function(t){t.stop();});dest.stream.getTracks().forEach(function(t){t.stop();});if(rec===obj)rec=null;if(chunks.length){var blob=new Blob(chunks,{type:recorder.mimeType||chunks[0].type||"audio/webm"});if(recordings[owner])URL.revokeObjectURL(recordings[owner].url);recordings[owner]={blob:blob,url:URL.createObjectURL(blob)};}if(P&&P.phase==="studio"&&kid===owner){$("recordStatus").innerHTML=T("Recording ready","錄音完成");refreshRecording();}};recorder.onerror=function(){stopRecording();};hush();recorder.start();obj.timer=setTimeout(stopRecording,180000);status.innerHTML=T("Recording · 3 minute limit","錄音中（最多三分鐘）");refreshRecording();}
 catch(e){if(stream)stream.getTracks().forEach(function(t){t.stop();});if(source)try{source.disconnect();}catch(x){}if(dest)dest.stream.getTracks().forEach(function(t){t.stop();});if(request!==recRequest)return;rec=null;if(P===session){status.innerHTML=T("Microphone unavailable. Check permission and try again.","無法使用麥克風，請檢查權限再試一次。");refreshRecording();}}}
function stopRecording(){recRequest++;var obj=rec;if(!obj)return;clearTimeout(obj.timer);if(obj.recorder.state!=="inactive")try{obj.recorder.stop();}catch(e){}obj.stream.getTracks().forEach(function(t){t.stop();});if(P&&P.phase==="studio"&&$("recordStatus"))$("recordStatus").innerHTML=T("Saving recording…","儲存錄音中…");}
function saveRecording(){var saved=recordings[kid];if(!saved)return;var a=document.createElement("a"),ext=/mp4|aac/.test(saved.blob.type)?"m4a":/ogg/.test(saved.blob.type)?"ogg":"webm";a.href=saved.url;a.download="Piano-Pals-"+kid+"-"+Date.now()+"."+ext;document.body.appendChild(a);a.click();a.remove();}
function extra(mode){
 music(false);stopMission();P={phase:mode,busy:false,say:null};show("sPlay");$("playT").innerHTML=mode==="explore"?T("Free play","自由彈琴"):T("Rhythm lab","節奏練習");setProg(0);msg();kbMode({col:true,lab:true});
 if(mode==="explore"){prompt("Compare middle C and high C.","聽聽中央 C 和高音 C。",true);$("show").innerHTML='<div class="extra"><div class="big" style="--c:#ffd43b">♫</div><button class="cta" id="exploreDemo">'+T("Hear low and high","聽高低音")+'</button></div>';$("exploreDemo").onclick=function(){tone("C",0,.4);tone("c",.65,.4);glow(["C","c"]);later(function(){glow([]);},1300);};}
 else{P.pattern=kid==="milo"?[1,1,2,1]:kid==="lucas"?[1,1,2,.5,.5,1]:[1,.5,.5,1,2,1];P.beat=kid==="milo"?850:kid==="lucas"?700:600;P.hits=0;P.index=0;P.last=null;P.ready=false;rhythmDraw();}}
function explorePress(n){var en=n==="C"?"Middle C":n==="c"?"High C":label(n);msg(en,n==="C"?"中央 C":n==="c"?"高音 C":label(n));glow([n]);}
function rhythmDraw(){var p=P;prompt("Listen, then tap the rhythm","先聽，再彈節奏",true);$("show").innerHTML='<div class="extra"><div class="rhythmDots">'+p.pattern.map(function(d){return '<span class="rhythmBeat">'+d+' ♪</span>';}).join("")+'</div><button class="cta" id="rhDemo">'+T("Hear rhythm","聽節奏")+'</button></div>';
 $("rhDemo").onclick=function(){if(p.busy)return;p.busy=true;p.ready=false;p.index=0;p.hits=0;p.last=null;msg();hush();var t=0;p.pattern.forEach(function(d,i){later(function(){tone("C",0,.13,.35,.12);setProg((i+1)/p.pattern.length);rhythmPulse(i);noteTrail("C");},t);t+=d*p.beat;});later(function(){p.busy=false;p.ready=true;setProg(0);prompt("Copy the rhythm!","換你！彈節奏",true);},t+250);};}
function rhythmPulse(i){
 var dots=$("show").querySelectorAll(".rhythmBeat");
 dots.forEach((d,j)=>d.classList.toggle("beatLit",j===i));
 var dot=dots[i];if(dot&&dot.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches)dot.animate([{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"scale(1)"}],{duration:240,easing:"ease-out"});
}
function rhythmPress(n){var p=P;if(!p.ready)return;var now=Date.now();if(p.last!==null){var expected=p.pattern[p.index-1]*p.beat,err=Math.abs(now-p.last-expected);if(err<=Math.max(180,expected*(kid==="milo"?.55:.35)))p.hits++;}p.last=now;rhythmPulse(p.index);p.index++;setProg(p.index/p.pattern.length);if(p.index>=p.pattern.length){p.ready=false;var total=p.pattern.length-1,ok=p.hits>=Math.ceil(total*.6);if(ok)petDance();msg(ok?"Great rhythm!":"Try listening once more",ok?"節奏很棒！":"再聽一次");if(!TEST)try{KA.answer({q:"Rhythm",qid:"rhythm",given:p.hits+"/"+total,expected:total,correct:ok,tryNo:1,topic:"rhythm"});}catch(e){}say(ok?"Great rhythm!":"Try listening once more",ok?"節奏很棒！":"再聽一次");}}
function song(){var m=P.m;P.phase="song";$("metroPanel").hidden=false;P.notes=parse(SONGS[m.song]);if(kid==="milo"){var section=kd.sections&&kd.sections[m.id]||0;P.fullLength=P.notes.length;P.section=section;if(m.unit!==undefined){var measure=theoryUnits[m.unit].meter,end=section,sum=0;while(end<P.notes.length&&sum<measure)sum+=P.notes[end++].d;P.notes=P.notes.slice(section,end);}else P.notes=P.notes.slice(section,section+5);if(!P.notes.length){P.section=0;P.notes=parse(SONGS[m.song]).slice(0,5);}}P.k=0;P.miss=0;P.noteMiss=0;P.max=P.notes.length;
  if(kid==="milo")prompt("Follow the light!","跟著光彈琴！",true);
  else if(kid==="lucas")prompt("Play the letters.","照字母彈琴。",true);
  else prompt("Read the music. Count the beats.","看譜彈琴，數拍子。",true);
  drawSong();}
var BARRED=["hcb","mary","ode","twinkle","jingle","tiger","bee","clair"]; // songs whose bars line up exactly, so bar lines are drawn
function drawSong(){var ns=P.notes,k=P.k,per=8,st=Math.floor(k/per)*per,win=ns.slice(st,st+per).map(function(x){return x.n;});
  if(kid==="nora"){var barred=P.m.unit!==undefined||BARRED.indexOf(P.m.song)>=0,b0=ns.slice(0,st).reduce(function(t,x){return t+x.d;},0);$("show").innerHTML=staff(win,{now:k-st,done:k-st,gap:30,durations:ns.slice(st,st+per).map(function(x){return x.d;}),meter:barred?currentMeter():0,beat0:b0,timeSig:barred&&st===0});}
  else $("show").innerHTML='<div class="bub">'+win.map(function(n,i){return '<span class="'+(i<k-st?"done":i===k-st?"now":"")+'" style="--c:'+COL[n]+'">'+(kid==="milo"?"":label(n))+'</span>';}).join("")+'</div>';
  setProg(k/ns.length);if(ns[k]){var dur=ns[k].d;msg(dur===1?"One beat":dur===.5?"Half a beat":"Count "+dur+" beats",dur===1?"一拍":dur===.5?"半拍":"數 "+dur+" 拍");}
  if(P.m.unit!==undefined&&ns[k]){var meter=theoryUnits[P.m.unit].meter,elapsed=ns.slice(0,k).reduce(function(t,x){return t+x.d;},0),beat=1+Math.floor(elapsed%meter),d=ns[k].d;
 var values={"0.5":["Eighth","八分"],1:["Quarter","四分"],1.5:["Dotted quarter","附點四分"],2:["Half","二分"],3:["Dotted half","附點二分"],4:["Whole","全"]};
 var v=values[d];if(kid==="milo")msg("Play for "+d+" beats","彈 "+d+" 拍");else msg("Beat "+beat+" · "+v[0]+" note","第 "+beat+" 拍 · "+v[1]+"音符");}
  var cur=ns[k]&&ns[k].n;glow(cur&&(kid==="milo"||P.noteMiss>=(kid==="lucas"?1:2))?[cur]:[]);}
/* timing check: with the metronome on, each right note is also checked against the beat grid */
function timeNote(){var p=P;if(!metroOn||p.countingIn||kid==="milo"||p.gridT0==null)return;var now=performance.now(),iv=60000/beatTempo(),before=p.notes.slice(0,p.k).reduce(function(t,x){return t+x.d;},0);
 // the grid is the metronome's own clicks (as heard, after speaker delay); song starts on the click nearest the first note
 if(p.tStart==null){if(p.k!==0)return;p.tStart=p.gridT0+Math.round((now-p.gridT0)/iv)*iv;p.onTime=0;p.timed=0;}
 var err=Math.abs(now-(p.tStart+before*iv))/iv;p.timed++;if(err<=(kid==="nora"?.25:.35))p.onTime++;}
function songPress(n){if(!P.notes[P.k])return;var want=P.notes[P.k].n;
  if(n===want){timeNote();try{if(!TEST)KA.answer({q:P.m.en,qid:P.m.id+":"+((P.section||0)+P.k),given:n,expected:want,correct:true,tryNo:P.noteMiss+1,topic:"song note"});}catch(e){}P.k++;P.noteMiss=0;if(P.k>=P.notes.length){petDance();P.busy=true;glow([]);setProg(1);msg(kid==="milo"?"Great musical phrase!":"You played the whole song!",kid==="milo"?"很棒的小樂句！":"你彈完整首歌了！");KAKit.sfx("win");later(finish,900);return;}drawSong();return;}
  P.miss++;P.noteMiss++;try{if(!TEST)KA.answer({q:P.m.en,qid:P.m.id+":"+((P.section||0)+P.k),given:n,expected:want,correct:false,tryNo:P.noteMiss,topic:"song note"});}catch(e){}flash(n,"bad");drawSong();}

function playSong(key,onEnd){stopMission();var ns=parse(SONGS[key]),t=0,beat=0.42;ns.forEach(function(x){var tt=t;tone(x.n,tt,x.d*beat);schedule(function(){glow([x.n]);},tt*1000);t+=x.d*beat;});
  schedule(function(){glow([]);onEnd&&onEnd();},t*1000+200);}

