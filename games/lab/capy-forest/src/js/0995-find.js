/* ---------- finding each other when two or three play ----------
   1. the 一起玩 button turns into the friend's face: one tap brings me to the friend, wherever they are
   2. an arrow in the friend's color circles my capybara on the screen and points the way while they are far
   3. a name flag stands over a far friend, so they can be seen through fog and trees
   All three are off during hide and seek. Playing-together settings (leave) moved to the map. */
var fv=new THREE.Vector3(),fNow=0;
function mateIn(m){return Math.hypot(m.x,m.z)>40}
function mateName(m){return NAMES[m.who]||NAMES.friend}
function faceSvg(c){var a=COATS[c]||COATS[0];return "<svg class='fface' viewBox='0 0 40 36' aria-hidden='true'><g fill='"+a[0]+"' stroke='#6b4a3a' stroke-width='1.6'><circle cx='9' cy='8' r='5'/><circle cx='31' cy='8' r='5'/><rect x='4' y='5' width='32' height='29' rx='14'/></g><ellipse cx='20' cy='25' rx='10' ry='7.5' fill='"+a[1]+"'/><g fill='#2a1b25'><circle cx='11.5' cy='16' r='2.6'/><circle cx='28.5' cy='16' r='2.6'/><circle cx='17' cy='22' r='1.3'/><circle cx='23' cy='22' r='1.3'/></g></svg>"}
/* one button, arrow and flag for each friend; the second set is a copy of the first */
var FU=["","B"].map(function(x,i){if(i)["bCoop","farr","fflag"].forEach(function(id){var e=$(id).cloneNode(true);e.id=id+x;e.classList.add("hide");$(id).after(e)});return {b:$("bCoop"+x),a:$("farr"+x),f:$("fflag"+x),key:"",tag:"",arr:false,ang:0,i:i}});
var fCnt=0;
coopBtn=function(){if(mates.length!==fCnt){fCnt=mates.length;size()}FU.forEach(function(u){var b=u.b,m=mates[u.i]||null,k=m?[m.n,m.who,m.color,!!hs].join():"";if(u.i)b.classList.toggle("hide",!m||!st.started);b.classList.toggle("live",!!m);if(k===u.key)return;u.key=k;b.classList.toggle("seek",!!(m&&hs));if(!m)b.classList.remove("far");b.style.boxShadow=m?"0 0 0 3px "+mateName(m)[1]:"";
 b.innerHTML=m?faceSvg(m.color)+"<span>"+zy("找朋友")+"<small>Find "+(m.who==="friend"?"friend":mateName(m)[0])+"</small></span>":"<i class='em'>👫</i><span>"+zy("一起玩")+"<small>Together</small></span>"})};
function findMate(m){if(!m){coopMenu();return}if(hs){say("不可以偷看","No peeking! This is hide and seek.");return}if(hopping)return;
 if(gap(m)<4&&!room===!mateIn(m)){toMate({t:"here"},m);if(!st.act&&!busy())st.h=Math.atan2(m.x-st.x,m.z-st.z);hearts(m.x,m.z);KAKit.sfx("ding");say("朋友在這裡","Your friend is right here!");return}
 if(fNow-m.fCame<1.5){say("朋友來了","Your friend is coming to you!");return}/* already on the way here: stay, or we swap places */
 m.fGo=fNow;toMate({t:"here"},m);goMate(m)}
FU.forEach(function(u){u.b.onclick=function(){findMate(mates[u.i])}});
$("mfind").innerHTML=zy("一起玩")+"<small>Together</small>";$("mfind").onclick=function(){$("map").classList.add("hide");coopMenu()};
ZY["偷"]=ZY["偷"]||"ㄊㄡ";ZY["跟"]=ZY["跟"]||"ㄍㄣ";ZY["著"]=ZY["著"]||"ㄓㄜ˙";ZY["停"]=ZY["停"]||"ㄊㄧㄥˊ";ZY["個"]=ZY["個"]||"ㄍㄜ˙";
function hearts(x,z){for(var i=0;i<12;i++)puff(i%2?"#ff6f91":"#ffd34d",x,1.6,z,rnd(-1,1),rnd(1,2.2),rnd(-1,1),.1,1.2,2)}
/* the friend is on the way to me. If both tapped at the same moment we swapped places, so the one with the higher number goes once more. */
function mateHere(m){if(hs)return;m.fCame=fNow;KAKit.sfx("ding");hearts(st.x,st.z);say("朋友來了",(m.who==="friend"?"Your friend":mateName(m)[0])+" is coming to you!");if(fNow-m.fGo<2&&(NET.me|0)>m.n)m.fFix=.9}
plugStep.push(function(dt){fNow+=dt;coopBtn();folStep();FU.forEach(function(u){findStep(u,mates[u.i],dt)})});
function findStep(u,m,dt){if(!m||!m.to){u.arr=false;u.a.classList.add("hide");u.f.classList.add("hide");return}
 if(m.fFix>0&&(m.fFix-=dt)<=0&&!hs&&!busy()&&gap(m)>4)goMate(m);
 var inn=mateIn(m),far=!hs&&!m.bush&&(inn!==!!room||gap(m)>7);u.b.classList.toggle("far",far&&(inn!==!!room||gap(m)>14));
 u.arr=far&&!(room&&!inn)&&!st.act&&!st.ride&&!seat&&!riding&&!carrying;u.a.classList.toggle("hide",!u.arr);
 if(u.arr){var x=(inn&&!room?-14:m.x)-st.x,z=(inn&&!room?-14:m.z)-st.z,y=st.first?st.h+Math.PI:st.yaw,e=u.a,r=(1+Math.sin(fNow*5)*.05)*(u.i?1.28:1);u.ang=Math.atan2(x*Math.cos(y)-z*Math.sin(y),-x*Math.sin(y)-z*Math.cos(y));
  cam.updateMatrixWorld();fv.set(st.x,st.y+.9,st.z).project(cam);if(st.first)fv.set(0,-.1,0);e.style.setProperty("--c",mateName(m)[1]);
  e.style.transform="translate("+((fv.x+1)/2*innerWidth+Math.sin(u.ang)*Math.min(170,innerWidth*.3)*r).toFixed(1)+"px,"+((1-fv.y)/2*innerHeight-Math.cos(u.ang)*Math.min(130,innerHeight*.25)*r).toFixed(1)+"px) rotate("+u.ang.toFixed(3)+"rad)"}
 fFlag(u,m,far&&inn===!!room)}
/* the flag over a far friend: drawn on the page, not in the scene, so fog, trees and distance never hide it */
function fFlag(u,m,on){var e=u.f;m.tag.visible=!hs&&!on;if(on){cam.updateMatrixWorld();fv.set(m.x,m.y+1.9,m.z).project(cam);on=fv.z<1&&Math.abs(fv.x)<.97&&Math.abs(fv.y)<.97}
 e.classList.toggle("hide",!on);if(!on)return;var n=mateName(m);if(u.tag!==n[0]){u.tag=n[0];e.textContent=n[0];e.style.setProperty("--c",n[1])}
 e.style.transform="translate("+((fv.x+1)/2*innerWidth).toFixed(1)+"px,"+Math.max(50,(1-fv.y)/2*innerHeight).toFixed(1)+"px) translate(-50%,-100%)"}

/* ---------- Milo: free to walk alone, and one big button to walk behind a friend ----------
   fol = the friend I follow. Steering, tapping the ground or any action button that walks somewhere stops it (see move in 10-J.js). */
var bF=$("bFollow"),fKey="";
function folSet(m){fol=m||null;if(m){stop();hearts(st.x,st.z);KAKit.sfx("ding");say("跟著朋友走",m.who==="friend"?"Following your friend!":"Following "+mateName(m)[0]+"!")}}
function folStep(){if(!EASY)return;if(hs)fol=null;var k=(fol?"1":"0")+(mate?mate.who+mate.color:"");bF.classList.toggle("hide",!mate||!st.started||!!hs);if(k===fKey)return;fKey=k;bF.classList.toggle("on",!!fol);
 bF.innerHTML=(fol?"<i class='em'>✋</i>":mate?faceSvg((mate).color):"")+"<span>"+zy(fol?"停":"跟著")+"<small>"+(fol?"Stop":"Follow")+"</small></span>"}
bF.onclick=function(){if(fol){fol=null;st.go=null;KAKit.sfx("pop");coSay("自己走囉","You walk by yourself now!");return}if(mate)folSet(mate)};
/* called by move(): where to walk, or null. Far away or in the cave: hop there. */
function folMove(){var m=fol,d;if(!m||st.act||room||hopping)return null;if(mateIn(m))return null;d=gap(m);if(d>20){goMate(m);return null}fol.go=d>(fol.go?2.2:3);return fol.go?[(m.x-st.x)/d,(m.z-st.z)/d,Math.max(2.4,Math.min(9,(d-1.4)*2.2))]:null}
