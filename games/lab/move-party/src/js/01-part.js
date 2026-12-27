
"use strict";
var $=function(i){return document.getElementById(i)};
var cv=$("cv"),cx=cv.getContext("2d"),vid=$("vid");
if(!cx.roundRect){CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h);};}
var W=0,H=0,DPR=1,DT=.016;
var ENV={stars:[],bamb:[],pet:[],lan:[]};
function rng(seed){return function(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};}
function resize(){DPR=Math.min(window.devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);envInit();}

var MP_VER="0.10.14";
var MP_URL="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@"+MP_VER;
var MODEL="https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
var ROUND=60;
var COLORS=["#845ef7","#ff922b","#51cf66","#22b8cf","#ff6b9d"];
var KINDS={
  hand:{icon:"✋",lm:[15,16,17,18,19,20],color:"#4dabf7"},
  bomb:{icon:"💣",lm:[0,7,8,15,16,17,18,19,20,25,26],color:"#343a40"},
  head:{icon:"🙂",lm:[0,7,8],color:"#ff8787"},
  knee:{icon:"🦵",lm:[25,26],color:"#ffd43b"}
};
var ACTS={
  slash:{en:"SLASH",zh:[["揮","ㄏㄨㄟ"]],icon:"⚔️"},
  jump:{en:"JUMP",zh:[["跳","ㄊㄧㄠˋ"]],icon:"🦘"},
  kick:{en:"KICK",zh:[["踢","ㄊㄧ"]],icon:"🦵"},
  up:{en:"HANDS UP",zh:[["舉","ㄐㄩˇ"],["手","ㄕㄡˇ"]],icon:"🙌"},
  duck:{en:"DUCK",zh:[["蹲","ㄉㄨㄣ"]],icon:"🦆"}
};
var SCENES=["🌙 Moonlit Dojo 月光道場","🎋 Bamboo Forest 竹林","❄️ Snow Mountain 雪山"];
var PAL=[{top:"#1c2150",bot:"#0b0e24",moon:"#fff3bf",far:"#141845",gnd:"#17142e"},{top:"#0d3b2e",bot:"#04130d",moon:"#e9fac8",far:"#0a2a1f",gnd:"#10200f"},{top:"#243b63",bot:"#0a1426",moon:"#f1f3f5",far:"#2b3f66",gnd:"#1b2437"}];

var S={hold:0,mode:"idle",score:0,left:ROUND,bubbles:[],parts:[],rings:[],tint:null,calls:[],pops:0,players:[],ptr:null,camOK:false,muted:false,spawnT:0,lastVT:-1,lastDetT:0,
  seg:true,maskC:[],maskD:[],base:[],bt:null,kind:"party",slotMap:[],scene:0,flash:0,shake:0,bgCam:false,test:/[?&]test/.test(location.search),
  says:{state:"idle",act:"",t:0,next:7,done:{},last:""}};
try{S.bgCam=localStorage.getItem("mp.bgcam")==="1";}catch(e){}
var T={frames:0,withP:0,detMs:0,detN:0,fpsMin:999,fpsSum:0,fpsN:0,maxPl:0,plSum:0,pops:{hand:0,head:0,knee:0},bombs:0,errs:[],delegate:"-",camRes:"-",modelS:"-",mode:"mouse",body:{hand:0,head:0,knee:0},
  act:{slash:0,jump:0,kick:0,up:0,duck:0},says:{asked:0,hit:0},segMs:0,segN:0,stopped:0};
var landmarker=null,fps=0,fpsN=0,fpsT=performance.now();
resize();addEventListener("resize",resize);

function say(t){var m=$("msg");m.textContent=t;m.style.opacity=1;clearTimeout(say.t);say.t=setTimeout(function(){m.style.opacity=0},1100);}
function status(t){$("status").textContent=t||"";}
function zyIn(z){var m=/^(.*?)([\u02CA\u02C7\u02CB\u02D9])$/.exec(z);return m?'<span class="zl">'+m[1]+'</span><span class="zt">'+m[2]+'</span>':'<span class="zl">'+z+'</span>';}
function zhHTML(a){return a.map(function(c){return '<span class="zh">'+c[0]+'<span class="zy">'+zyIn(c[1])+'</span></span>';}).join("");}
document.querySelectorAll(".zy").forEach(function(e){if(!e.querySelector(".zl"))e.innerHTML=zyIn(e.textContent);});

// ---------- test report (tap Copy, paste into chat so Claude can read how a test went) ----------
function devShort(){var u=navigator.userAgent,d=/iPhone/.test(u)?"iPhone":/iPad/.test(u)?"iPad":/Macintosh/.test(u)?(navigator.maxTouchPoints>1?"iPad":"Mac"):/Android/.test(u)?"Android":"Other";
  var b=/CriOS|Chrome/.test(u)?"Chrome":/Safari/.test(u)?"Safari":"Browser";return d+" "+b+" "+innerWidth+"x"+innerHeight+" dpr"+(window.devicePixelRatio||1);}
function pct(a,b){return b?Math.round(100*a/b)+"%":"-";}
function buildReport(){
  var d=new Date(),pad=function(n){return(n<10?"0":"")+n;},ts=d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())+" "+pad(d.getHours())+":"+pad(d.getMinutes());
  var L=["MovePartyTest v"+$("kaVer").dataset.v+" "+ts,"Device: "+devShort(),
   "Mode: "+T.mode+(T.mode==="camera"?" "+T.camRes+(window.KACam?" now "+KACam.info.size+" ("+KACam.info.why+")":"")+" "+T.delegate+" model "+T.modelS+" | body mask "+(S.seg?(T.segN?"on "+Math.round(T.segMs/T.segN)+"ms":"on (no samples)"):"OFF"):""),
   "Round: "+(T.stopped?"stopped early | ":"")+"score "+S.score];
  if(T.kind==="battle"){
    var b=T.bt, boss=S.bt&&S.bt.boss;
    L.push((S.bt.solo?"Milo Solo":S.bt.sl.length+"P Level "+S.bt.level)+" | Battle: "+b.res+" | reached "+b.reach+" | kills "+b.kills+" | crits "+b.crits+" | tutorial "+b.tut+(boss?" | boss HP "+Math.max(0,boss.hp)+"/"+boss.hpMax:""));
    L.push("Casts Players: fire "+b.casts.join("/")+" | lightning "+b.castsL.join("/")+" | wind "+b.castsW.join("/")+" | summon "+b.castsS.join("/")+" | ice "+b.nc.ice.join("/")+" | meteor "+b.nc.meteor.join("/")+" | quake "+b.nc.quake.join("/")+" | heal "+b.nc.leaf.join("/")+" | Santa "+b.santas+" team");
    L.push("Defense Players: hits "+b.hits.join("/")+" | blocks "+b.blocksByPlayer.join("/")+" | shield seconds "+b.shS.map(function(x){return Math.round(x);}).join("/")+" | heal at full hearts "+b.healFull.join("/")+" | revives "+b.rev+" team ("+(b.revPose||0)+" pose) | charged "+b.chg.join("/"));
    if(T.mode==="camera")L.push("Pose frames Players: fire "+b.fireF.join("/")+" | shield "+b.shF.join("/")+" | lightning "+b.lightF.join("/")+" | wind "+b.windF.join("/")+" | summon "+b.sumF.join("/")+" | ice "+b.nf.ice.join("/")+" | meteor "+b.nf.meteor.join("/")+" | quake "+b.nf.quake.join("/")+" | heal "+b.nf.leaf.join("/")+" | revive "+(b.revFrames||0)+" ("+T.frames+" tracked frames)");
  }
  if(T.bt&&T.bt.impacts&&T.bt.impacts.length)L.push("Recent damage: "+T.bt.impacts.join(", "));
  if(T.kind==="battle")L.push("Boss blast Players: hits "+T.bt.bossBlastHits.join("/")+" | blocks "+T.bt.bossBlastBlocks.join("/")+" | wave and boss seconds "+T.bt.phaseSecs.map(Math.round).join("/"));
  if(T.mode==="camera")L.push("Tracking: fps avg "+(T.fpsN?Math.round(T.fpsSum/T.fpsN):"-")+" min "+(T.fpsMin===999?"-":T.fpsMin)+" | detect "+(T.detN?Math.round(T.detMs/T.detN):"-")+"ms | players avg "+(T.frames?(T.plSum/T.frames).toFixed(1):"-")+" max "+T.maxPl+" | someone seen "+pct(T.withP,T.frames)+" | player1 hands/head/knees seen "+pct(T.body.hand,T.frames)+"/"+pct(T.body.head,T.frames)+"/"+pct(T.body.knee,T.frames));
  L.push("Camera: "+(T.camInfo||"?")+" | stream size changes "+(T.camRz||0)+" (now "+(vid.videoWidth||0)+"x"+(vid.videoHeight||0)+")");L.push("Errors: "+(T.errs.length?T.errs.join("; "):"none"));return L.join("\n");
}
function uploadRoundReport(){
  if(!window.KA||!KA.spellBattleReport||!S.bt)return;
  var b=T.bt, battle=S.bt, boss=battle.boss;
  KA.spellBattleReport({
    schema:1, version:$("kaVer").dataset.v, mode:T.mode, solo:!!battle.solo, tutorial:b.tut, level:battle.level, players:battle.sl.length, bossForm:battle.boss?.crystalBoss||battle.bossEntry?.form||null,
    outcome:T.stopped?"stopped":b.res, reached:b.reach, score:S.score, kills:b.kills,
    roundSeconds:Math.round((performance.now()-T.roundStarted)/1000),
    phaseSeconds:b.phaseSecs.map(Math.round), bossHP:boss?[Math.max(0,boss.hp),boss.hpMax]:null,
    comboMax:battle.comboMax, goals:battle.goalsN, synergies:b.synergies, criticalHits:b.crits,
    casts:{fire:b.casts,lightning:b.castsL,wind:b.castsW,summon:b.castsS,ice:b.nc.ice,meteor:b.nc.meteor,quake:b.nc.quake,heal:b.nc.leaf,santa:b.santas},
    charged:b.chg, hits:b.hits, blocks:b.blocksByPlayer,
    shieldSeconds:b.shS.map(Math.round), bossBlastHits:b.bossBlastHits, bossBlastBlocks:b.bossBlastBlocks,
    healFull:b.healFull, revives:b.rev,
    tracked:b.tracked, frames:T.frames, poseFrames:{fire:b.fireF,shield:b.shF,lightning:b.lightF,wind:b.windF,summon:b.sumF,ice:b.nf.ice,meteor:b.nf.meteor,quake:b.nf.quake,heal:b.nf.leaf},
    fps:T.fpsN?Math.round(T.fpsSum/T.fpsN):null, fpsMin:T.fpsN?T.fpsMin:null,
    viewport:[W,H], cameraSize:T.mode==="camera"?[vid.videoWidth,vid.videoHeight]:null,
    detectMs:T.detN?Math.round(T.detMs/T.detN):null, errorCount:T.errs.length
  });
}
function saveReport(r){try{var a=JSON.parse(localStorage.getItem("mp.reports")||"[]");a.push(r);localStorage.setItem("mp.reports",JSON.stringify(a.slice(-10)));}catch(e){}}
function copyReport(btn,txt){
  txt=txt||buildReport();var done=function(){var o=btn.textContent;btn.textContent="✅ Copied! 已複製";setTimeout(function(){btn.textContent=o;},1800);};
  try{navigator.clipboard.writeText(txt).then(done,fb);}catch(e){fb();}
  function fb(){var t=document.createElement("textarea");t.value=txt;document.body.appendChild(t);t.select();try{document.execCommand("copy");}catch(e){}t.remove();done();}
}

// ---------- music (tiny synth loop, starts on the first tap) ----------
function ctxA(){try{return KAKit.ac();}catch(e){return null;}}
function tone(f,d,type,v){var a=ctxA();if(!a||S.muted)return;var o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d);}
function musicStart(){if(!bm.tm)bm.tm=setInterval(bmTick,35);}
// ----- v3.2 spell sounds + effects -----
function nz(a,d){var n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),o=b.getChannelData(0);for(var i=0;i<n;i++)o[i]=Math.random()*2-1;return b;}
function snNoise(d,f0,f1,v,type,q,dl){var a=ctxA();if(!a||S.muted)return;var t=a.currentTime+(dl||0),src=a.createBufferSource();src.buffer=nz(a,d);var f=a.createBiquadFilter();f.type=type;f.Q.value=q||1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);var g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.04,d/3));g.gain.exponentialRampToValueAtTime(0.0001,t+d);src.connect(f);f.connect(g);g.connect(a.destination);src.start(t);}
function snTone(f0,f1,d,type,v,dl){var a=ctxA();if(!a||S.muted)return;var t=a.currentTime+(dl||0),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02);}
// ---------- boss music A: taiko + minor-pentatonic flute (Web Audio, no files) ----------
var bm={tm:null,next:0,step:0,g:null,theme:""};
function bmOut(a){if(!bm.g||bm.g.context!==a){bm.g=a.createGain();bm.g.gain.value=.55;bm.g.connect(a.destination);}return bm.g;}
function bmDrum(a,t,f,v,len){len=len||.36;var o=a.createOscillator(),g=a.createGain();o.type="sine";o.frequency.setValueAtTime(f*2.3,t);o.frequency.exponentialRampToValueAtTime(f,t+.09);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(bmOut(a));o.start(t);o.stop(t+len+.02);
  var n=a.createBufferSource();n.buffer=nz(a,.08);var fl=a.createBiquadFilter();fl.type="lowpass";fl.frequency.value=1000;var g2=a.createGain();g2.gain.setValueAtTime(v*.45,t);g2.gain.exponentialRampToValueAtTime(.001,t+.07);n.connect(fl);fl.connect(g2);g2.connect(bmOut(a));n.start(t);}
function bmKa(a,t,v){var n=a.createBufferSource();n.buffer=nz(a,.06);var fl=a.createBiquadFilter();fl.type="bandpass";fl.frequency.value=2200;fl.Q.value=1.2;var g=a.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);n.connect(fl);fl.connect(g);g.connect(bmOut(a));n.start(t);}
function bmShake(a,t,v){var n=a.createBufferSource();n.buffer=nz(a,.04);var fl=a.createBiquadFilter();fl.type="highpass";fl.frequency.value=6000;var g=a.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.035);n.connect(fl);fl.connect(g);g.connect(bmOut(a));n.start(t);}
function bmGong(a,t){[[98,.22],[147,.14],[196.8,.12],[261,.08],[392.5,.05]].forEach(function(p){var o=a.createOscillator(),g=a.createGain();o.type="sine";o.frequency.value=p[0];g.gain.setValueAtTime(0.001,t);g.gain.linearRampToValueAtTime(p[1],t+.02);g.gain.exponentialRampToValueAtTime(.001,t+2.4);o.connect(g);g.connect(bmOut(a));o.start(t);o.stop(t+2.5);});bmDrum(a,t,50,.7,.6);}
