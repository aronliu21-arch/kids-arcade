/* ---------- finding each other when two play ----------
   1. the 一起玩 button turns into the friend's face: one tap brings me to the friend, wherever they are
   2. an arrow in the friend's color circles my capybara on the screen and points the way while they are far
   3. a name flag stands over a far friend, so they can be seen through fog and trees
   All three are off during hide and seek. Playing-together settings (leave) moved to the map. */
var fv=new THREE.Vector3(),fArr=false,fAng=0;/* arrow shown, and its angle on the screen: 0 = straight ahead, clockwise */
var fKey="",fGo=-9,fCame=-9,fFix=0,fNow=0;
function mateIn(){return Math.hypot(mate.x,mate.z)>40}
function mateName(){return NAMES[mate.who]||NAMES.friend}
function faceSvg(c){var a=COATS[c]||COATS[0];return "<svg class='fface' viewBox='0 0 40 36' aria-hidden='true'><g fill='"+a[0]+"' stroke='#6b4a3a' stroke-width='1.6'><circle cx='9' cy='8' r='5'/><circle cx='31' cy='8' r='5'/><rect x='4' y='5' width='32' height='29' rx='14'/></g><ellipse cx='20' cy='25' rx='10' ry='7.5' fill='"+a[1]+"'/><g fill='#2a1b25'><circle cx='11.5' cy='16' r='2.6'/><circle cx='28.5' cy='16' r='2.6'/><circle cx='17' cy='22' r='1.3'/><circle cx='23' cy='22' r='1.3'/></g></svg>"}
coopBtn=function(){var b=$("bCoop"),k=mate?[mate.who,mate.color,!!hs].join():"";b.classList.toggle("live",!!mate);if(k===fKey)return;fKey=k;b.classList.toggle("seek",!!(mate&&hs));if(!mate)b.classList.remove("far");b.style.boxShadow=mate?"0 0 0 3px "+mateName()[1]:"";
 b.innerHTML=mate?faceSvg(mate.color)+"<span>"+zy("找朋友")+"<small>Find "+(mate.who==="friend"?"friend":mateName()[0])+"</small></span>":"<i class='em'>👫</i><span>"+zy("一起玩")+"<small>Together</small></span>"};
function findMate(){if(!mate){coopMenu();return}if(hs){say("不可以偷看","No peeking! This is hide and seek.");return}if(hopping)return;
 if(gap()<4&&!room===!mateIn()){NET.send({t:"here"});if(!st.act&&!busy())st.h=Math.atan2(mate.x-st.x,mate.z-st.z);hearts(mate.x,mate.z);KAKit.sfx("ding");say("朋友在這裡","Your friend is right here!");return}
 if(fNow-fCame<1.5){say("朋友來了","Your friend is coming to you!");return}/* already on the way here: stay, or we swap places */
 fGo=fNow;NET.send({t:"here"});goMate()}
$("bCoop").onclick=findMate;
$("mfind").innerHTML=zy("一起玩")+"<small>Together</small>";$("mfind").onclick=function(){$("map").classList.add("hide");coopMenu()};
ZY["偷"]=ZY["偷"]||"ㄊㄡ";
function hearts(x,z){for(var i=0;i<12;i++)puff(i%2?"#ff6f91":"#ffd34d",x,1.6,z,rnd(-1,1),rnd(1,2.2),rnd(-1,1),.1,1.2,2)}
/* the friend is on the way to me. If both tapped at the same moment we swapped places, so the guest goes once more. */
function mateHere(){if(hs)return;fCame=fNow;KAKit.sfx("ding");hearts(st.x,st.z);say("朋友來了",(mate.who==="friend"?"Your friend":mateName()[0])+" is coming to you!");if(fNow-fGo<2&&!NET.isHost)fFix=.9}
plugStep.push(function(dt){fNow+=dt;coopBtn();if(!mate){fArr=false;$("farr").classList.add("hide");$("fflag").classList.add("hide");return}
 if(fFix>0&&(fFix-=dt)<=0&&!hs&&!busy()&&gap()>4)goMate();
 var inn=mateIn(),far=!hs&&(inn!==!!room||gap()>7);$("bCoop").classList.toggle("far",far&&(inn!==!!room||gap()>14));
 fArr=far&&!(room&&!inn)&&!st.act&&!st.ride&&!seat&&!riding&&!carrying;$("farr").classList.toggle("hide",!fArr);
 if(fArr){var x=(inn&&!room?-14:mate.x)-st.x,z=(inn&&!room?-14:mate.z)-st.z,y=st.first?st.h+Math.PI:st.yaw,e=$("farr"),r=1+Math.sin(fNow*5)*.05;fAng=Math.atan2(x*Math.cos(y)-z*Math.sin(y),-x*Math.sin(y)-z*Math.cos(y));
  cam.updateMatrixWorld();fv.set(st.x,st.y+.9,st.z).project(cam);if(st.first)fv.set(0,-.1,0);e.style.setProperty("--c",mateName()[1]);
  e.style.transform="translate("+((fv.x+1)/2*innerWidth+Math.sin(fAng)*Math.min(170,innerWidth*.3)*r).toFixed(1)+"px,"+((1-fv.y)/2*innerHeight-Math.cos(fAng)*Math.min(130,innerHeight*.25)*r).toFixed(1)+"px) rotate("+fAng.toFixed(3)+"rad)"}
 fFlag(far&&inn===!!room)});
/* the flag over a far friend: drawn on the page, not in the scene, so fog, trees and distance never hide it */
var fTag="";
function fFlag(on){var e=$("fflag");mate.tag.visible=!hs&&!on;if(on){cam.updateMatrixWorld();fv.set(mate.x,mate.y+1.9,mate.z).project(cam);on=fv.z<1&&Math.abs(fv.x)<.97&&Math.abs(fv.y)<.97}
 e.classList.toggle("hide",!on);if(!on)return;var n=mateName();if(fTag!==n[0]){fTag=n[0];e.textContent=n[0];e.style.setProperty("--c",n[1])}
 e.style.transform="translate("+((fv.x+1)/2*innerWidth).toFixed(1)+"px,"+Math.max(50,(1-fv.y)/2*innerHeight).toFixed(1)+"px) translate(-50%,-100%)"}
