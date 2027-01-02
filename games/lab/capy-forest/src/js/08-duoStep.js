function duoStep(dt,now){
 var idle=!st.mv&&!st.act&&!st.go;stillT=idle?stillT+dt:0;var bushed=!!(hs&&hs.me==="hide"&&stillT>1.1);myBush.visible=bushed;if(bushed)myBush.position.set(st.x,st.y,st.z);
 if(hs)hsStep(dt);
 seeA+=(seeT-seeA)*Math.min(1,dt*3.2);plank.rotation.z=seeA;
 if(wob>0){wob-=dt;body.rotation.z=wob>0?Math.sin(wob*34)*.2:0}
 poseOut(dt);pickMate();
 mates.forEach(function(m){if(!m.to)return;var p=m.p,q=m.to,k=Math.min(1,dt*(m.lag>.16?5:13)),i;if(Math.hypot(p[0]-q[0],p[2]-q[2])>5)m.p=p=q.slice();
  for(i=0;i<25;i++)p[i]+=(i===3?Math.atan2(Math.sin(q[3]-p[3]),Math.cos(q[3]-p[3])):q[i]-p[i])*k;
  m.x=p[0];m.y=p[1];m.z=p[2];m.h=p[3];
  if(m===mate&&carrying){m.x=st.x-Math.sin(st.h)*.12;m.z=st.z-Math.cos(st.h)*.12;m.y=st.y+jy+1.2+(jn===2?0:body.position.y);m.h=st.h}
  else if(m.seat){var e=seePos(m.seat);m.x=e[0];m.y=e[1]-.12;m.z=e[2]}});
 lockSeat();
 mates.forEach(function(m){if(!m.to)return;showPose(m,m.p);m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.h;m.tag.position.y=2.15+(m.orange.visible?.3:0);m.tag.visible=!hs;
  m.g.visible=!m.bush;m.bm.visible=m.bush;if(m.bush)m.bm.position.set(m.x,m.y,m.z)})}
/* my pose for everybody; also now and then during a mini-game, so a third player sees that I am busy. e = with whom + 1, 99 = in a mini-game */
function poseOut(dt){if(!NET.live||!st.started)return;sendT-=dt;if(sendT>0)return;sendT=playing()?.5:NET.relay?.25:.075;
 NET.send({t:"s",p:packPose(),f:{c:mem.color,h:wearing(),o:orange.visible?1:0,w:KID,b:myBush.visible?1:0,y:busy()||st.act||playing()?1:0,e:hs?0:playing()?99:tied()?mate.n+1:0,q:seat,r:riding?1:0,a:st.act&&st.act.id.indexOf("z_")===0?st.act.id:0,t:Math.round(st.t*100)/100,v:st.act&&st.act.two|0}})}
/* one player left (n), or everybody (no n) */
function mateGone(n){if(n===undefined){mates.slice().forEach(function(m){mateGone(m.n)});return}var m=byN(n);if(!m)return;
 if(hs){var i=hs.left.indexOf(n);if(i>=0)hs.left.splice(i,1);if(hs.me==="seek"?!hs.left.length:m===mate){hs=null;$("hsover").classList.add("hide");$("hsbar").classList.add("hide");myBush.visible=false}}
 if(m===mate){if(riding){riding=false;st.y=0;reset()}carrying=false;if(st.act&&st.act.id.indexOf("d_")===0)stop();if(mates.length>1)plugLeave.forEach(function(f){safe(f)})}
 if(fol===m)fol=null;m.g.visible=m.bm.visible=false;m.to=null;m.bush=false;m.named=0;mates.splice(mates.indexOf(m),1);if(m===mate)mate=mates[0]||null;hintKey=null;coopBtn();
 if(duoReady){if(!mates.length)duoReady=false;try{CapyDuo.left(n)}catch(e){}}plugGone.forEach(function(f){safe(f,n)})}

/* ---------- jump: tap again in the air for a flip ---------- */
var jy=0,jv=0,jn=0;
function jump(){if(!st.started||st.ride||st.fork||hs&&hs.me==="seek"&&hs.ph==="count")return;if(seat){pushOff();return}if(riding)getOff();if(st.act)stop();
 if(jn>=2)return;jn++;jv=jn===1?6.2:5.4;jy=Math.max(jy,.01);stillT=0;slide1(jn===1?300:420,jn===1?620:880);mark("jump")}
function jumpStep(dt){if(!jn)return;if(st.ride||st.act){jy=jv=jn=0;body.rotation.x=0;body.position.set(0,0,0);return}jy+=jv*dt;jv-=15*dt;stillT=0;
 legs.forEach(function(l,i){l.rotation.x=(i<2?-1:1)*Math.min(1,jy*1.3)});
 if(jn===2){st.flip=Math.min(1,(st.flip||0)+dt*1.75);var a=-6.2832*st.flip;body.rotation.x=a;body.position.y=.72*(1-Math.cos(a));body.position.z=-.72*Math.sin(a)}
 if(jy<=0){jy=jv=jn=0;st.flip=0;body.rotation.x=0;body.position.set(0,0,0);if(!st.mv)legs.forEach(function(l){l.rotation.x=0});for(var i=0;i<7;i++)puff(i%2?"#ffc2dd":"#ffffff",st.x,st.y+.1,st.z,rnd(-1.2,1.2),rnd(.4,1),rnd(-1.2,1.2),.06,.5,3);note(180,.12,.06)}}
$("bJump").innerHTML="<i class='em'>⬆️</i>"+zy("跳")+"<small>Jump</small>";$("bJump").addEventListener("pointerdown",function(e){e.preventDefault();jump()});$("bJump").addEventListener("click",function(e){if(!e.detail)jump()});

/* ---------- the "play together" panel ---------- */
var typed="";
function coopBtn(){$("bCoop").classList.toggle("live",!!mate)}
function panel(h){$("cbox").innerHTML=h+"<button class='cx'>"+(NET.live||NET.code&&h.indexOf("digits")>0?"✕":"OK 好")+"</button>";$("cpanel").classList.remove("hide");$("cbox").querySelector(".cx").onclick=function(){$("cpanel").classList.add("hide");if(!mate&&!NET.live)NET.leave()}}
function digits(v){return "<div class='digits'>"+[0,1,2,3].map(function(i){return "<b>"+(v[i]||"")+"</b>"}).join("")+"</div>"}
function coopMenu(){if(NET.live){panel("<h2>"+zy("一起玩")+"<small>"+(mates.length>1?"Three friends are playing":"One more friend can join with this number")+"</small></h2>"+(mates.length>1?"":digits(NET.code))+"<button class='cb' id='cleave'>"+zy("離開")+"<small>Stop playing together</small></button>");$("cleave").onclick=function(){NET.leave();mateGone();$("cpanel").classList.add("hide");say("再見","Bye bye!")};return}
 panel("<h2>"+zy("一起玩")+"<small>Up to three players. Everyone needs internet.</small></h2><button class='cb' id='chost'>"+zy("開房間")+"<small>Make a room, get a number</small></button><button class='cb b2' id='cjoin'>"+zy("加入")+"<small>Join: type the number</small></button>");
 $("chost").onclick=function(){roomUp=false;tryN=1;panel("<h2>"+zy("等一下")+"<small>Opening the room…</small></h2>");NET.host()};$("cjoin").onclick=function(){typed="";pad()}}
function pad(msg){panel("<h2>"+zy("號碼")+"<small>"+(msg||"Type the 4 numbers from the other screen")+"</small></h2>"+digits(typed)+"<div class='keys'>"+[1,2,3,4,5,6,7,8,9,"⌫",0].map(function(k){return "<button data-k='"+k+"'>"+k+"</button>"}).join("")+"</div>");
 [].forEach.call($("cbox").querySelectorAll("[data-k]"),function(b){b.onclick=function(){var k=b.dataset.k;if(k==="⌫")typed=typed.slice(0,-1);else if(typed.length<4)typed+=k;if(typed.length===4){var c=typed;typed="";NET.join(c)}else pad()}})}
var roomUp=false,tryN=1,linkT;
function trouble(step,why,again){panel("<h2>"+zy("沒有連上")+"<small>"+(step?"Step "+step+" of 3. ":"")+why+"</small></h2>"+(again?"<button class='cb' id='cagain'>"+zy("再試一次")+"<small>Try again</small></button>":""));if(again)$("cagain").onclick=again}
/* which meeting services answered: a grown-up can read this line out or photograph it */
function svc(s){return "<p class='svc' id='csvc'>"+(s||(NET.info?NET.info():""))+"</p>"}
setInterval(function(){var e=$("csvc");if(e&&NET.info&&NET.info())e.textContent=NET.info()},700);
NET.on=function(k,d,f){clearTimeout(linkT);
 if(k==="room"){roomUp=true;panel("<h2>"+zy("房間號碼")+"<small>Type this on the other tablet or phone</small></h2>"+digits(d)+"<p class='wait'>"+zy("等朋友來")+"<small>Waiting for your friend…</small></p>"+svc())}
 else if(k==="waiting"||k==="linking")panel("<h2>"+zy("連線")+"<small>"+(k==="linking"?"Step 3 of 3. Found your friend! Joining…":tryN>1?"Step 1 of 3. Trying again ("+tryN+" of 3)…":"Step 2 of 3. Looking for the room…")+"</small></h2>"+svc());
 else if(k==="step"){tryN=d.n;if(!(NET.isHost&&roomUp))panel("<h2>"+zy("連線")+"<small>Step 1 of 3. Trying again ("+d.n+" of 3)…</small></h2>"+svc())}
 else if(k==="live"){sendT=0;tryN=1;linkT=setTimeout(function(){if(NET.live&&!mate)trouble(3,"The other tablet was found but is not answering. Keep the game open and awake on both tablets.")},15000);$("cpanel").classList.add("hide");if(!st.started)$("go").click()}
 else if(k==="msg")duoMsg(d,f);
 else if(k==="gone"){var m=byN(d.n),w=m&&m.who;mateGone(d.n);if(m)say("朋友離開了",w==="friend"?"One friend went home.":NAMES[w][0]+" went home.")}
 else if(k==="noroom")pad("Step 2 of 3. No room with that number. Is the number right? Three can play at most.");
 else if(k==="net"){tryN=1;var h=NET.isHost,c=NET.code;trouble(d&&d.step||1,d&&d.step?"The tablets found each other but could not link. Try the same Wi-Fi on both.":d&&d.off?"This tablet is offline. Turn on Wi-Fi first.":"None of the free meeting services answered on this tablet. Something here may block them: Screen Time limits, a VPN or this Wi-Fi."+svc(d&&d.why),function(){if(h){roomUp=false;NET.host()}else NET.join(c)})}
 else if(k==="retry"){if(mate){mateGone();say("連線","Connecting again…")}}
 else if(k==="lost"){mateGone();say("朋友離開了",d&&d.bye?"Your friend went home.":"Your friend is not connected.")}};
$("hszh").innerHTML=zy("數到十五");$("bCoop2").innerHTML=zy("一起玩")+"<small>Together</small>";$("bCoop").innerHTML="<i class='em'>👫</i><span>"+zy("一起玩")+"<small>Together</small></span>";$("bCoop2").onclick=coopMenu;

/* ---------- the new places on two tablets ---------- */
/* where the second player sits or stands when two use one toy: [sideways, forward]. The third one has a place in TRE, or rides on top of the first. */
var TRE={z_hop:[0,0],z_fish:[-1.5,0],z_man:[-2.2,1.4],z_fire:[-1.7,.3],z_jump:[-1.05,0],z_shake:[-2.4,2.2],z_kite:[-1.9,.3],z_ham:[-1.7,0],z_tea:[0,0]};
var TWO={z_boat:[0,-1.75],z_hop:[0,0],z_fish:[1.5,0],z_sled:[0,-1.7],z_man:[2.2,1.4],z_skate:[0,0],z_fire:[1.7,.3],z_jump:[1.05,0],z_swing:[2.1,0],z_shake:[2.4,2.2],z_kite:[1.9,.3]};
var ox=0,oy=0,oz=0,quiet=false,MF=null,balls2=[];
/* my shown place = where the toy is + the second seat */
function seatTwo(id){ox=oy=oz=0;if(!st.act||!st.act.two)return;var q=st.act.two===2?TRE[id]:TWO[id];if(!q){oy=st.act.two===2?1.15*ease2(st.t/.8):0;return}if(id==="z_skate"){ox=2*(RINK[0]-st.x);oz=2*(RINK[1]-st.z);return}
 var u=ease2(st.t/.8),s=Math.sin(st.h),c=Math.cos(st.h);if(id==="z_kite"||id==="z_swing"||id==="z_jump"){s=id==="z_kite"?0:0;c=id==="z_kite"?-1:1}ox=(c*q[0]+s*q[1])*u;oz=(-s*q[0]+c*q[1])*u;
 if(id==="z_sled")oy=landY(st.x+ox,st.z+oz)-landY(st.x,st.z);
 if(id==="z_man"||id==="z_shake"){var T=id==="z_man"?[-1.2,-22.4]:OTREE;st.h=Math.atan2(T[0]-st.x-ox,T[1]-st.z-oz)}}
/* on one boat, sled, swing or jelly the friend is drawn exactly in the other seat, whatever the internet delay */
function lockSeat(){mates.forEach(function(m){var T=m.to&&TOY[m.toy];if(T&&T.seat&&RIDE[m.toy].t>0){var q=T.seat(m.two|0);m.x=q[0];m.y=q[1];m.z=q[2];m.h=q[3]}});var id=st.act&&st.act.id;if(!id||!/boat|sled|swing|jump/.test(id))return;var my=st.act.two|0,used=[my],k=[ox,oy,oz];
 mates.forEach(function(m){if(m.toy!==id)return;var s=m.two;if(used.indexOf(s)>=0)s=[0,1,2].filter(function(i){return used.indexOf(i)<0})[0];used.push(s);st.act.two=s;seatTwo(id);m.x=st.x+ox;m.y=st.y+oy;m.z=st.z+oz;m.h=st.h});
 st.act.two=my;ox=k[0];oy=k[1];oz=k[2]}
/* start a toy; friends who stand close join in. On a toy that is in use I take the free place. */
function funStart(id){stop();begin(funOf(id));if(ALONE[id]||!TWO[id])return;var u=mates.filter(function(m){return m.toy===id}).map(function(m){return m.two});
 if(u.length){st.act.two=[0,1,2].filter(function(i){return u.indexOf(i)<0})[0];return}
 mates.filter(function(m){return !m.busy&&gap(m)<4.5}).sort(function(a,b){return gap(a)-gap(b)}).forEach(function(m,i){toMate({t:"fun",id:id,s:i+1},m)})}
function toyBy(id){return mates.some(function(m){return m.toy===id})}
/* the other player uses a toy without me: move that toy here too, silently */
function asMate(fn){var k=[st,body,head,legs,eyes];st=MF.st;body=MF.b;head=MF.h;legs=MF.l;eyes=MF.e;quiet=true;try{fn()}finally{quiet=false;st=k[0];body=k[1];head=k[2];legs=k[3];eyes=k[4]}}
function mateFun(dt,now){var L0=mates.filter(function(m){return m.toy&&!(st.act&&st.act.id===m.toy)}).sort(function(a,b){return a.two-b.two||a.n-b.n}),mate=L0[0]||null,id=mate?mate.toy:null;
 if(!MF&&id){var L=function(){return new THREE.Group()};MF={b:L(),h:L(),l:[L(),L(),L(),L()],e:[],id:null,st:{act:null}}}
 if(!MF)return;
 if(MF.id!==id){if(MF.id&&!(st.act&&st.act.id===MF.id))asMate(function(){funEnd(MF.id)});MF.id=id;if(id){MF.st={x:mate.x,y:0,z:mate.z,h:mate.h,t:0,act:{id:id,a:funOf(id)}};asMate(function(){funBegin(id)})}}
 if(id){MF.st.t+=dt;if(Math.abs(MF.st.t-mate.toyT)>.5)MF.st.t=mate.toyT;mate.toyT+=dt;asMate(function(){funPose(id,MF.st.t,dt,now)})}}
/* snowballs: whoever is hit decides, so walking away dodges them */
function throwBall(x,y,z,tx,tz,mine){var d=Math.hypot(tx-x,tz-z),T=Math.max(.45,d/11),m=M("s","#ffffff",scene,x,y,z,.17);balls2.push({m:m,t:0,T:T,a:[x,y,z],b:[tx,.9+landY(tx,tz),tz],mine:mine})}
function snowThrow(){if(!mate||st.act)return;st.go=null;aim(mate.x,mate.z);throwBall(st.x,st.y+1.2,st.z,mate.x,mate.z,true);slide(500,900,.2,.03);legs[0].rotation.x=-1.6;NET.send({t:"snow",n:mate.n,x:Math.round(mate.x*100)/100,z:Math.round(mate.z*100)/100})}
function ballStep(dt){for(var i=balls2.length-1;i>=0;i--){var b=balls2[i],u;b.t+=dt;u=Math.min(1,b.t/b.T);b.m.position.set(mix(b.a[0],b.b[0],u),mix(b.a[1],b.b[1],u)+Math.sin(u*3.14)*1.1,mix(b.a[2],b.b[2],u));
 if(u>=1){scene.remove(b.m);balls2.splice(i,1);for(var n=0;n<9;n++)puff("#ffffff",b.b[0],b.b[1],b.b[2],rnd(-1.6,1.6),rnd(.4,1.8),rnd(-1.6,1.6),.09,.6,5);note(240,.12,.06);if(!b.mine){if(Math.hypot(st.x-b.b[0],st.z-b.b[2])<1){wob=.7;say("雪球打到你","Snowball! Throw one back!")}else say("躲開了","You dodged it!")}}}}
/* the other player lit a lantern, rang a stone, found a ghost or a treasure */
function worldMsg(m,src){var i=m.i|0;if(m.t==="here"){mateHere(src);return true}if(m.t==="pals"){palGet(m.p);return true}
 if(m.t==="x"){if(m.o&&typeof m.o==="object"&&plugMsg[m.o.k])safe(plugMsg[m.o.k],m.o);return true}if(m.t==="mat"){matTake(i,true);return true}
 if(m.t==="fun"){var f=funOf(m.id);if(f&&!busy()&&!st.act&&gap(src)<7&&!playing()){stop();begin(f);st.act.two=m.s===2?2:1}return true}
 if(m.t==="snow"){if(typeof m.x==="number"&&typeof m.z==="number"&&Math.abs(m.x)<40&&Math.abs(m.z)<40)throwBall(src.x,src.y+1.2,src.z,m.x,m.z,m.n!==undefined&&m.n!==(NET.me|0));return true}
 if(m.t==="lamp"){if(lampM[i])lampOn(i);return true}if(m.t==="tone"){if(stones[i])ring(i);return true}
 if(m.t==="boo"){if(ghosts[i]&&!ghosts[i].found)boo(i);return true}if(m.t==="find"){if(finds[i]&&finds[i].g.visible)take(i,true);return true}
 return false}
function tell(t,i){if(mate)NET.send({t:t,i:i})}

/* ---------- playing in the new places ---------- */
var OWNY={climb:1,z_boat:1,z_hop:1,z_sled:1,z_jump:1,z_swing:1};
function funOf(id){return FUN.filter(function(f){return f[0]===id})[0]}
function slide(f1,f2,d,v,w){if(quiet||KAKit.muted())return;try{var c=KAKit.ac();if(!c)return;var o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=w||"sine";o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)}catch(e){}}
function boing(k){slide(150*(k||1),420*(k||1),.28,.06,"triangle")}
function aim(x,z){st.h=Math.atan2(x-st.x,z-st.z)}
function ease2(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
function mix(a,b,u){return a+(b-a)*u}
function funBegin(id){var f=funOf(id);st.x=f[8];st.z=f[9];if(HOMEFUN[id]){homeBegin(id);return}
 if(id==="z_boat")aim(22,2);if(id==="z_fish")aim(22,2);if(id==="z_sled")aim(HILL[0],HILL[1]);if(id==="z_man"){aim(-1.2,-22.4);manB.forEach(function(m){m.scale.setScalar(.01)});manF.visible=false}
 if(id==="z_fire")aim(FIRE[0],FIRE[1]);if(id==="z_shake")aim(OTREE[0],OTREE[1]);if(id==="z_jump")aim(JELLY[0],JELLY[1]);if(id==="z_kite")st.h=Math.PI;if(id==="z_swing")aim(SWING[0],SWING[1])}
/* put every toy back, and the capybara on safe ground */
function funEnd(id){var f=funOf(id);if(HOMEFUN[id]){st.x=f[8];st.z=f[9];homeEnd(id);return}if(id==="z_hop"&&st.t>=f[5]){st.x=24.6;st.z=8.8}else if(id!=="z_sled"&&id!=="z_skate"&&id!=="z_kite"){st.x=f[8];st.z=f[9]}else if(id==="z_sled"&&st.t<f[5]){st.x=f[8];st.z=f[9]}
 st.y=landY(st.x,st.z);boat.position.set(18.2,.1,2);boat.rotation.y=0;sled.position.set(3.6,0,-18);sled.rotation.set(0,0,0);swg.rotation.x=sw2g.rotation.x=0;jel.scale.set(1,1,1);kite.visible=string.visible=false;shk.rotation.z=0;fish.forEach(function(g){g.position.y=-1});
 manB.forEach(function(m,k){m.scale.setScalar([.6,.43,.31][k])});manF.visible=true}
function funPose(id,t,dt,now){var k,u,a,w=Math.sin(t*9);if(HOMEFUN[id]){homePose(id,t,dt,now);return}
 if(id==="z_boat"){u=ease2((t-.8)/9.2);a=3.1416+u*6.2832;var bx=22+Math.cos(a)*3.8,bz=2+Math.sin(a)*3.8,on=ease2(t/.8)*(1-ease2((t-10.2)/.8));boat.position.set(bx,.1+Math.sin(now*2)*.04,bz);boat.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a));boat.rotation.z=Math.sin(now*1.7)*.05;
  st.x=mix(16.2,bx,on);st.z=mix(2,bz,on);st.y=on*.32+Math.sin(on*3.14)*.5;if(on>.9)st.h=boat.rotation.y;body.position.y=-.2*on;legs.forEach(function(l,i){l.rotation.x=(i<2?-1.2:1.2)*on});if(on>.9&&Math.random()<dt*8)puff("#e8fbff",bx-Math.sin(st.h)*1.3,.15,bz-Math.cos(st.h)*1.3,rnd(-.4,.4),rnd(.2,.6),rnd(-.4,.4),.07,.8,1.5)}
 if(id==="z_hop"){if(st.act.two)t=Math.max(0,t-.62*st.act.two);var P=[[20.4,8.2]].concat(PADS,[[24.6,8.8]]),s=Math.min(4.999,t*.9);k=Math.floor(s);u=s-k;var j=ease2((u-.25)/.75);st.x=mix(P[k][0],P[k+1][0],j);st.z=mix(P[k][1],P[k+1][1],j);st.y=.14+Math.sin(j*3.1416)*1;st.h=Math.atan2(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1]);body.scale.y=u<.25?.86:1;legs.forEach(function(l,i){l.rotation.x=(i<2?-1:1)*Math.sin(j*3.14)*.9});if(st.act.k!==k){st.act.k=k;note([523,587,659,784,880][k],.25,.06);for(a=0;a<7;a++)puff("#c9f5ff",st.x,.2,st.z,rnd(-1,1),rnd(.8,1.8),rnd(-1,1),.05,.6,5)}}
 if(id==="z_fish"){head.rotation.x=.35;legs[0].rotation.x=-Math.abs(w)*.9;if(Math.random()<dt*9)puff("#ffcf7a",st.x+.4,.9,st.z+.9,rnd(0,.7),rnd(.8,1.6),rnd(.9,1.8),.05,1.1,4);fish.forEach(function(g,i){var q=((t*.8+i*.27)%1),c=[20.2+i*.75,-1.1+((i*7)%3)*.4];g.position.set(c[0]+q*1.1-.5,-.2+Math.sin(q*3.1416)*1.25,c[1]);g.rotation.set(0,1.57,0);g.rotation.order="YXZ";g.rotation.x=(q-.5)*2.2;if(q<.06&&Math.random()<.4){puff("#e8fbff",g.position.x,.2,c[1],rnd(-.6,.6),rnd(.8,1.6),rnd(-.6,.6),.06,.6,4)}})}
 if(id==="z_sled"){var fx=5.2,fz=-17.6,tx=HILL[0],tz=HILL[1]+.2;if(t<2.4){u=ease2(t/2.4);st.x=mix(fx,tx,u);st.z=mix(fz,tz,u);aim(tx,tz-1);legs.forEach(function(l,i){l.rotation.x=(i===0||i===3?1:-1)*Math.sin(t*13)*.6});st.y=landY(st.x,st.z);body.rotation.x=-Math.sin(Math.min(1,u*1.1)*3.14)*.4;sled.position.set(st.x-Math.sin(st.h)*1.2,landY(st.x,st.z+1.2),st.z+1.2);sled.rotation.set(-body.rotation.x*-1,3.14,0)}
  else{u=Math.max(0,(t-3)/3.1);u=Math.min(1,u);u=u<.55?u*u*1.55:1-Math.pow(1-u,2)*2.62;u=Math.min(1,u);st.x=mix(tx,4.4,u);st.z=mix(tz,-13.8,u);st.h+=(Math.atan2(4.4-tx,-13.8-tz)-st.h)*Math.min(1,dt*9);var y0=landY(st.x,st.z),y1=landY(st.x,st.z+.5),pit=Math.atan2(y0-y1,.5);st.y=y0+.2;body.position.y=-.24;body.rotation.x=pit;legs.forEach(function(l,i){l.rotation.x=i<2?-1.3:1.3});sled.position.set(st.x,y0,st.z);sled.rotation.set(pit,st.h,0);sled.rotation.order="YXZ";if(t>3&&t<6&&!st.act.s){st.act.s=1;slide(900,260,1.6,.04)}if(t>3.1&&t<6)for(k=0;k<2;k++)puff("#ffffff",st.x+rnd(-.5,.5),st.y,st.z-.6,rnd(-1.2,1.2),rnd(.5,1.6),rnd(-1.6,-.4),.09,.7,3)}}
 if(id==="z_man"){head.rotation.x=.2;legs[0].rotation.x=-.9+w*.35;legs[1].rotation.x=-.9-w*.35;body.rotation.x=-.18;manB.forEach(function(m,i){m.scale.setScalar([.6,.43,.31][i]*Math.max(.01,ease2((t-i*1.5)/1.4)));if(t>i*1.5&&st.act.k!==undefined&&st.act.k<i||t>0&&st.act.k===undefined){st.act.k=i;note([392,494,587][i],.3,.06)}});if(t<4.6&&Math.random()<dt*22)puff("#ffffff",-1.2+rnd(-.5,.5),.3+t*.35,-21.9,rnd(-.8,.8),rnd(.3,1),rnd(-.2,.8),.07,.7,3);if(t>4.6&&!manF.visible){manF.visible=true;if(!quiet)KAKit.sfx("win")}if(t>4.6){body.position.y=Math.abs(Math.sin(t*7))*.2}}
 if(id==="z_skate"){u=ease2(t/1);a=t*1.5;var sx=RINK[0]+Math.cos(a)*1.55,sz=RINK[1]+Math.sin(a)*1.55;st.x+=(sx-st.x)*Math.min(1,dt*4+(t>1?1:0));st.z+=(sz-st.z)*Math.min(1,dt*4+(t>1?1:0));st.h=t>4.6?st.h+dt*11:Math.atan2(-Math.sin(a),Math.cos(a));body.rotation.z=t>4.6?0:-.16;body.position.y=t>4.6?.05:0;legs.forEach(function(l,i){l.rotation.x=t>4.6?0:Math.sin(t*4+i*1.6)*.5});if(Math.random()<dt*14)puff("#ffffff",st.x,.1,st.z,rnd(-.5,.5),rnd(.2,.7),rnd(-.5,.5),.045,.6,2)}
 if(id==="z_fire"){body.position.y=-.3;legs[0].rotation.x=legs[1].rotation.x=-1.4;legs[2].rotation.x=legs[3].rotation.x=1.4;head.position.y=.82;eyes.forEach(function(e){e.scale.y=t%2<1.5?.15:1});head.rotation.z=Math.sin(t*1.2)*.08;if(Math.random()<dt*2)puff("#ffb3c9",st.x,1.6,st.z,rnd(-.2,.2),.5,0,.08,1.4,0);if(Math.random()<dt*1.5)note(rnd(90,140),.06,.05)}
 if(id==="z_jump"){var on=ease2(t/.6)*(1-ease2((t-5.7)/.6)),c=(t-.6)*3.1,b=Math.abs(Math.sin(c)),hi2=1+Math.min(1.5,t*.35),nb=Math.floor(c/3.1416);st.x=mix(6,JELLY[0],on);st.z=mix(23.6,JELLY[1],on);var in2=t>.6&&t<5.7;st.y=(in2?.75+b*hi2:Math.sin(on*3.14)*1+on*.75);jel.scale.set(1+(in2&&b<.35?.12:0),in2?1-(1-Math.min(1,b*2.2))*.4:1,1+(in2&&b<.35?.12:0));
  if(in2){if(nb!==st.act.k){st.act.k=nb;boing(1+nb*.12)}if(nb%2===1){body.rotation.x=(c%3.1416)/3.1416*-6.2832;body.position.y=.7*(1-Math.cos(body.rotation.x));body.position.z=-.7*Math.sin(body.rotation.x)}else{body.rotation.x=0;body.position.set(0,0,0);body.rotation.z=Math.sin(c*2)*.25}legs.forEach(function(l,i){l.rotation.x=(i<2?-1:1)*b*1.1})}else{body.rotation.set(0,0,0);body.position.set(0,0,0)}}
 if(id==="z_swing"){var on=ease2(t/.7)*(1-ease2((t-7.4)/.6)),amp=.85*Math.min(1,t/2.5)*(1-ease2((t-6)/1.4)),an=Math.sin(t*2.3)*amp;swg.rotation.x=sw2g.rotation.x=-an;st.x=6.4;st.z=mix(18.6,20+Math.sin(an)*2.4,on);st.y=on*(3.3-Math.cos(an)*2.4-.12)+Math.sin(on*3.14)*.3;if(t<.7)st.h=0;st.h=0;body.position.y=-.2*on;body.rotation.x=-an*on;legs.forEach(function(l,i){l.rotation.x=on*(i<2?-1.3:1.2)+an*.5});if(Math.floor(t*.732)!==st.act.k){st.act.k=Math.floor(t*.732);slide(500,900,.45,.025)}}
 if(id==="z_shake"){body.rotation.x=-.5;body.position.set(0,.12,-.1);legs[0].rotation.x=-1.2+w*.2;legs[1].rotation.x=-1.2-w*.2;if(t<2.4){shk.rotation.z=Math.sin(t*24)*.05;if(Math.random()<dt*7){a=rnd(0,6.28);puff("#ff9f2e",OTREE[0]+Math.cos(a)*1.1,2.1,OTREE[1]+Math.sin(a)*1.1,0,0,0,.16,2.2,7,true)}if(Math.random()<dt*12)puff("#8fcf66",OTREE[0]+rnd(-1,1),2.4,OTREE[1]+rnd(-1,1),rnd(-.4,.4),0,rnd(-.4,.4),.06,1.6,1.5)}else shk.rotation.z=0;if(t>2.4&&!st.act.k){st.act.k=1;if(held<3&&!quiet){held++;showHeld();KAKit.sfx("pop");mark("carry")}boing(1.4)}}
 if(id==="z_kite"){var kx=st.x+Math.sin(t*1.1)*1.5,ky=st.y+2.1+Math.sin(t*1.7)*.35+Math.min(1,t)*.4,kz=st.z-3.6;kite.visible=string.visible=true;kite.position.set(kx,ky,kz);kite.rotation.z=-Math.cos(t*1.1)*.4;st.h=Math.PI+Math.sin(t*1.1)*.12;head.rotation.x=-.35;legs.forEach(function(l,i){l.rotation.x=Math.sin(t*8+(i===0||i===3?0:3.14))*.25});var L=string.geometry.attributes.position;L.setXYZ(0,st.x,st.y+1.1,st.z-.9);L.setXYZ(1,kx,ky-.8,kz);L.needsUpdate=true}}

