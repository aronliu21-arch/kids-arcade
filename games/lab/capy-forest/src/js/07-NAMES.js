/* ---------- two or three players: the other capybaras, and things only two can do ----------
   mates = everybody else in the room (n = player number, 0 is the host). mate = the one I am with: the nearest one who is free,
   or the one I am doing something with (held). Everything for two players uses mate and sends only to them (toMate). */
var NAMES={nora:["Nora","#7048e8"],lucas:["Lucas","#f76707"],milo:["Milo","#2f9e44"],friend:["朋友","#1c7ed6"]},NET=window.CapyNet,mates=[],mate=null,pool={},locks=[],fol=null,seat=0,riding=false,carrying=false,hs=null,seeT=.3,seeA=.3,seeN=0,wob=0,sendT=0,stillT=0;
var see=grp(7.2,0,7.6),plank=grp(0,.8,0,see);SOLID.push([7.2,7.6,.35]);
(function(){M("n","#8fc3ff",see,0,.4,0,.55,.8,.55);M("b","#ff9fd0",plank,0,.04,0,5.4,.1,.8);[-1,1].forEach(function(d){M("b","#ffe27a",plank,d*2.15,.11,0,1,.06,.84);M("c","#a9d2ff",plank,d*1.35,.36,0,.05,.6,.05);M("c","#a9d2ff",plank,d*1.35,.66,0,.05,.8,.05).rotation.x=1.5708})})();
function bushy(){var f=new THREE.InstancedMesh(bloomG,bloomM.clone(),64);for(var k=0;k<64;k++){dum.position.set(rnd(-.75,.75),rnd(.1,1.25),rnd(-.75,.75));dum.rotation.set(rnd(-1,.3),rnd(0,6.3),rnd(-1,1));var q=rnd(.5,.75);dum.scale.set(q,q,q);dum.updateMatrix();f.setMatrixAt(k,dum.matrix);f.setColorAt(k,tint.set(["#ffffff","#ffd9ea","#ffc3df","#e6eaff"][k%4]))}f.frustumCulled=false;f.visible=false;scene.add(f);return f}
var myBush=bushy();
/* a second capybara with the same sculpted body */
function makeMate(n){var g=grp(0,0,0),b=grp(0,0,0,g),G1={t:capyGeo("torso"),h:capyGeo("head"),l:capyGeo("leg"),e:capyGeo("ear")},fm=new THREE.MeshLambertMaterial(),lg=[],ey=[];part(G1.t,b);var hd=grp(0,1.12,.62,b);part(G1.h,hd);
 [-1,1].forEach(function(s){part(G1.e,grp(s*.3,.34,-.08,hd));var e=grp(s*.29,.1,.31,hd);M("s","#2a1b25",e,0,0,0,.085,.1,.07);M("s","#ffffff",e,s*.025,.035,.055,.028);ey.push(e);M("s","#ff9fbc",hd,s*.37,-.08,.27,.07,.05,.06);M("s","#6b4650",hd,s*.1,-.02,.67,.035,.03,.025)});
 var mo=M("s","#7a3f50",hd,0,-.19,.665,.07,.018,.02),bw=grp(-.27,.4,.1,hd);M("s","#ffd34d",bw,-.09,0,0,.11,.08,.06);M("s","#ffd34d",bw,.09,0,0,.11,.08,.06);M("s","#ff8fc2",bw,0,0,.02,.055);
 [[-.34,.38],[.34,.38],[-.36,-.55],[.36,-.55]].forEach(function(p){var l=grp(p[0],.45,p[1],b);part(G1.l,l);lg.push(l)});
 meshFur(b,G1.t,3600,under,fm);meshFur(hd,G1.h,1700,under,fm,noFace);lg.forEach(function(l){meshFur(l,G1.l,240,under,fm)});
 var or=grp(0,.55,-.05,hd);M("s","#ff9f2e",or,0,0,0,.2,.18,.2);M("s","#5fb86a",or,.05,.19,0,.12,.03,.07);or.visible=false;
 g.traverse(function(o){if(o.isMesh&&!o.isInstancedMesh)o.castShadow=o.receiveShadow=true});
 var tag=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,fog:false}));tag.scale.set(1.05,.33,1);g.add(tag);g.visible=false;
 return {n:n,bm:bushy(),hatF:hatFor(hd),g:g,b:b,head:hd,legs:lg,eyes:ey,mouth:mo,orange:or,tag:tag,fm:fm,geos:G1,color:-1,p:null,to:null,who:"friend",x:0,z:0,y:0,h:0,bush:false}}
function label(MT,w){var n=NAMES[w]||NAMES.friend;MT.who=NAMES[w]?w:"friend";MT.tag.material.map=tex(192,60,function(g){g.fillStyle=n[1];g.beginPath();if(g.roundRect)g.roundRect(2,2,188,56,28);else g.rect(2,2,188,56);g.fill();g.fillStyle="#fff";g.font="800 36px system-ui,'PingFang TC'";g.textAlign="center";g.textBaseline="middle";g.fillText(n[0],96,32)});MT.tag.material.needsUpdate=true}
function dye(MT,c){if(MT.color===c)return;MT.color=c;var a=COATS[c]||COATS[0];MT.fm.color.set(a[0]);["t","h","l"].forEach(function(k){tintGeo(MT.geos[k],a[0],a[1])});tintGeo(MT.geos.e,a[0],"#f7a8c4")}
/* the whole pose is 25 numbers, so every activity shows on the other tablet by itself */
function packPose(){return [st.x+ox,st.y+jy+oy,st.z+oz,st.h,body.position.x,body.position.y,body.position.z,body.rotation.x,body.rotation.z,body.scale.x,body.scale.y,body.scale.z,head.position.y,head.position.z,head.rotation.x,head.rotation.y,head.rotation.z,legs[0].rotation.x,legs[1].rotation.x,legs[2].rotation.x,legs[3].rotation.x,legs[0].scale.y,legs[2].scale.y,eyes[0].scale.y,mouth.scale.y].map(function(v){return Math.round(v*1000)/1000})}
function showPose(m,p){m.b.position.set(p[4],p[5],p[6]);m.b.rotation.set(p[7],0,p[8]);m.b.scale.set(p[9],p[10],p[11]);m.head.position.set(0,p[12],p[13]);m.head.rotation.set(p[14],p[15],p[16]);m.legs.forEach(function(l,i){l.rotation.x=p[17+i];l.scale.y=p[i<2?21:22]});m.eyes.forEach(function(e){e.scale.y=p[23]});m.mouth.scale.y=p[24]}
var DUO=[["d_boop","碰碰鼻","Nose boop","",null,3.2,"碰碰鼻","Boop!"],["d_ball","傳球","Pass the ball","",null,8,"傳球","Catch!"],["d_splash","潑水","Splash","",null,1.3,"潑水","Splash!"]];
function duoAct(id){return DUO.filter(function(q){return q[0]===id})[0]}
function busy(){return !!(st.ride||st.fork||st.top||seat||riding||carrying||hs)}
function gap(m){m=m||mate;return m?Math.hypot(st.x-m.x,st.z-m.z):99}
function byN(n){return mates.filter(function(m){return m.n===n})[0]}
function toMate(o,m){m=m||mate;if(m)NET.send(o,m.n)}
/* of two players the one with the lower number decides */
function lead(){return !mate||(NET.me|0)<mate.n}
/* busy with one certain friend: then mate does not change */
function tied(){return !!(mate&&(seat&&mate.seat===-seat||riding||carrying||hs||playing()||st.act&&st.act.id.indexOf("d_")===0||locks.some(function(f){return f()})))}
function pickMate(){if(mate&&mates.indexOf(mate)<0)mate=null;if(mates.length<2){mate=mates[0]||null;return}if(tied())return;
 if(seat){var o=mates.filter(function(m){return m.seat===-seat})[0];if(o){mate=o;return}}
 var b=null,q=1e9;mates.forEach(function(m){var d=gap(m)+(m.away?60:0)-(m===mate?1.2:0);if(d<q){q=d;b=m}});mate=b}
function duoStart(id,mine){var d=gap(),ux,uz,want=id==="d_boop"?2.55:id==="d_ball"?Math.max(3.4,Math.min(5,d)):d;stop();
 if(mine&&id!=="d_splash"){ux=(st.x-mate.x)/(d||1);uz=(st.z-mate.z)/(d||1);if(!d)ux=1;st.x=mate.x+ux*want;st.z=mate.z+uz*want}
 st.h=Math.atan2(mate.x-st.x,mate.z-st.z);begin(duoAct(id));st.act.mine=mine;if(mine)toMate({t:"do",id:id})}
function duoPose(id,t,dt){if(!mate||!mate.to){stop();return}st.h=Math.atan2(mate.x-st.x,mate.z-st.z);var fx=Math.sin(st.h),fz=Math.cos(st.h);
 if(id==="d_boop"){var q=Math.max(0,Math.sin(t*4.2));head.position.z=.62+q*.1;head.rotation.x=-.12+q*.18;body.rotation.x=q*.05;eyes.forEach(function(e){e.scale.y=q>.7?.15:1});if(Math.random()<dt*7)puff("#ff8fc2",(st.x+mate.x)/2,1.5,(st.z+mate.z)/2,rnd(-.4,.4),rnd(.5,.9),rnd(-.4,.4),.1,1.2,0)}
 if(id==="d_ball"){var u=(t*.8+(st.act.mine?0:1))%2,k=u<1?u:2-u,d=gap();k=.5+(k-.5)*(1-1.5/Math.max(2.6,d));ball.position.set(st.x+(mate.x-st.x)*k,.45+Math.abs(Math.sin(u*3.1416))*1.5,st.z+(mate.z-st.z)*k);ball.rotation.x+=dt*6;head.rotation.x=k<.35?-.35:.05;body.position.y=k<.3?.14:0;if(Math.floor(u)!==st.act.k){st.act.k=Math.floor(u);note(st.act.k?520:440,.15,.05)}}
 if(id==="d_splash"){legs[0].rotation.x=-1.1+Math.sin(t*16)*.7;legs[1].rotation.x=-1.1-Math.sin(t*16)*.7;head.rotation.z=Math.sin(t*12)*.1;if(t<1)for(var n=0;n<2;n++){var v=gap()*1.35;puff(n?"#8fd3f4":"#e8fbff",st.x+fx*.9,.5,st.z+fz*.9,fx*v+rnd(-.8,.8),rnd(2.2,3.6),fz*v+rnd(-.8,.8),rnd(.05,.11),.8,8)}}}
/* seesaw: whoever is low pushes off */
function seePos(s){var a=seeA*s;return [7.2+s*2.15*Math.cos(a),.8+Math.sin(a)*2.15+.1,7.6]}
function sit(s){stop();seat=s;st.act=null;st.h=s>0?-1.5708:1.5708;KAKit.sfx("pop");say("蹺蹺板","Seesaw!")}
function pushOff(){if(!seat||!mate||mate.seat!==-seat||seeT*seat>0)return;seeT=seat*.3;seeN++;NET.send({t:"push",a:seeT,n:seeN});bump()}
function bump(){slide1(260,620);if(seeN%10===0&&seeN){KAKit.sfx("win");say("太棒了","Seesaw stars! "+seeN)}}
function slide1(a,b){if(KAKit.muted())return;try{var c=KAKit.ac(),o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type="triangle";o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+.3);g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.3)}catch(e){}}
function getOff(){if(seat){st.z=7.6+(st.z>7.6?1.3:-1.3);st.x=7.2+seat*2.15;seat=0;st.y=0;reset()}
 if(riding){riding=false;st.x+=Math.cos(st.h)*1.5;st.z-=Math.sin(st.h)*1.5;st.y=0;reset();toMate({t:"off"})}}
/* called first in move(): true while the seesaw or the other capybara is carrying me */
function duoMove(dt,ix,iy){if(!seat&&!riding)return false;if(!mate&&riding){riding=false;st.y=0;return false}
 if(Math.hypot(ix,iy)>.6){st.hold=(st.hold||0)+dt;if(st.hold>.25){st.hold=0;getOff();return true}}else st.hold=0;
 if(seat){var p=seePos(seat);st.x=p[0];st.z=p[2];st.y=p[1]-.12+(st.pop=Math.max(0,(st.pop||0)-dt*1.6))*.5;st.h=seat>0?-1.5708:1.5708;body.rotation.x=-seeA*seat;body.position.y=-.12;legs[0].rotation.x=legs[1].rotation.x=-1.1;legs[2].rotation.x=legs[3].rotation.x=1.1}
 else{st.x=mate.x-Math.sin(mate.h)*.12;st.z=mate.z-Math.cos(mate.h)*.12;st.y=mate.y+1.2;st.h=mate.h;body.position.y=-.1;legs[0].rotation.x=legs[1].rotation.x=-1.3;legs[2].rotation.x=legs[3].rotation.x=1.3;body.rotation.z=Math.sin(performance.now()/260)*.05}
 return true}
/* hide and seek: the one who hides turns into a blossom bush when standing still */
function bushCol(id){return {meadow:"#ffffff",pond:"#8fe0c8",snow:"#dfeaff",grove:"#8f7cff",orchard:"#ffa844"}[id]||"#ffffff"}
/* left = who still hides. Everybody close by plays, so nobody is left out. */
function hsStart(role,left){stop();getOff();fol=null;var hz=mood.z;hs={me:role,ph:"count",t:15,z:hz,left:left||[]};myBush.material.color.set(bushCol(hz.id));stillT=0;KAKit.sfx("pop");if(role==="hide")say(EASY?"快躲起來，站著不動，就變成花":"躲起來","Go hide! Stand still to become a bush.");else{say("數到十五","Close your eyes and count!")}hsDraw()}
function hsEnd(found){if(!hs)return;var me=hs.me;hs=null;$("hsover").classList.add("hide");$("hsbar").classList.add("hide");myBush.visible=false;capy.visible=true;KAKit.sfx("win");
 if(me==="seek")say(found?"找到你了":"你躲得好棒",found?"Found you!":"Great hiding! Time is up.");else say(found?"被找到了":"沒找到我",found?"You were found!":"You win! Nobody found you.");
 if(mate)for(var i=0;i<18;i++)puff(i%2?"#ffd34d":"#ff8fc2",mate.x,1,mate.z,rnd(-1.5,1.5),rnd(1,2.6),rnd(-1.5,1.5),.1,1.2,4)}
function hsDraw(){var n=Math.ceil(hs.t),c=hs.ph==="count";if(hs.n===n&&hs.p===hs.ph)return;hs.n=n;hs.p=hs.ph;$("hsover").classList.toggle("hide",!(c&&hs.me==="seek"));$("hsnum").textContent=n;$("hsbar").classList.toggle("hide",c&&hs.me==="seek");$("hsbar").innerHTML=(hs.me==="hide"?zy(c?"躲起來":"不要動")+"<small>"+(c?"Hide!":"Stay still!")+" "+n+"</small>":zy("你在哪裡")+"<small>Where are you? "+n+"</small>")}
function hsAll(a){hs.left.forEach(function(n){NET.send({t:"hs",a:a},n)})}
function hsStep(dt){hs.t-=dt;if(hs.ph==="count"&&hs.t<=0){hs.ph="seek";hs.t=75;if(hs.me==="seek"){say("我來找你了","Ready or not, here I come!");hsAll("seek")}}
 if(hs.ph==="seek"&&hs.me==="seek"){var f=hs.left.map(byN).filter(function(m){return m&&gap(m)<1.9})[0];
  if(f){NET.send({t:"hs",a:"found"},f.n);hs.left.splice(hs.left.indexOf(f.n),1);mate=f;if(!hs.left.length){hsEnd(true);return}KAKit.sfx("ding");hearts(f.x,f.z);say("找到一個了","Found one! One more is hiding.")}
  if(hs.t<=0){hsAll("time");hsEnd(false);return}}
 if(hs.ph==="seek"&&hs.me==="hide"&&hs.t<-8){hsEnd(false);return}
 hs.t=Math.max(-9,hs.t);if(hs.t>=0)hsDraw()}
/* buttons that show when the two capybaras are close */
function duoHints(){if(seat)return mate&&mate.seat===-seat?(seeT*seat<0?[["push","推","Push off!"],["off","下來","Get off"]]:[["off","下來","Get off"]]):[["off","下來","Get off"]];
 if(riding)return [["off","下來","Hop off"]];if(!mate||hs)return [];if(carrying)return [];var h=[];if(mood.z.id==="snow"&&gap()<11&&!mate.away)h.push(["w_snow","丟雪球","Snowball"]);
 if(gap()<3.4&&!mate.seat&&!mate.away){if(near(-5.2,-3.2,3)&&Math.hypot(mate.x+5.2,mate.z+3.2)<3||landY(st.x,st.z)<-.2&&landY(mate.x,mate.z)<-.2)h.push(["d_splash","潑水","Splash"]);h.push(["d_boop","碰碰鼻","Nose boop"],["d_ball","傳球","Pass ball"],["stack","疊高高","Ride on top"]);if(!room)h.push(["hs","躲貓貓","I count, you hide"]);if(window.CapyDuo)h.push(["games","小遊戲","Games"])}return h}
function duoHint(id){if(id==="see"){if(!mate){say("要兩個人","The seesaw needs two players!");return true}var on=mates.filter(function(m){return m.seat});if(on.length>1){say("等一下","Wait for your turn!");return true}var s=on[0]?-on[0].seat:(st.x>7.2?1:-1);sit(s);return true}
 if(id==="push"){pushOff();return true}if(id==="off"){getOff();return true}
 if(!mate)return id.indexOf("d_")===0||id==="stack"||id==="hs";
 if(id==="games"){if(window.CapyDuo&&!busy()){stop();duoInit();CapyDuo.menu()}return true}
 if(id==="stack"){if(!mate.busy&&!busy()){stop();riding=true;toMate({t:"up"});KAKit.sfx("pop");say("疊高高","Up on top!")}return true}
 if(id==="hs"){if(!mate.busy&&!busy()){var L=mates.filter(function(m){return !m.busy&&!m.away&&gap(m)<12}).map(function(m){return m.n});hsStart("seek",L);hsAll("go")}return true}
 if(id.indexOf("d_")===0){if(!busy())duoStart(id,true);return true}return false}
/* messages from the other tablet: only known kinds, only numbers */
function playing(){return !!(window.CapyDuo&&CapyDuo.isOpen())}
/* the mini-games take everybody in the room: a player's number is the slot in duo.js. It asks who() for the list each time. */
var duoReady=false;
function duoInit(){if(!window.CapyDuo||!mate||playing())return;duoReady=true;var my=NET.me|0,co=[],na=[],nm=function(w){var n=NAMES[w]||NAMES.friend;return {zh:n[0]==="朋友"?n[0]:"朋友",en:n[0]==="朋友"?"Friend":n[0],color:n[1]}};
 co[my]=COATS[mem.color];na[my]=nm(KID);mates.forEach(function(m){co[m.n]=COATS[m.color]||COATS[0];na[m.n]=nm(m.who)});
 CapyDuo.init({R:R,me:my,coats:co,names:na,who:function(){return [my].concat(mates.map(function(m){return m.n}))},send:function(o){NET.send(o)},speak:function(t){try{if(!KAKit.muted())KAVoice.sayParts([[t,"zh-TW"]])}catch(e){}},note:note,onPrize:function(n){mem.balls=Math.max(0,(mem.balls||0)+(n|0));save();if(n>0){earn("wood",2);earn("flower",1);earn("lamp",1)}hintKey=null},onClose:function(){size();last=performance.now()}})}
function duoMsg(m,n){n=n|0;var a=byN(n);if(m.t==="tg"){tgGet(m);return}
 if(m.duo){if(!a||!window.CapyDuo)return;m.u=n;if(m.t==="inv"&&!playing()){if(hs||locks.some(function(f){return f()})||a!==mate&&tied()){NET.send({duo:1,t:"no",s:m.s,n:0,u:NET.me|0},n);return}duoInit();if(EASY)setTimeout(function(){if(playing()&&CapyDuo.asking())coSay("想玩，就按粉紅色的按鈕","Want to play? Tap the pink button")},2800)}if(duoReady)CapyDuo.receive(m);return}
 if(m.t==="xa"){if(a&&m.o&&plugMsg[m.o.k])safe(plugMsg[m.o.k],m.o,n);return}
 if(m.t==="s"){if(!Array.isArray(m.p)||m.p.length!==25||!m.p.every(function(v){return typeof v==="number"&&isFinite(v)&&Math.abs(v)<100}))return;
  var fresh=!a;if(fresh){a=pool[n]||(pool[n]=makeMate(n));a.p=m.p.slice();a.x=a.p[0];a.y=a.p[1];a.z=a.p[2];a.h=a.p[3];a.seat=0;a.named=0;a.at=0;a.lag=.08;a.fGo=a.fCame=-9;a.fFix=0;a.g.visible=true;mates.push(a);mates.sort(function(x,y){return x.n-y.n});newMate=true;if(!mate)mate=a;$("cpanel").classList.add("hide");coopBtn();KAKit.sfx("win")}
  var t=performance.now()/1000;if(a.at)a.lag+=(Math.min(.5,t-a.at)-a.lag)*.1;a.at=t;
  a.to=m.p;var f=m.f||{};if(!a.named||a.who!==(NAMES[f.w]?f.w:"friend")){a.named=1;label(a,f.w);if(fresh)say("朋友來了",a.who==="friend"?"Your friend is here!":NAMES[a.who][0]+" is here!")}
  dye(a,f.c>=0&&f.c<COATS.length?f.c|0:0);a.orange.visible=!!f.o;a.hat=f.h|0;if(f.b&&!a.bush)a.bm.material.color.set(bushCol(where(m.p[0],m.p[2]).id));a.bush=!!f.b;a.away=f.e>0&&f.e-1!==(NET.me|0);a.busy=!!f.y||a.away;a.toy=f.a&&funOf(f.a)?f.a:null;a.toyT=+f.t||0;a.two=f.v===1||f.v===2?f.v:0;a.seat=f.q===1||f.q===-1?f.q:0;a.riding=!!f.r;if(a===mate&&carrying&&!a.riding&&(carrying+=1)>12)carrying=false;return}
 if(!a)return;
 /* things for two: the sender becomes my mate, unless I am busy with somebody else */
 if(/^(do|up|no|off|hs|x|fun|here)$/.test(m.t)&&a!==mate){if(tied()||playing()){if(m.t==="up")NET.send({t:"no"},n);return}mate=a}
 if(worldMsg(m,a))return;
 if(m.t==="do"&&duoAct(m.id)){if(m.id==="d_splash"){wob=.9;slide1(700,300);for(var i=0;i<10;i++)puff("#8fd3f4",st.x,1.2,st.z,rnd(-1.5,1.5),rnd(.8,2),rnd(-1.5,1.5),.07,.8,6)}else if(!busy()&&!st.act&&!playing())duoStart(m.id,false)}
 else if(m.t==="push"&&Math.abs(m.a)===.3){seeT=m.a;seeN=m.n|0;if(seat)st.pop=1;bump()}
 else if(m.t==="up"){if(riding&&lead())return;if(riding)getOff();if(seat||hs||st.top||st.ride||playing()){toMate({t:"no"});return}carrying=1;say("疊高高","A capybara on your back!");KAKit.sfx("pop")}
 else if(m.t==="no"){if(riding){riding=false;st.y=0;reset()}}
 else if(m.t==="off")carrying=false;
 else if(m.t==="hs"){if(m.a==="go"&&!hs&&!room&&!playing())hsStart("hide");else if(hs&&hs.me==="hide"){if(m.a==="seek"){hs.ph="seek";hs.t=75;hsDraw()}else if(m.a==="found")hsEnd(true);else if(m.a==="time")hsEnd(false)}}}
