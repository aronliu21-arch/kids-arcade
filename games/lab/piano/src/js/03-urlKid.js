var urlKid=(new URLSearchParams(location.search).get("kid")||"").toLowerCase();
$("goBtn").onclick=function(){
  if($("sIntro").classList.contains("on")===false)return;
  NOTES.forEach(function(n,i){tone(n,i*0.07,0.3,0.25);});music(true);
  if(KIDN[urlKid])pickKid(urlKid);else show("sKids");
};
$("kids").onclick=function(e){var b=e.target.closest(".kid");if(b)pickKid(b.dataset.k);};
langLabel();
document.querySelectorAll(".langBtn").forEach(function(b){b.onclick=function(){LANG={both:"en",en:"zh",zh:"both"}[LANG];try{localStorage.setItem("ka-piano-lang",LANG);}catch(e){}langLabel();
  hush();if(LANG==="en")say("English voice","");else if(LANG==="zh")say("","中文");else say("English","中文");};});
$("voiceBtn").onclick=function(){if(LANG==="en"){say("Switch to Chinese or both to preview Chinese voices.","");return;}try{KAVoice.picker();}catch(e){}};
$("muteBtn").onclick=function(){KAKit.muted(!KAKit.muted());muteLabel();if(KAKit.muted())hush();music(!KAKit.muted());};
$("resetBtn").onclick=function(){KAKit.resetGate({kids:["nora","lucas","milo"],onReset:function(ks){ks.forEach(function(k){delete db.kids[k];});db.save();}});};
$("mapBack").onclick=function(){if(KIDN[urlKid]){show("sIntro");}else show("sKids");};

function pickKid(k,skipChooser){if(!KIDN[k])return;kid=k;kidd();try{if(!TEST)KA.setKid(k);}catch(e){}document.documentElement.style.setProperty("--k",KIDC[k]);if(skipChooser||PETS[kd.companion])map();else chooseCompanion(false);}
$("exploreBtn").innerHTML="<i class=art-piano></i> "+T("Free play","自由彈琴");$("rhythmBtn").innerHTML="<i class=art-drum></i> "+T("Rhythm lab","節奏練習");$("exploreBtn").onclick=function(){extra("explore");};$("rhythmBtn").onclick=function(){extra("rhythm");};
var libPage=0;function library(){document.body.classList.remove("concertMode");stopMission();music(!KAKit.muted());show("sLibrary");$("libTitle").innerHTML=(concertPick?T("Choose a concert song","選擇音樂會歌曲"):T("Song library","歌曲圖書館"));var filter=$("libUnit");if(!filter.options.length){filter.add(new Option("所有歌曲 · All songs",""));theoryUnits.forEach(function(u,i){filter.add(new Option(u.zh+" · "+u.en,String(i)));});filter.onchange=function(){libPage=0;library();};}var list=M.map(function(m,i){return {m:m,i:i};}).filter(function(x){return x.m.kind==="song"&&(filter.value===""||x.m.unit===Number(filter.value));}),pages=Math.ceil(list.length/6);libPage=Math.max(0,Math.min(libPage,pages-1));$("libPage").textContent=(libPage+1)+" / "+pages;$("libPrev").disabled=libPage===0;$("libNext").disabled=libPage===pages-1;$("libGrid").innerHTML=list.slice(libPage*6,libPage*6+6).map(function(x){return '<button class="ms" data-i="'+x.i+'"><span class="ic">'+x.m.ic+'</span>'+T(x.m.en,x.m.zh)+'<span class="st">'+(x.m.level||"★")+(kd.best[x.i<CORE?"practice-"+x.m.id:x.m.id]?" · "+kd.best[x.i<CORE?"practice-"+x.m.id:x.m.id]+"★":"")+'</span></button>';}).join("");} $("libraryBtn").innerHTML="<i class=art-notes></i> "+T("Songs","歌曲");$("libraryBtn").onclick=function(){concertPick=false;library();};$("libBack").onclick=map;$("libPrev").onclick=function(){libPage--;library();};$("libNext").onclick=function(){libPage++;library();};$("libGrid").onclick=function(e){var b=e.target.closest("[data-i]");if(b)start(+b.dataset.i,true);};
$("studioBtn").innerHTML="<i class=art-mic></i> "+T("Record","錄音");$("studioBtn").onclick=function(){studio();};

var concertPick=false;
function noteTrail(n){
 if(matchMedia("(prefers-reduced-motion: reduce)").matches||!KEYS[n])return;while(document.querySelectorAll(".noteTrail").length>=12)document.querySelector(".noteTrail").remove();
 var r=KEYS[n].getBoundingClientRect(),fx=document.createElement("span");
 fx.className="noteTrail";fx.textContent="♪";fx.style.left=(r.left+r.width/2)+"px";fx.style.top=(r.top+8)+"px";fx.style.color=COL[n]||"#966cba";document.body.append(fx);
 if(fx.animate){var an=fx.animate([{opacity:0,transform:"translate(-50%,0) scale(.7)"},{opacity:1,transform:"translate(-50%,-18px) scale(1)",offset:.25},{opacity:0,transform:"translate(-65%,-65px) scale(.85)"}],{duration:650,easing:"cubic-bezier(.2,.65,.3,1)"});an.onfinish=()=>fx.remove();an.oncancel=()=>fx.remove();}else fx.remove();
}
function audienceBeat(){
 if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 $("concertAudience").querySelectorAll(".audiencePet").forEach((pet,i)=>{if(!pet.animate||pet.getAnimations().length)return;pet.animate([{transform:"translateY(0) rotate(0)"},{transform:"translateY(-5px) rotate("+((i%2?1:-1)*4)+"deg)"},{transform:"translateY(0) rotate(0)"}],{duration:360,delay:i*28,easing:"ease-in-out"});});
}
function room(){
 stopMission();music(!KAKit.muted());show("sRoom");
 $("roomTitle").innerHTML=T("Music room","音樂房間");
 var count=new Set(Object.keys(kd.master||{}).filter(k=>kd.master[k]).map(k=>k.replace(/^practice-/,""))).size;
 var rewards=[["Ribbon","彩帶",1,"art-star"],["Little piano","小鋼琴",3,"art-piano"],["Golden bell","金鈴",6,"art-bell"],["Music trophy","音樂獎盃",10,"art-notes"]];
 $("roomPet").innerHTML=petArt(petFor(kid),"roomPortrait");
 $("roomCount").innerHTML=T(count+" songs or lessons mastered","已學會 "+count+" 首歌曲或課程");
 $("roomRewards").innerHTML=rewards.map((r,i)=>'<button class="roomItem" data-reward="'+i+'" '+(count<r[2]?'disabled':'')+' aria-pressed="'+(kd.roomReward===i)+'"><i class="'+r[3]+'"></i>'+T(r[0],r[1])+'<small>'+r[2]+' ★</small></button>').join("");
 $("roomDisplay").innerHTML=Number.isInteger(kd.roomReward)&&rewards[kd.roomReward]&&count>=rewards[kd.roomReward][2]?'<i class="'+rewards[kd.roomReward][3]+'"></i>':"";
 $("roomRewards").onclick=function(e){var b=e.target.closest("[data-reward]");if(!b||b.disabled)return;kd.roomReward=+b.dataset.reward;db.save();room();};
}
function composer(){
 stopMission();music(false);P={phase:"compose",busy:false,melody:Array.isArray(kd.melody)?kd.melody.filter(n=>NOTES.includes(n)).slice(0,16):[]};show("sPlay");$("metroPanel").hidden=true;$("playT").innerHTML=T("Little composer","小小作曲家");kbMode({col:true,lab:true});prompt("Make your own music!","創作自己的音樂！",true);composeDraw();
}
function composeDraw(){
 var p=P;
 $("show").innerHTML='<div class="composePanel"><div class="composeNotes">'+p.melody.map(n=>'<span style="--note:'+COL[n]+'">'+label(n)+'</span>').join("")+'</div><div class="row"><button id="composeHear">'+T("Listen","聽一聽")+'</button><button id="composeUndo">'+T("Undo","復原")+'</button><button id="composeClear">'+T("Clear","清空")+'</button></div></div>';
 setProg(p.melody.length/16);$("composeHear").disabled=!p.melody.length;$("composeUndo").disabled=!p.melody.length;$("composeClear").disabled=!p.melody.length;
 function saveMelody(){kd.melody=p.melody.slice();db.save();composeDraw();}
 $("composeUndo").onclick=function(){if(!p.busy){p.melody.pop();saveMelody();}};
 $("composeClear").onclick=function(){if(!p.busy){p.melody=[];saveMelody();}};
 $("composeHear").onclick=function(){if(p.busy)return;p.busy=true;hush();p.melody.forEach((n,i)=>later(()=>{tone(n,0,.28,.45,.1);glow([n]);noteTrail(n);},i*420));later(()=>{p.busy=false;glow([]);petDance();},p.melody.length*420);};
}

var metroTimer=null,metroBeat=0,metroNext=0,metroOn=false,metroRequest=0;
function beatTempo(){return Number($("metroSpeed").value)||80;}
function currentMeter(){if(!P||!P.m)return 4;if(P.m.unit!==undefined)return theoryUnits[P.m.unit].meter;return ["birthday","grace","lullaby"].includes(P.m.song)?3:4;}
function ensureBeatAudio(){
 try{if(KAKit.muted()){KAKit.muted(false);muteLabel();}var ac=KAKit.ac();if(!ac)return Promise.resolve(false);if(ac.state==="running")return Promise.resolve(true);return Promise.race([ac.resume().then(()=>ac.state==="running",()=>false),new Promise(resolve=>setTimeout(()=>resolve(false),1500))]);}catch(e){return Promise.resolve(false);}
}
function clickBeat(strong,delay){
 try{if(KAKit.muted())return;var ac=KAKit.ac();if(!ac)return;var t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();o.type="triangle";o.frequency.value=strong?1050:700;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(strong?.55:.4,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.115);o.connect(g);g.connect(ac.destination);audioNodes.add(o);o.onended=function(){audioNodes.delete(o);};o.start(t);o.stop(t+.12);}catch(e){}
}
function stopMetro(){
 metroRequest++;clearTimeout(metroTimer);metroTimer=null;metroOn=false;metroBeat=0;
 $("metroToggle").setAttribute("aria-pressed","false");$("metroLights").replaceChildren();
 if(P&&P.countingIn){P.countingIn=false;P.busy=false;}
}
function beatLights(where,count,active){
 var el=$(where);el.innerHTML=Array.from({length:count},(_,i)=>'<span class="beatLamp'+(i===active?' active':'')+(i===0?' strong':'')+'">'+(i+1)+'</span>').join("");
}
async function startMetro(){
 stopMetro();if(!P||P.phase!=="song"||P.busy)return;P.tStart=null;P.onTime=0;P.timed=0;
 var session=P,request=metroRequest;var audible=await ensureBeatAudio();if(request!==metroRequest||P!==session||session.phase!=="song")return;if(!audible){msg("Sound unavailable. Tap metronome again.","聲音無法播放，再點節拍器。");return;}var meter=currentMeter(),interval=60000/beatTempo();metroOn=true;metroBeat=0;
 $("metroToggle").setAttribute("aria-pressed","true");
 if($("metroCountIn").checked){session.countingIn=true;session.busy=true;}
 metroNext=performance.now();session.gridT0=metroNext+((KAKit.ac()&&((KAKit.ac().outputLatency||0)+(KAKit.ac().baseLatency||0)))||0)*1000;
 function tick(){
  if(!metroOn||P!==session||session.phase!=="song"){stopMetro();return;}
  var count=metroBeat%meter;
  if(session.countingIn&&metroBeat>=meter){session.countingIn=false;session.busy=false;if(session.k===0){session.tStart=session.gridT0+metroBeat*interval;session.onTime=0;session.timed=0;}}
  beatLights("metroLights",meter,count);clickBeat(count===0);if(session.countingIn)msg("Ready "+(count+1),"準備 "+(count+1));else if(metroBeat===meter&&$("metroCountIn").checked)drawSong();
  if(count===0)petDance();
  metroBeat++;metroNext+=interval;
  if(metroNext<performance.now())metroNext=performance.now()+interval;
  metroTimer=setTimeout(tick,Math.max(0,metroNext-performance.now()));
 }
 tick();
}
function beatLesson(){
 stopMission();music(false);show("sBeat");$("beatTitle").innerHTML=T("Beat adventure","拍子探險");
 var lessons=[
 {en:"Heartbeat",zh:"心跳",text:["A beat is a steady pulse. Tap when the light arrives.","拍子像心跳，燈亮時拍一下。"],meter:4,pattern:[1,1,1,1],bpm:80},
 {en:"March",zh:"行進",text:["ONE, two. The first beat is stronger.","一、二，第一拍比較強。"],meter:2,pattern:[1,1,1,1],bpm:80},
 {en:"Waltz",zh:"圓舞曲",text:["ONE, two, three. Sway with three beats.","一、二、三，跟著三拍搖一搖。"],meter:3,pattern:[1,1,1,1,1,1],bpm:90},
 {en:"Long sounds",zh:"長音",text:["One note lasts two beats. Tap on one and three.","二分音符唱兩拍，在第一、第三拍彈。"],meter:4,pattern:[2,2],bpm:75},
 {en:"Quick notes",zh:"短音",text:["Two eighth notes fit in one beat. Tap twice in one beat.","兩個八分音符是一拍，一拍彈兩下。"],meter:4,pattern:[.5,.5,1,.5,.5,1],bpm:70},
 {en:"Quiet beats",zh:"休止符",text:["A rest is quiet. Tap twice, then wait two beats.","休止符沒有聲音，彈兩下，再等兩拍。"],meter:4,pattern:[1,1,2],rest:2,bpm:75}
 ];
 var order=kid==="milo"?[0,1]:kid==="lucas"?[0,1,2,3,5]:[0,1,2,3,4,5];
 var step=0,session=P={phase:"beatLesson",busy:false},run=0,targets=[],hits=new Set(),startAt=0,interval=0,extraTaps=0,mode="idle";
 $("beatPet").innerHTML=petArt(petFor(kid),"roomPortrait");
 function item(){return lessons[order[step]];}
 function status(en,zh){$("beatStatus").innerHTML=T(en,zh);}
 function reset(){
  run++;mode="idle";session.busy=false;targets=[];hits=new Set();extraTaps=0;
  var x=item();$("beatWords").innerHTML=T(x.text[0],x.text[1]);$("beatPart").innerHTML=T(x.en,x.zh)+" · "+(step+1)+" / "+order.length;
  $("beatMeter").textContent=x.meter+"/4 · "+x.bpm+" BPM";
  $("beatDemo").hidden=true;$("beatDemo").innerHTML=T("Hear again","再聽一次");$("beatListen").innerHTML=T("Listen","聽一聽");$("beatTap").innerHTML=T("Tap here","拍這裡");$("beatNext").innerHTML=step===order.length-1?T("Finish","完成"):T("Next","下一步");
  $("beatTap").disabled=true;$("beatNext").disabled=true;$("beatListen").disabled=false;
  beatLights("lessonLights",x.meter,-1);
  $("beatTrack").innerHTML=x.pattern.map((d,i)=>'<div class="beatTile'+(x.rest===i?' rest':'')+'" style="flex:'+d+'"><span>'+noteGlyph(d,x.rest===i)+'</span><small>'+d+'</small></div>').join("");
  status("Listen first, then play along.","先聽，再跟著拍。");say(x.text[0],x.text[1]);
 }
 function pulse(index){
  beatLights("lessonLights",item().meter,index%item().meter);
  var pet=$("beatPet").firstElementChild;if(pet&&pet.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches)pet.animate([{transform:"translateY(0)"},{transform:"translateY(-9px) rotate("+(index%2?5:-5)+"deg)",offset:.35},{transform:"translateY(0)"}],{duration:Math.min(300,interval*.55),easing:"cubic-bezier(.2,.7,.3,1)"});
 }
 function tile(i,cls){var t=$("beatTrack").children[i];if(t)t.classList.add(cls);}
 function clearTiles(){Array.from($("beatTrack").children).forEach(t=>t.classList.remove("playing","hit","miss"));}
 // practice plays the bar twice (more taps = random tapping can't pass by luck); e.i is unique, e.t is the tile
 function events(x,reps){var out=[],offset=0;for(var r=0;r<reps;r++)x.pattern.forEach((d,t)=>{out.push({offset,d,i:out.length,t,bar:r,rest:x.rest===t});offset+=d;});return out;}
 var reps=1,tol=.3,errSum=0,errSigned=0;
 function scheduleRun(practice){
  if(P!==session)return;var token=++run,x=item();reps=practice?2:1;var list=events(x,reps),total=list.reduce((a,e)=>a+e.d,0);errSum=0;errSigned=0;
  interval=60000/x.bpm;mode=practice?"practice":"demo";clearTiles();hits=new Set();extraTaps=0;
  var lead=practice?x.meter:0;startAt=performance.now()+120+lead*interval;
  targets=list.filter(t=>!t.rest);
  function at(delay,fn){later(()=>{if(run===token&&P===session)fn();},Math.max(0,delay));}
  for(let b=0;b<lead+total;b++){
   let offset=120+b*interval;clickBeat(b%x.meter===0,offset/1000);
   at(offset,()=>{pulse(b);if(practice&&b<lead)status("Ready… "+(b+1),"準備… "+(b+1));else if(practice)status("Tap with the lights!","跟著亮燈拍！");});
  }
  list.forEach(e=>{
   let offset=120+(lead+e.offset)*interval;
   if(!practice&&!e.rest)tone("C",offset/1000,e.d*interval/1000*.75,.25,.04);
   at(offset,()=>{if(e.t===0&&e.bar>0)clearTiles();Array.from($("beatTrack").children).forEach(t=>t.classList.remove("playing"));tile(e.t,"playing");});
  });
  if(practice)at(120+lead*interval-interval*.25,()=>{$("beatTap").disabled=false;});
  at(120+(lead+total)*interval+interval*.3,()=>{
   beatLights("lessonLights",x.meter,-1);$("beatTap").disabled=true;session.busy=false;
   if(!practice){mode="ready";$("beatDemo").hidden=false;$("beatDemo").disabled=false;$("beatListen").innerHTML=T("Play together","一起拍");$("beatListen").disabled=false;status("Now follow the beat.","換你，跟著拍子！");return;}
   mode="result";$("beatDemo").hidden=false;$("beatDemo").disabled=false;$("beatListen").innerHTML=T("Try again","再玩一次");$("beatListen").disabled=false;
   targets.forEach(e=>{if(e.bar===reps-1&&!hits.has(e.i))tile(e.t,"miss");});
   var need=Math.ceil(targets.length*(kid==="milo"?.6:.75)),allow=kid==="milo"?2:1,meanErr=hits.size?errSum/hits.size:1,
    tooMany=extraTaps>allow,few=hits.size<need,loose=kid!=="milo"&&meanErr>tol*.65,passed=!tooMany&&!few&&!loose,score=" "+hits.size+"/"+targets.length;
   $("beatNext").disabled=false;
   if(passed){status("Great rhythm!"+score,"節奏很棒！"+score);say("Great rhythm!","節奏很棒！");}
   else if(tooMany){status("Extra taps! Tap only when a light turns on."+score,"多拍了！燈亮時才拍。"+score);say("Tap only when a light turns on.","燈亮時才拍。");}
   else if(few){status("Some beats were missed. Listen, then try again."+score,"漏掉幾拍，再聽一次試試看。"+score);say("Some beats were missed. Try again.","漏掉幾拍，再試試看。");}
   else if(errSigned/hits.size<-tol*.3){status("A little early! Wait for the light."+score,"有點太早！等燈亮再拍。"+score);say("A little early!","有點太早！");}
   else if(errSigned/hits.size>tol*.3){status("A little late! Tap right on the light."+score,"有點太晚！燈一亮就拍。"+score);say("A little late!","有點太晚！");}
   else{status("Close! Tap right on the light."+score,"差一點！燈一亮就拍。"+score);say("Close! Tap right on the light.","差一點！燈一亮就拍。");}
   if(passed)petDance("beatPet");
   if(!TEST)try{KA.answer({q:x.en,qid:"beat-"+order[step],given:hits.size+"/"+targets.length,expected:targets.length,correct:passed,tryNo:1,topic:"beat timing"});}catch(e){}
  });
 }
 $("beatListen").onclick=async function(){
  if(session.busy)return;var practice=mode==="ready"||mode==="result";hush();session.busy=true;$("beatDemo").disabled=true;$("beatListen").disabled=true;$("beatNext").disabled=true;
  var audible=await ensureBeatAudio();if(P!==session)return;
  if(!audible){session.busy=false;$("beatDemo").disabled=false;$("beatListen").disabled=false;status("Sound unavailable. Tap again.","聲音無法播放，再點一次。");return;}scheduleRun(practice);
 };
 $("beatDemo").onclick=function(){if(session.busy)return;mode="idle";$("beatListen").click();};
 function beatTap(ev){
  if(mode!=="practice"||$("beatTap").disabled)return;
  // judge the moment the finger lands (pointerdown), minus the speaker delay (Bluetooth can add 0.1-0.3 s)
  var lat=0;try{var ac=KAKit.ac();lat=Math.min(300,((ac.outputLatency||0)+(ac.baseLatency||0))*1000);}catch(e){}
  var when=ev&&ev.timeStamp>0&&Math.abs(ev.timeStamp-performance.now())<1000?ev.timeStamp:performance.now();
  var elapsed=(when-lat-startAt)/interval;tol=kid==="milo"?.4:kid==="lucas"?.3:.25;
  var nearest=targets.filter(e=>!hits.has(e.i)&&Math.abs(e.offset-elapsed)<=tol).sort((a,b)=>Math.abs(a.offset-elapsed)-Math.abs(b.offset-elapsed))[0];
  if(nearest){hits.add(nearest.i);errSum+=Math.abs(nearest.offset-elapsed);errSigned+=elapsed-nearest.offset;tile(nearest.t,"hit");tone("E",0,.12,.26,.06);}else{extraTaps++;var b=$("beatTap");b.classList.remove("oops");void b.offsetWidth;b.classList.add("oops");}
 }
 $("beatTap").onpointerdown=function(e){e.preventDefault();beatTap(e);};
 $("beatTap").onclick=function(e){if(e.detail===0)beatTap(e);}; // keyboard Enter/Space
 $("beatNext").onclick=function(){if(mode!=="result")return;if(++step<order.length)reset();else{kd.beatLessonDone=true;db.save();mode="done";$("beatPart").innerHTML=T("Beat adventure complete!","拍子探險完成！");status("You can count the beat in a song.","你可以跟著歌曲數拍子了！");$("beatTrack").replaceChildren();$("beatListen").disabled=true;$("beatDemo").hidden=true;$("beatNext").innerHTML=T("Map","地圖");$("beatNext").onclick=map;petDance("beatPet");}};
 reset();
}


/* small SVG note and rest shapes (music-symbol fonts are missing on some devices) */
function noteGlyph(d,rest){var h='<svg viewBox="0 0 26 40" aria-hidden="true" class="glyph">';
 if(rest)h+=d>=2?'<path d="M1 24h24" stroke="currentColor" stroke-width="1.6"/><rect x="7" y="17" width="12" height="7" fill="currentColor"/>':'<path d="M11 6l6 8-5 6 6 8c-5-2-8 0-5 6-6-4-4-9 1-8l-6-8 5-6z" fill="currentColor"/>';
 else{h+='<ellipse cx="10" cy="31" rx="6.5" ry="4.6" transform="rotate(-20 10 31)" fill="'+(d>=2?'none':'currentColor')+'" stroke="currentColor" stroke-width="2"/><path d="M16 30V5" stroke="currentColor" stroke-width="2"/>';if(d<1)h+='<path d="M16 5q9 6 5 15" fill="none" stroke="currentColor" stroke-width="2.4"/>';}
 return h+'</svg>';}
