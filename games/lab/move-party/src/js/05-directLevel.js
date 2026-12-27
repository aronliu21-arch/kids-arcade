var directLevel=new URLSearchParams(location.search).get("level")==="2";
var battleLevel=directLevel?2:1, levelTwoUnlocked=directLevel;
try{
  var reports=JSON.parse(localStorage.getItem("mp.reports")||"[]");
  levelTwoUnlocked=levelTwoUnlocked||localStorage.getItem("mp.level2")==="1"||
    Array.isArray(reports)&&reports.some(function(report){return /(?:^|\n)(?:[123]P )?Level 1 \| Battle: win(?: \||$)/m.test(report);});
  if(levelTwoUnlocked&&!directLevel)localStorage.setItem("mp.level2","1");
}catch(e){}
function refreshLevelChoice(){
  var button=$("levelJump");
  button.hidden=!levelTwoUnlocked;
  button.setAttribute("aria-pressed",String(battleLevel===2));
  button.textContent=battleLevel===2?"已選第二關 · Level 2 selected":"直達第二關 · Jump to Level 2";
}
$("levelJump").onclick=function(){if(levelTwoUnlocked){battleLevel=battleLevel===2?1:2;refreshLevelChoice();}};
refreshLevelChoice();
var CRYSTAL_ENEMIES={
  moth:{name:"晶翼蛾 · Prism Moth",color:"#74e9ff",speed:1.08,hp:3,tip:"晶翼聚光 · Shield the prism shot or scatter it with Wind"},
  crab:{name:"晶洞蟹 · Geode Crab",color:"#bda6ff",speed:.88,hp:4,tip:"蟹鉗蓄力 · Use Quake to interrupt its claw strike"},
  ram:{name:"晶角羊 · Quartz Ram",color:"#ffc887",speed:1.25,hp:5,tip:"要衝過來了 · Shield or interrupt its charge"},
  wisp:{name:"霜燈靈 · Frost Lantern",color:"#ace8ff",speed:.62,hp:3,tip:"霜球來了 · Shield or scatter it with Wind"},
  seed:{name:"極光種靈 · Aurora Seed",color:"#7fffd0",speed:.85,hp:3,tip:"極光護盾 · Lightning breaks the seed's barrier"}
};
var CRYSTAL_BOSS=["晶山巨像 · Crystal Golem","極光晶龍 · Aurora Dragon"];
if(battleLevel===2)$("battleTips").textContent="第二關 · Level 2 · 水晶聖殿 Crystal Sanctum";
var CRITICAL_SPELLS=["fire","light","wind","ice","meteor","quake","summon"];
// Draw from shuffled decks so every choice gets a turn, including across deck boundaries.
function nextSpellChoice(pool,deck,previous){
  if(!deck.length){
    for(var i=0;i<pool.length;i++)deck.push(pool[i]);
    for(var j=deck.length-1;j>0;j--){
      var k=Math.floor(Math.random()*(j+1)),tmp=deck[j];deck[j]=deck[k];deck[k]=tmp;
    }
    if(deck.length>1&&deck[deck.length-1]===previous){
      var k=Math.floor(Math.random()*(deck.length-1));
      deck[deck.length-1]=deck[k];deck[k]=previous;
    }
  }
  return deck.pop();
}
function playerCount(kind){return kind==="three"?3:kind==="one"||kind==="solo"?1:2;}
function newBT(count){
  var weakDeck=[],weakPool=count===1?CRITICAL_SPELLS.filter(function(k){return k!=="summon";}):CRITICAL_SPELLS;return {level:battleLevel,ph:"intro",wave:0,pt:0,t:0,toSpawn:0,spT:0,en:[],orbs:[],fb:[],bolts:[],winds:[],ani:[],met:[],seen:{},santa:null,pot:[],santaCd:0,sat:0,tor:[],cloud:0,hearts:[],ks:0,hT:0,tm:0,boss:null,bossT:3,aimT:2.5,blast:null,weak:nextSpellChoice(weakPool,weakDeck),weakPool:weakPool,weakDeck:weakDeck,weakT:30,res:"",step:0,stepOk:0,tut:null,tutH:"",
  combo:0,comboMax:0,comboT:0,lastSpell:"",lastCastT:0,tmS:Array(count).fill(-99),synT:-99,wc:0,goalsN:0,goal:null,goalDone:false,killFlash:0,
  sl:Array.from({length:count},function(){return {hp:PLAYER_MAX_HP,ko:false,act:false,last:0,x:0,y:0,hx:0,hy:0,sw:60,tor:80,fh:0,lh:0,wh:0,sh:0,shieldUntil:0,shield:false,cd:0,cdL:0,cdW:0,inv:0,mouseSh:false,pose:"",cdS:0,mh:0,nd:"",ndT:0,lc:"",pp:"",rh:0,hintd:0,wl:null,wr:null,cdI:0,cdM:0,cdQ:0,cdH:0,ih:0,mp:0,qh:0,hh:0};})};}
function tutOn(){try{return localStorage.getItem("mp.tut")!=="1";}catch(e){return true;}}
function initKind(kind){
  S.bt=null;S.slotMap=[];$("cb").classList.remove("on");$("mv").classList.remove("on");$("skipT").style.display="none";
  $("tmp").innerHTML='⏱ <span id="tm">'+ROUND+'</span>';$("endT").textContent="太棒了！ Great!";
  var count=playerCount(kind),perPlayer=function(){return Array(count).fill(0);};
  T.kind="battle";T.bt={res:"-",reach:"w1",kills:0,casts:perPlayer(),castsL:perPlayer(),castsW:perPlayer(),hits:perPlayer(),blocks:0,blocksByPlayer:perPlayer(),healFull:perPlayer(),santas:0,shS:perPlayer(),fireF:perPlayer(),shF:perPlayer(),lightF:perPlayer(),windF:perPlayer(),sumF:perPlayer(),castsS:perPlayer(),nc:{ice:perPlayer(),meteor:perPlayer(),quake:perPlayer(),leaf:perPlayer()},nf:{ice:perPlayer(),meteor:perPlayer(),quake:perPlayer(),leaf:perPlayer()},chg:perPlayer(),rev:0,tracked:perPlayer(),phaseSecs:[0,0,0,0],bossBlastHits:perPlayer(),bossBlastBlocks:perPlayer(),synergies:0,tut:"off",crits:0};
  {S.bt=newBT(count);S.bt.solo=kind==="solo";if(S.bt.solo)S.bt.level=1;
    $("mv").dataset.count=count;$("cb").dataset.count=count;
    if(count!==3)[0,1].forEach(function(si){var el=$("life"+si);el.style.left="";el.style.top="";});
    $("mv").classList.toggle("solo",S.bt.solo);$("soloTap").classList.toggle("on",S.bt.solo);
    $("life0").firstElementChild.textContent=S.bt.solo?"Milo":"P1";
    S.mv=KEYS.map(function(k){var r=document.querySelector('#mv .mr[data-k="'+k+'"]');return Array.from({length:count},function(_,i){return r.querySelector(".d"+i);});});
    $("mv").classList.add("on");if(!S.camOK&&!S.bt.solo)$("cb").classList.add("on");vload();if(S.bt.solo)startTut();else if(S.camOK)startStand();else if(tutOn())startTut();else startWarmup();}
}
function showHint(k){var sp=SPELLS[k],el=$("says");el.style.display="block";
  el.innerHTML=SVGI[k]+" "+zhHTML(sp.zh)+" "+sp.icon+"<br>"+sp.en+": "+sp.how;
  tabVoice(k);}
// ----- tutorial: every spell once per player (skippable, 25 s per step) -----
function tutHTML(){var B=S.bt,keys=lessonKeys(B),k=keys[B.step],sp=SPELLS[k];
  if(B.solo)return '<div class="solo-pose-step">第 '+(B.step+1)+' 步 · '+(B.step+1)+'/8</div>'+
    '<div class="solo-pose">'+SVGI[k]+'</div><div class="solo-pose-title">'+zhHTML(sp.zh)+' '+sp.nm+'</div>'+
    '<div class="solo-pose-how">'+(B.stepOk?"成功！下一招 · Nice! Next spell":sp.how)+'</div>';
  var m=B.sl.map(function(s,si){return (!s.act&&S.camOK)?"":'<span style="color:'+COLORS[si]+'">P'+(si+1)+(B.tut.done[si][k]?" ✅":" ⬜")+"</span>";}).join(" &nbsp; ");
  return "Step "+(B.step+1)+"/"+keys.length+"<br>"+SVGI[k]+" "+zhHTML(sp.zh)+" "+sp.icon+"<br>"+sp.en+": "+sp.how+"<br>"+m;}
// ----- stand phase: P1 left zone, P2 right zone, then lock the players -----
function standZ(){
  var d=vdim(),step=d.dw/S.bt.sl.length,g=d.dw*.018;
  return {z:S.bt.sl.map(function(_,i){return [d.ox+i*step+g,d.ox+(i+1)*step-g];}),
    y0:d.oy+d.dh*.30,y1:d.oy+d.dh*.97,d:d};
}
function startStand(){var B=S.bt;B.ph="stand";B.lock=false;B.sd={st:"wait",hold:0,cd:0,n:3,lone:0,t:0,lk:0,occ:B.sl.map(function(){return false;})};T.bt.stand="started";
  $("tmp").textContent="👣 Get ready";var sk=$("skipT");sk.textContent="⏭ Skip";sk.style.display="block";
  var el=$("says");el.style.display="block";el.innerHTML=B.sl.length===1?"站在中間 · Stand in the center":B.sl.length===3?"左、中、右 · Stand left, center and right":"站好 · P1 left, P2 right";
  tabVoice("stand");}
function endStand(){var B=S.bt;if(!B||B.ph!=="stand")return;var sk=$("skipT");sk.textContent="⏭ Skip tutorial";sk.style.display="none";$("says").style.display="none";
  if(tutOn())startTut();else startWarmup();}
function lockIn(why){var B=S.bt,D=B.sd;B.lock=true;D.st="locked";D.lk=1.8;T.bt.stand=why;sfx("win");
  $("says").style.display="block";$("says").innerHTML="🔒 站穩囉 · Locked in!";tabVoice("locked");}
function updStand(dt){var B=S.bt,D=B.sd,Z=standZ();if(!D)return;D.t+=dt;
  if(D.st==="locked"){D.lk-=dt;if(D.lk<=0)endStand();return;}
  var occ=B.sl.map(function(){return false;});S.players.forEach(function(p,pi){var si=S.slotMap[pi];if(si==null||si<0)return;var a=p[11],b=p[12],x=(a&&b)?(a.x+b.x)/2:(p[0]?p[0].x:null);if(x!=null&&x>=Z.z[si][0]&&x<=Z.z[si][1])occ[si]=true;});
  D.occ=occ;var n=occ.filter(Boolean).length,count=B.sl.length;
  if(D.st==="wait"){if(n===count&&!(B.fi&&B.fi.on)){D.hold+=dt;D.lone=0;}else{D.hold=0;D.lone=n>0&&n<count?D.lone+dt:0;}
    if(D.hold>=1.2){D.st="count";D.n=3;D.cd=1;$("says").style.display="none";tabVoice("c3");}
    else if(count===2&&D.lone>=6){lockIn("lone");}
    else if(D.t>40){endStand();}}
  else if(D.st==="count"){if(n<count){D.st="wait";D.hold=0;$("says").style.display="block";vstop();say("Stay in your spot! 站好");return;}
    D.cd-=dt;if(D.cd<=0){D.n--;D.cd=1;if(D.n<=0)lockIn("both");else tabVoice("c"+D.n);}}}
function drawStand(t){var B=S.bt,D=B.sd;if(!D)return;var Z=standZ(),d=Z.d,h=Z.y1-Z.y0,fs=Math.max(13,Math.min(d.dh*.06,d.dw*.03)),i;
  for(i=0;i<B.sl.length;i++){var x0=Z.z[i][0],w=Z.z[i][1]-x0,on=D.occ[i],c=COLORS[i],tx=x0+w/2,ty=d.oy+d.dh*.6;
    cx.fillStyle=c;cx.globalAlpha=on?.2:.07;cx.fillRect(x0,d.oy,w,d.dh);cx.globalAlpha=1;
    cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#fff";cx.strokeStyle="rgba(0,0,0,.65)";cx.lineWidth=5;cx.lineJoin="round";
    var t1="P"+(i+1)+(on?" ✅":"");cx.font="800 "+fs*1.6+"px system-ui";cx.strokeText(t1,tx,ty);cx.fillText(t1,tx,ty);
    var t2=B.sl.length===1||B.sl.length===3&&i===1?"中間 · Center":i?"右邊 · Right":"左邊 · Left";cx.font="700 "+fs*.9+"px system-ui";cx.strokeText(t2,tx,ty+fs*1.6);cx.fillText(t2,tx,ty+fs*1.6);}
  cx.save();cx.setLineDash([18,12]);cx.lineDashOffset=-t*30;cx.lineWidth=6;cx.strokeStyle="rgba(255,255,255,.9)";cx.beginPath();Z.z.slice(1).forEach(function(z){cx.moveTo(z[0],Z.y0);cx.lineTo(z[0],Z.y1);});cx.stroke();cx.restore();
  var big="";if(D.st==="count")big=String(D.n);else if(D.st==="locked")big="🔒";
  if(big){cx.font="900 "+Math.min(h*.45,d.dw*.25)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#ffd43b";cx.strokeStyle="rgba(0,0,0,.7)";cx.lineWidth=10;cx.strokeText(big,W/2,Z.y0+h*.5);cx.fillText(big,W/2,Z.y0+h*.5);}}
// ----- step-back / step-closer check (stand, tutorial and wave intros only) -----
function frameIssue(p){var d=vdim(),a=p[11],b=p[12];if(!a||!b||a.v<.5||b.v<.5)return "";
  var sw=dist(a,b);if(sw>d.dw*.34)return "back";
  var ins=function(i){var q=p[i];return q&&q.v>.35&&q.y>d.oy+2&&q.y<d.oy+d.dh-2&&q.x>d.ox+2&&q.x<d.ox+d.dw-2;};
  var miss=[0,15,16,23,24].filter(function(i){return !ins(i);}).length;
  if(miss>=2)return "back";if(sw<d.dw*.06)return "closer";return "";}
function chkFrame(dt){var B=S.bt;if(!B||!S.camOK)return;if(!B.fi)B.fi={on:false,t:0,q:0,v:-99,msg:""};var F=B.fi,iss="";
  S.players.forEach(function(p,pi){var si=S.slotMap[pi];if(si==null||si<0)return;var r=frameIssue(p);if(r==="back")iss="back";else if(r&&!iss)iss=r;});
  if(iss){F.q=0;F.t+=dt;F.msg=iss;if(!F.on&&F.t>=.8){F.on=true;if(B.t-F.v>9){F.v=B.t;tabVoice(iss==="back"?"back":"closer");}}}
  else{F.t=0;F.q+=dt;if(F.on&&F.q>=.7)F.on=false;}}
function drawFrameMsg(){var B=S.bt,F=B&&B.fi;if(!F||!F.on||(B.ph!=="stand"&&B.ph!=="tut"&&B.ph!=="intro"))return;var d=vdim(),fs=Math.max(18,Math.min(d.dh*.07,d.dw*.04)),bk=F.msg==="back";
  var t1=bk?"⬅ Step back 往後退一點":"➡ Step closer 靠近一點",t2=bk?"Show your hands and hips 讓手和腰都入鏡":"Fill more of the picture 站近一點";
  var w=Math.min(d.dw*.64,fs*18),h=fs*3.4,x=W/2-w/2,y=d.oy+d.dh*.52;cx.save();cx.globalAlpha=.9;cx.fillStyle="#c92a2a";cx.beginPath();cx.roundRect(x,y,w,h,16);cx.fill();cx.globalAlpha=1;
  cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#fff";cx.font="800 "+fs*1.2+"px system-ui";cx.fillText(t1,W/2,y+h*.35);cx.font="700 "+fs*.8+"px system-ui";cx.fillText(t2,W/2,y+h*.75);cx.restore();}
function startTut(){var B=S.bt;B.ph="tut";B.step=0;B.pt=25;B.stepOk=0;B.tut={done:B.sl.map(function(){return {};})};B.tutH="";S.scene=0;T.bt.tut="started";
  $("tmp").textContent=B.solo?"第一關 · Learn spells":"📖 Tutorial";
  $("skipT").textContent=B.solo?"跳到第二關 · Skip lesson":"⏭ Skip tutorial";
  $("skipT").style.display="block";$("says").style.display="block";
  $("says").classList.toggle("solo-lesson",B.solo);
  if(B.solo)soloLesson();else showHint("fire");}
function soloLesson(){
  var B=S.bt,k=SOLO_KEYS[B.step],r=Math.min(W,H)*.052,slot=B.sl[0];
  slot.hp=k==="leaf"?PLAYER_MAX_HP-1:PLAYER_MAX_HP;
  slot.soloHold=0;slot.soloPrevious="";slot.hh=0;slot.healLatched=false;slot.healGap=0;
  B.en=[{type:"imp",practice:true,hp:10,hpMax:10,x:W*.5,y:H*.62,r:r,vx:0,vy:0,flash:0,ph:0}];
  if(k==="shield"||k==="leaf")B.en=[];
  $("says").innerHTML=tutHTML();
  tabVoice("lesson-"+k);
}
