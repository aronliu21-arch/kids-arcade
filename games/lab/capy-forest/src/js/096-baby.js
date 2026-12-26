/* ---------- the baby capybara: one feeds, one rocks, and it grows one step for every day it is cared for ----------
   Shared keys: bf.<day> and br.<day> count feeding and rocking, bd.<day> marks a day of care. Growth = the number of marked days,
   so two tablets that cared for it on the same day still count one day, and nobody loses a day by playing apart. */
(function(o){for(var k in o)if(!ZY[k])ZY[k]=o[k]})({寶:"ㄅㄠˇ",餵:"ㄨㄟˋ",奶:"ㄋㄞˇ",搖:"ㄧㄠˊ",餓:"ㄜˋ",抱:"ㄅㄠˋ",明:"ㄇㄧㄥˊ",天:"ㄊㄧㄢ",再:"ㄗㄞˋ",長:"ㄓㄤˇ",大:"ㄉㄚˋ",睡:"ㄕㄨㄟˋ",著:"ㄓㄠˊ",還:"ㄏㄞˊ",想:"ㄒㄧㄤˇ",吃:"ㄔ",飽:"ㄅㄠˇ"});
var NEST=[14.5,-14.5],BA=Math.atan2(1,-.2),NEED=2,bG=grp(NEST[0],0,NEST[1]),crG=grp(0,0,0,bG),ruler=null,rulerN=-1;bG.rotation.y=BA;SOLID.push([NEST[0],NEST[1],.75]);
CLEAR.push([NEST[0],NEST[1],4.6]);clearAll();
function BW(x,z){return [NEST[0]+Math.cos(BA)*x+Math.sin(BA)*z,NEST[1]-Math.sin(BA)*x+Math.cos(BA)*z]}
PLACES.push({x:NEST[0],z:NEST[1],zh:"寶寶",en:"Baby",emoji:"🍼",hop:BW(0,3.5)});
model([["c","#ffb7d5",0,.42,0,.86,.4,.86],["c","#ffffff",0,.6,0,.8,.06,.8],["t","#ff8fc2",0,.64,0,.84,.84,1.2,1.5708],["s","#ff8fc2",-.24,1.02,-.78,.32,.32,.09],["s","#ff8fc2",.24,1.02,-.78,.32,.32,.09],["n","#ff8fc2",0,.8,-.78,.46,.62,.08,3.1416],["b","#c98f63",-.55,.12,0,.12,.14,1.9],["b","#c98f63",.55,.12,0,.12,.14,1.9],["s","#cfe4fb",0,.66,-.42,.5,.12,.24],
 ["c","#c98f63",0,1.5,-.95,.05,2.6,.05],["c","#c98f63",0,2.78,-.5,.045,1,.045,1.5708]],vcM,crG).castShadow=true;
var toyM=grp(0,2.55,-.05,crG);model([["c","#ffffff",0,.1,0,.012,.35,.012],["t","#ffffff",0,-.05,0,.42,.42,.4,1.5708],["s","#ffd34d",.42,-.25,0,.12],["s","#ff8fc2",-.42,-.25,0,.12],["s","#8fc3ff",0,-.25,.42,.12],["s","#8fe0a8",0,-.25,-.42,.12]].map(low),vcM,toyM);
var BB=pal("capy","#c98d62","#f0d4b4",.4,1);pals.splice(pals.indexOf(BB),1);BB.g.visible=true;
var bottle=grp(0,0,0);model([["c","#ffffff",0,0,0,.09,.26,.09],["c","#8fc3ff",0,.15,0,.1,.06,.1],["s","#ffb98a",0,.22,0,.05,.08,.05]].map(low),vcM,bottle);bottle.visible=false;
var bSay=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,fog:false}));bSay.scale.set(.75,.75,1);scene.add(bSay);var bIcon="",bTex={};
function babySay(e){if(e===bIcon)return;bIcon=e;bSay.visible=!!e;if(e){bSay.material.map=bTex[e]||(bTex[e]=tex(128,128,function(g){g.fillStyle="#fff";g.beginPath();g.arc(64,56,50,0,7);g.fill();g.beginPath();g.moveTo(50,98);g.lineTo(64,124);g.lineTo(78,98);g.fill();g.font="60px 'Apple Color Emoji','Noto Color Emoji',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#000";g.fillText(e,64,60)}));bSay.material.needsUpdate=true}}
var dayK="",dayT=0,baby={x:0,z:0,h:0,s:0,out:false,nap:0,t:0,was:null,k:0,mv:false};
function today(){var d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()+""}
function fed(){return shared.count("bf."+dayK)}
function rocked(){return shared.count("br."+dayK)}
function cared(){return shared.get("bd."+dayK)===1||fed()>=NEED&&rocked()>=NEED}
function babyDays(){return shared.keys("bd.").length}
dayK=today();
/* counts from past days are no longer needed */
Object.keys(TG.c).forEach(function(d){Object.keys(TG.c[d]).forEach(function(k){if(/^b[fr]\./.test(k)&&k.slice(3)<dayK)delete TG.c[d][k]})});
baby.was=cared();
var bfP=BW(-1.35,1.45),brP=BW(1.45,1.25);
FUN.push(["z_feed","餵奶","Feed","",null,4.6,"餵寶寶","Milk for the baby!",bfP[0],bfP[1],3.4,function(){return !cared()&&fed()<NEED&&!(mate&&mate.toy==="z_feed")}],
 ["z_rock","搖搖","Rock","",null,4.6,"搖搖寶寶","Rock the baby to sleep.",brP[0],brP[1],3.4,function(){return !cared()&&rocked()<NEED&&!(mate&&mate.toy==="z_rock")}],
 ["z_cud","抱抱","Cuddle","",null,3.4,"抱抱","Cuddle!",0,0,1.9,function(){return cared()&&!baby.nap}]);
PIC.z_feed="🍼";PIC.z_rock="🎶";PIC.z_cud="🤗";var cudF=funOf("z_cud");
["z_feed","z_rock","z_cud"].forEach(function(k){HOMEFUN[k]=1;ALONE[k]=1});
/* doing the two jobs at the same moment counts double: that is why it is quicker together */
function pairUp(o){if(mate&&mate.toy===o&&st.act)st.act.pair=1}
function careDone(k,zh,en){var n=st.act&&st.act.pair?2:1;shared.add(k+"."+dayK,n);if(!cared())say(zh,en)}
TOY.z_feed={b:function(){aim(NEST[0],NEST[1])},p:function(t){pairUp("z_rock");head.rotation.x=.18+Math.sin(t*5)*.05;legs[0].rotation.x=-1.5+Math.sin(t*5)*.08;var n=Math.floor(t*2.5);if(n!==st.act.k){st.act.k=n;note(n%2?300:260,.09,.05)}},
 f:function(){careDone("bf",fed()+1>=NEED?"寶寶吃飽了":"還想吃",fed()+1>=NEED?"The baby is full. Now rock it to sleep!":"The baby wants more!")}};
var LULL=[659,587,523,587,659,659,659,0,587,587,523,494,523,0];
TOY.z_rock={b:function(){aim(NEST[0],NEST[1])},p:function(t){pairUp("z_feed");legs[0].rotation.x=legs[1].rotation.x=-1.1+Math.sin(t*2.6)*.35;body.rotation.x=-.12;head.rotation.z=Math.sin(t*2.6)*.12;var n=Math.floor(t*2.6);if(n!==st.act.k){st.act.k=n;var f=LULL[n%14];if(f)note(f/2,.6,.05)}},
 f:function(){careDone("br",rocked()+1>=NEED&&fed()<NEED?"寶寶餓了":"再搖搖",rocked()+1>=NEED&&fed()<NEED?"The baby is still hungry!":"Keep rocking!")}};
TOY.z_cud={b:function(){aim(baby.x,baby.z)},p:function(t,dt){body.position.y=Math.abs(Math.sin(t*4))*.08;head.rotation.x=.3+Math.sin(t*6)*.12;head.rotation.z=Math.sin(t*3)*.15;eyes.forEach(function(e){e.scale.y=.2});if(Math.random()<dt*7)puff("#ff6f91",(st.x+baby.x)/2+rnd(-.3,.3),1.1,(st.z+baby.z)/2+rnd(-.3,.3),0,.8,0,.08,1.2,0)}};
function doing(id){return !!(st.act&&st.act.id===id||mate&&mate.toy===id)}
function rulerDraw(n){if(n===rulerN)return;rulerN=n;if(ruler){bG.remove(ruler);ruler.geometry.dispose()}var L=[["b","#fff6e6",-1.9,1.1,-.9,.34,2.2,.08],["n","#ff8fc2",-1.9,2.4,-.9,.3,.4,.12]];for(var i=0;i<10;i++)L.push(["s",i<n?"#ffb300":"#d8cfe2",-1.9,.25+i*.2,-.84,i<n?.09:.05]);ruler=model(L.map(low),vcM,bG)}
function babyStep(dt,now){var P=BB,c,n,s,d,k,t;dayT-=dt;if(dayT<0){dayT=5;if(!room)dayK=today()}
 c=cared();n=babyDays();if(c&&shared.get("bd."+dayK)!==1){shared.set("bd."+dayK,1);n=babyDays()}
 if(c&&!baby.was){baby.nap=22;baby.out=false;if(st.started){KAKit.sfx("win");say("寶寶長大了","The baby grew! Day "+n+". It grows again tomorrow.");for(k=0;k<26;k++)puff(["#ffd34d","#ff8fc2","#8fc3ff"][k%3],NEST[0],1.4,NEST[1],rnd(-1.6,1.6),rnd(1,3),rnd(-1.6,1.6),.1,1.4,4)}}
 if(!c)baby.out=false;baby.was=c;rulerDraw(Math.min(10,n));
 bG.visible=P.g.visible=!room&&Math.hypot(cam.position.x-NEST[0],cam.position.z-NEST[1])<40||baby.out&&!room;
 var goal=.36+.045*Math.min(10,n);baby.s=baby.s?baby.s+(goal-baby.s)*Math.min(1,dt*.8):goal;P.g.scale.setScalar(baby.s);P.head.scale.setScalar(1.32-.025*Math.min(10,n));
 var rk=doing("z_rock"),fe=doing("z_feed"),cu=doing("z_cud");baby.k+=((rk?1:0)-baby.k)*Math.min(1,dt*3);var sway=Math.sin(now*2.6)*.2*baby.k;crG.rotation.z=sway;toyM.rotation.y+=dt*(.4+baby.k*1.6);
 if(baby.nap>0){baby.nap=Math.max(0,baby.nap-dt);if(!baby.nap&&c)baby.out=true}else if(c&&!baby.out)baby.out=true;
 var up=0,moving=false,shut=baby.nap>0||rk&&!fe;
 if(!baby.out){var q=BW(-sway*.6,.05);baby.x=q[0];baby.z=q[1];baby.h=BA;up=.62}
 else if(!cu){/* follows whoever is closest, but never far from its nest */
  var a=st,da=Math.hypot(st.x-baby.x,st.z-baby.z);if(mate){d=Math.hypot(mate.x-baby.x,mate.z-baby.z);if(d<da){a=mate;da=d}}
  var far=Math.hypot(a.x-NEST[0],a.z-NEST[1])>13||da>9,tx=far?BW(0,2.4)[0]:a.x,tz=far?BW(0,2.4)[1]:a.z,keep=far?.4:1.7+baby.s*.6;d=Math.hypot(tx-baby.x,tz-baby.z);
  if(d>keep+(baby.mv?0:.5)){moving=true;k=Math.min(d-keep,dt*Math.min(4.4,1.1+d*.55));baby.x+=(tx-baby.x)/d*k;baby.z+=(tz-baby.z)/d*k;SOLID.forEach(function(o){var X=baby.x-o[0],Z=baby.z-o[1],e=Math.hypot(X,Z)||1,r=o[2]+.3;if(e<r){baby.x=o[0]+X/e*r+Z/e*dt;baby.z=o[1]+Z/e*r-X/e*dt}})}
  t=Math.atan2(tx-baby.x,tz-baby.z);if(!far||moving)baby.h+=Math.atan2(Math.sin(t-baby.h),Math.cos(t-baby.h))*Math.min(1,dt*7);up=landY(baby.x,baby.z)}
 baby.mv=moving;baby.t+=dt*(moving?15:0);P.g.position.set(baby.x,up,baby.z);P.g.rotation.y=baby.h;
 var lie=!baby.out;P.b.position.y=(lie?-.3:0)+(moving?Math.abs(Math.sin(baby.t))*.16:cu?Math.abs(Math.sin(now*7))*.22:0);P.legs.forEach(function(l,i){l.rotation.x=lie?(i<2?-1.3:1.3):moving?Math.sin(baby.t)*(i===0||i===3?.7:-.7):0});
 P.head.rotation.x=fe?-.3+Math.sin(now*9)*.06:lie&&shut?.32:0;P.head.rotation.z=lie&&!shut&&!fe?Math.sin(now*3)*.16:0;P.eyes.forEach(function(e){e.scale.y=shut||cu?.12:(now%3.4<.12?.1:1.15)});
 bottle.visible=fe;if(fe){k=.62+baby.s*1.25;bottle.position.set(baby.x+Math.sin(baby.h)*k,up+baby.s*1.15,baby.z+Math.cos(baby.h)*k);bottle.rotation.set(0,baby.h,0);bottle.rotation.order="YXZ";bottle.rotation.x=-1.9+Math.sin(now*9)*.05}
 if(baby.nap>0&&Math.random()<dt*1.6)puff("#bcd6ff",baby.x+.3,up+.7,baby.z,rnd(.05,.25),.55,0,.07,1.8,0);
 babySay(!P.g.visible||fe||rk?"":baby.nap?"💤":!c?(fed()<NEED?"🍼":"😴"):cu?"❤️":"");if(bIcon)bSay.position.set(baby.x,up+baby.s*1.7+.55+Math.sin(now*3)*.04,baby.z);
 var u=1.35+baby.s*.5;cudF[8]=baby.x+Math.sin(baby.h)*u;cudF[9]=baby.z+Math.cos(baby.h)*u;
 if(st.started&&!baby.call){baby.call=1;baby.wait=9}if(baby.wait>0){baby.wait-=dt;if(baby.wait<=0&&!c&&n&&!st.act&&!hs)say("寶寶餓了","The baby is hungry! Look for the bottle on the map.")}}
plugStep.push(babyStep);
