// Original short scores, in MIDI pitches. Zero denotes a rest.
var BATTLE_MUSIC={
  dojo:{tempo:96,bass:[45,45,48,48,43,43,40,40],lead:[69,0,72,74,0,72,67,0,64,0,67,69,72,0,67,0],voice:"triangle",drums:[0,8],kick:53},
  sanctum:{tempo:112,bass:[50,57,53,60,46,53,48,55],lead:[74,81,77,84,79,0,77,72,70,77,74,84,72,79,76,0],voice:"sine",drums:[0,10],kick:62,bells:true},
  hornflame:{tempo:112,bass:[33,33,36,31,33,36,38,40],lead:[69,0,0,72,74,0,76,0,72,0,0,74,79,0,76,74],voice:"sine",drums:[0,6,8,12],kick:52},
  golem:{tempo:84,bass:[31,31,30,31,27,27,29,30],lead:[55,0,62,0,58,0,0,54,55,0,63,0,62,0,54,0],voice:"triangle",drums:[0,3,8,11,14],kick:43},
  aurora:{tempo:142,bass:[38,38,41,36,34,34,36,37],lead:[74,77,81,84,82,79,77,73,74,77,81,86,84,82,77,73],voice:"triangle",drums:[0,4,6,8,12,14],kick:58,bells:true},
  thunder:{tempo:116,bass:[36,36,41,41,38,38,43,43],lead:[72,76,79,0,81,79,76,0,74,77,81,84,79,0,77,0],voice:"sine",drums:[0,8,12],kick:65}
};
function battleTheme(B,mode){
  if(!B||mode!=="play")return "";
  if(B.ph==="boss"&&B.boss){
    return B.solo?"thunder":B.boss.crystalBoss===1?"golem":B.boss.crystalBoss===2?"aurora":"hornflame";
  }
  return B.ph==="wave"||B.ph==="intro"?(B.level===2?"sanctum":"dojo"):"";
}
function bmNote(a,t,pitch,length,volume,type){
  var o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.value=440*Math.pow(2,(pitch-69)/12);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.012);
  g.gain.exponentialRampToValueAtTime(.001,t+length);
  o.connect(g);g.connect(bmOut(a));o.start(t);o.stop(t+length+.02);
}
function bmTick(){
  var B=S.bt,theme=battleTheme(B,S.mode),a=theme&&!S.muted?ctxA():null;
  if(!a||a.state==="suspended"||a.state==="closed"){bm.theme="";return;}
  var score=BATTLE_MUSIC[theme];
  if(bm.theme!==theme||bm.next<a.currentTime-.15){
    bm.theme=theme;bm.next=a.currentTime+.03;bm.step=0;
  }
  var boss=B.ph==="boss",sd=30/(score.tempo+(boss&&B.boss.angry?10:0));
  while(bm.next<a.currentTime+.10){
    var t=bm.next,i=bm.step%16,lead=score.lead[i],duck=B.blast?.48:1;
    if(i%2===0)bmNote(a,t,score.bass[i/2],sd*1.65,.12*duck,boss?"triangle":"sine");
    if(lead)bmNote(a,t,lead,sd*(score.bells?1.5:.75),.10*duck,score.voice);
    if(score.bells&&lead&&i%4===0)bmNote(a,t,lead+12,sd*.68,.032*duck,"sine");
    if(score.drums.includes(i))bmDrum(a,t,score.kick,(boss?.55:.20)*duck,.28);
    if(boss&&i%4===2)bmKa(a,t,.19*duck);
    if(theme==="aurora"&&i%2)bmShake(a,t,.09*duck);
    bm.step++;bm.next+=sd;
  }
}
function musBoss(){musicStart();}
function spSnd(k){if(S.muted)return;try{
  if(k==="fire"){snNoise(.45,300,2200,.35,"bandpass",2);snTone(140,45,.35,"sine",.5);snTone(500,200,.2,"sawtooth",.08);snTone(220,880,.3,"sawtooth",.07,.02);[.08,.15,.22,.3].forEach(function(d){snNoise(.05,4000,1500,.18,"highpass",1,d);});snTone(70,30,.55,"sine",.5,.05);}
  else if(k==="fireHit"){snNoise(.4,1800,150,.5,"lowpass",1);snTone(110,35,.4,"sine",.6);snTone(900,300,.12,"square",.07);}
  else if(k==="light"){snNoise(.14,3000,6000,.6,"highpass",1);snTone(2200,70,.3,"sawtooth",.22);snNoise(1.1,500,90,.5,"lowpass",1,.08);snTone(60,38,.9,"sine",.5,.08);snTone(110,55,1.3,"sawtooth",.1,.2);snNoise(.9,220,60,.35,"lowpass",1,.35);[.12,.2,.28].forEach(function(d){snTone(3200,900,.06,"square",.08,d);});}
  else if(k==="wind"){snNoise(.8,350,2600,.4,"bandpass",4);snNoise(.8,2600,300,.25,"bandpass",4,.3);snNoise(.6,1200,5000,.18,"bandpass",8,.1);snNoise(.6,5000,900,.16,"bandpass",8,.45);snTone(300,520,.9,"sine",.05);}
  else if(k==="shield"){snTone(660,990,.18,"triangle",.28);snTone(990,1480,.3,"triangle",.22,.1);snTone(1320,1320,.5,"sine",.1,.2);snTone(1760,1760,.4,"sine",.08,.3);snTone(2093,2093,.5,"sine",.06,.38);snTone(220,330,.7,"triangle",.1,.05);}
  else if(k==="block"){snTone(1200,1200,.35,"triangle",.4);snTone(1800,1800,.3,"sine",.2);snNoise(.12,4000,2000,.3,"highpass",1);}
  else if(k==="summon"){snTone(180,80,.4,"sawtooth",.22);snNoise(.35,700,180,.3,"lowpass",1,.04);snTone(660,990,.15,"triangle",.2,.2);snTone(880,1320,.2,"triangle",.2,.3);snTone(1320,1760,.25,"sine",.12,.4);}
  else if(k==="ice"){snTone(2000,3500,.15,"sine",.2);snTone(3000,4200,.3,"triangle",.15,.1);snNoise(.3,6000,3000,.2,"highpass",1);[0,.06,.12,.18,.24].forEach(function(d,i){snTone(3800+i*300,3200,.08,"sine",.1,d);});snTone(300,150,.4,"sine",.15);}
  else if(k==="meteor"){snNoise(.8,2500,200,.4,"bandpass",2);snTone(900,100,.7,"sawtooth",.2);snTone(60,30,.5,"sine",.3,.4);}
  else if(k==="quake"){snTone(50,25,1.2,"sine",.7);snNoise(1.2,300,60,.5,"lowpass",1);[.1,.3,.5,.7].forEach(function(d){snNoise(.12,600,100,.4,"lowpass",1,d);});}
  else if(k==="leaf"){[523,659,784,1047].forEach(function(f,i){snTone(f,f,.28,"triangle",.2,i*.09);});snTone(2093,2093,.5,"sine",.08,.35);}
  else if(k==="santa"){[0,.28,.56].forEach(function(d){snTone(190,150,.22,"sawtooth",.22,d);snTone(380,300,.22,"triangle",.1,d);});[0,.07,.14,.21,.28,.35,.42,.49,.56,.63].forEach(function(d,i){snTone(2400+(i%5)*180,2400+(i%5)*180,.18,"sine",.09,d);});}
  else if(k==="clank"){snTone(900,500,.08,"square",.2);snNoise(.08,3000,1500,.3,"highpass",1);}
  else if(k==="heal"){snTone(880,1175,.2,"triangle",.12);snTone(1175,1568,.2,"triangle",.1,.1);}
  else if(k==="crit"){snTone(880,1760,.25,"square",.15);snTone(1320,2640,.3,"triangle",.2,.08);}
}catch(e){}}
function animalSnd(n,v){if(S.muted)return;v=v||1;try{
  if(n==="tiger"){snTone(220,90,.6,"sawtooth",.3*v);snNoise(.6,900,200,.3*v,"lowpass",1);snTone(110,70,.7,"square",.12*v,.05);}
  else if(n==="lion"){snTone(150,60,.9,"sawtooth",.35*v);snNoise(.9,600,120,.3*v,"lowpass",1);snTone(70,45,1,"sine",.4*v);}
  else if(n==="wolf"){snTone(380,760,.5,"sine",.3*v);snTone(760,620,.7,"sine",.28*v,.45);snTone(760,1500,.5,"triangle",.08*v);}
  else if(n==="panda"){snTone(300,200,.18,"sawtooth",.25*v);snTone(280,180,.2,"sawtooth",.25*v,.22);snNoise(.3,500,200,.12*v,"lowpass",1);}
  else if(n==="eagle"){snTone(2600,1700,.35,"sawtooth",.18*v);snTone(3200,2000,.3,"square",.08*v,.05);snTone(2700,1600,.3,"sawtooth",.16*v,.4);}
  else if(n==="fox"){snTone(900,1500,.12,"square",.18*v);snTone(1200,2000,.1,"square",.15*v,.15);snTone(800,1300,.14,"square",.15*v,.3);}
  else if(n==="dragon"){snTone(130,60,.8,"sawtooth",.3*v);snNoise(.9,2500,300,.3*v,"bandpass",2);}
  else if(n==="bear"){snTone(120,80,.7,"sawtooth",.3*v);snNoise(.7,500,150,.3*v,"lowpass",1);}
  else if(n==="owl"){snTone(420,380,.3,"sine",.3*v);snTone(420,340,.4,"sine",.3*v,.4);}
  else if(n==="dolphin"){snTone(1800,3200,.1,"sine",.2*v);snTone(2800,1500,.12,"sine",.2*v,.14);snTone(2000,3400,.1,"sine",.18*v,.3);}
  else snTone(400,200,.3,"sawtooth",.2*v);
}catch(e){}}
function ring(x,y,c,r1,t,w){S.rings.push({x:x,y:y,c:c,r1:r1,t:t,t0:t,w:w||10});}
function fxp(x,y,c,n,sp,r,t,g){for(var i=0;i<n;i++){var a=Math.random()*6.283,v=sp*(.3+Math.random()*.7);S.parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:t*(.6+Math.random()*.4),c:c,r:r*(.5+Math.random()*.7),g:g||0,l:1});}}
function tint(c,a){S.tint={c:c,a:a};}
// Spell Battle art (storybook style, Gemini): black background, drawn additively so the black disappears
var SA={};["fire","lightning","wind","shield"].forEach(function(k){var i=new Image();i.src="assets/spell-"+k+".jpg";SA[k]=i;});
function sart(k,x,y,r,a,rot){var i=SA[k];if(!i||!i.complete||!i.naturalWidth)return;cx.save();cx.globalCompositeOperation="lighter";cx.globalAlpha=Math.max(0,Math.min(1,a));cx.translate(x,y);if(rot)cx.rotate(rot);cx.drawImage(i,-r,-r,r*2,r*2);cx.restore();}
var EN={},AN=[];[["bossW","boss-windup"],["bossK","boss-attack"],["minion","enemy-minion"],["shooter","enemy-shooter"],["boss","boss"],["bossA","boss-angry"],["bat","enemy-bat"],["slime","enemy-slime"],["ghost","enemy-ghost"],["knight","enemy-knight"],["bomber","enemy-bomber"],["healer","enemy-healer"],["santa","fx-santa"],["potion","fx-potion"]].forEach(function(a){var i=new Image();i.src="assets/"+a[1]+".webp";EN[a[0]]=i;});
var ANN=["tiger","wolf","panda","eagle","fox","lion","dragon","bear","owl","dolphin"];
ANN.forEach(function(n){var i=new Image();i.src="assets/animal-"+n+".webp";AN.push(i);});
["moth","crab","seed","golem","dragon"].forEach(function(k){
  var image=new Image();image.src="assets/sanctum-"+k+".png";EN["sanctum-"+k]=image;
});
function aok(i){return i&&i.complete&&i.naturalWidth>0;}
function aart(k,x,y,T,r0,r1,dy){if(!S.bt)return;(S.bt.art=S.bt.art||[]).push({k:k,x:x,y:y,t:T,T:T,r0:r0,r1:r1,dy:dy||0});}
var TAB_VOICE={wave1:"wave1.mp3",wave2:"wave2.mp3",wave3:"wave3.wav",
  c3:"c3.mp3",c2:"c2.mp3",c1:"c1.mp3",go:"go.mp3",back:"back.wav",closer:"closer.wav",
  warmCamera:"solo-warm-camera.wav",warmTap:"solo-warm-tap.wav"};
["fire","shield","light","wind","ice","meteor","quake","leaf"].forEach(function(k){TAB_VOICE[k]=TAB_VOICE["lesson-"+k]="mandarin-"+k+".mp3";});
var VC={},VKEYS=["fire","shield","light","wind","wave1","wave2","win","boss","shieldb","ns_slash","ns_jump","ns_kick","ns_up","ns_duck","stand","back","closer","locked","c3","c2","c1","go"];
function vstop(){for(var k in VC){try{VC[k].pause();}catch(e){}}}
function vload(){VKEYS.concat(Object.keys(TAB_VOICE)).forEach(function(k){if(!VC[k]){try{var a=new Audio("voice/"+(TAB_VOICE[k]||k+".mp3"));a.preload="auto";VC[k]=a;}catch(e){}}});}
var tabVoiceSequence=0;
function tabVoice(k){
  if(S.muted)return;
  var sequence=++tabVoiceSequence,failed=false;
  function fallback(){
    if(failed||sequence!==tabVoiceSequence||S.muted||S.mode!=="play")return;
    failed=true;sfx("ding");
  }
  try{
    vload();vstop();try{KAVoice.stop();}catch(e){}
    var audio=VC[k];if(!audio){fallback();return;}
    audio.onerror=fallback;audio.currentTime=0;
    var pending=audio.play();if(pending&&pending.catch)pending.catch(fallback);
  }catch(e){fallback();}
}
function sfx(n){if(!S.muted)try{KAKit.sfx(n);}catch(e){}}


var handMenu={last:0,id:"",dwell:0,x:null,y:null,screen:"",owner:null,side:-1,locked:false,lowered:0,busy:false,roundCamera:false,auto:true,request:0,loading:null,generation:0};
var MENU_HOLD=800, MENU_GRACE=260;
function handReset(){
  setHandTarget("");
  handMenu.last=0;handMenu.x=null;handMenu.y=null;handMenu.owner=null;handMenu.side=-1;
  $("handCursor").hidden=true;
}
function setHandTarget(id){
  if(handMenu.id===id)return;
  if(handMenu.id)$(handMenu.id).classList.remove("handTarget");
  handMenu.id=id;handMenu.dwell=0;
  if(id)$(id).classList.add("handTarget");
}
function handUI(){
  var menu=S.mode==="idle"||S.mode==="end", on=menu&&S.camOK;
  $("handToggle").hidden=!menu;
  $("handToggle").disabled=false;
  var label=handMenu.busy?"取消攝影機 · Cancel camera":on?"關攝影機 · Camera off":"✋ 手勢選單 · Hand controls";
  if($("handToggle").textContent!==label)$("handToggle").textContent=label;
  $("handHint").hidden=!on;
  if(!on||(handMenu.last&&performance.now()-handMenu.last>MENU_GRACE))handReset();
}
function menuPeople(raw){
  function seen(q,confidence){return q&&(q.visibility??1)>=confidence&&Number.isFinite(q.x)&&Number.isFinite(q.y);}
  return raw.flatMap(function(p){
    var l=p[11],r=p[12];
    if(!seen(l,.40)||!seen(r,.40))return [];
    var x=(l.x+r.x)/2,y=(l.y+r.y)/2,sw=Math.max(.045,Math.abs(l.x-r.x));
    var hips=[p[23],p[24]].filter(function(q){return seen(q,.45);});
    var torso=hips.length?hips.reduce(function(sum,q){return sum+q.y;},0)/hips.length-y:sw*1.55;
    torso=Math.max(.10,sw*.9,torso);
    return [{x:x,y:y,sw:sw,torso:torso,hands:[p[15],p[16]].map(function(q){
      return seen(q,.44)&&q.x>=0&&q.x<=1&&q.y>=0&&q.y<=1?q:null;
    })}];
  });
}
function menuButton(x,y){
  var allowed=S.mode==="end"?["again","nextStage","gameMenu","home","handToggle"]:["goOne","goBat","goThree","goSolo","handToggle","levelJump"];
  var best=null,nearest=Infinity;
  allowed.forEach(function(id){
    var b=$(id);
    if(!b||b.hidden||b.disabled)return;
    var r=b.getBoundingClientRect();
    if(!r.width||!r.height)return;
    var dx=Math.max(r.left-x,0,x-r.right),dy=Math.max(r.top-y,0,y-r.bottom),d=Math.hypot(dx,dy);
    var margin=Math.min(22,Math.max(12,Math.min(W,H)*.033));
    if(id===handMenu.id&&d<=margin+10){best=b;nearest=-1;return;}
    if(d<=margin&&d<nearest){best=b;nearest=d;}
  });
  return best;
}
