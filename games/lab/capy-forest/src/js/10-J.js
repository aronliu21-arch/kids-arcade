var J=$("joy"),jid=null;
function jmove(e){var b=J.getBoundingClientRect(),m=b.width/2,x=(e.clientX-b.left-m)/m,y=(e.clientY-b.top-m)/m,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;$("knob").style.transform="translate("+x*m*.6+"px,"+y*m*.6+"px)"}
J.addEventListener("pointerdown",function(e){jid=e.pointerId;try{J.setPointerCapture(jid)}catch(x){}jmove(e)});
J.addEventListener("pointermove",function(e){if(e.pointerId===jid)jmove(e)});
function jend(){jid=null;joy.x=joy.y=0;$("knob").style.transform=""}
J.addEventListener("pointerup",jend);J.addEventListener("pointercancel",jend);
addEventListener("keydown",function(e){keys[e.key.toLowerCase()]=1;if(st.started&&!e.repeat&&!playing()){var m={e:"eat",q:"drink",z:"roll",f:"dig",c:"wash",t:"shake",x:"sleep",p:"flop",g:"friend",r:"stand"}[e.key.toLowerCase()];if(e.key===" "){e.preventDefault();jump()}if(m){e.preventDefault();act(m)}if(e.key.toLowerCase()==="v")$("bView").click()}});
addEventListener("keyup",function(e){keys[e.key.toLowerCase()]=0});
addEventListener("blur",function(){keys={};jend()});

/* ---------- loop ---------- */
function follow(dt,rate){if(Object.keys(ptr).length)return;var want=st.h+Math.PI,d=Math.atan2(Math.sin(want-st.yaw),Math.cos(want-st.yaw));st.yaw+=d*Math.min(1,dt*rate)}
function move(dt){
 if(st.ride){var rd=st.ride;rd.u=Math.min(1,rd.u+dt*rd.v/rd.len);var p=rd.c.getPointAt(rd.u),d=rd.c.getTangentAt(rd.u);st.x=p.x;st.y=p.y;st.z=p.z;st.h=Math.atan2(d.x,d.z);follow(dt,2);st.walk+=dt*9;var sw2=Math.sin(st.walk)*.6;legs[0].rotation.x=legs[3].rotation.x=sw2;legs[1].rotation.x=legs[2].rotation.x=-sw2;
  if(rd.u>=1){st.ride=null;reset();if(rd.end)rd.end()}return}
 if(st.fork)return;if(hs&&hs.me==="seek"&&hs.ph==="count"){st.go=null;return}var ix=joy.x+((keys.d||keys.arrowright)?1:0)-((keys.a||keys.arrowleft)?1:0),iy=joy.y+((keys.s||keys.arrowdown)?1:0)-((keys.w||keys.arrowup)?1:0),sp2=(st.run||keys.shift)?6:2.8,vx=0,vz=0;
 if(duoMove(dt,ix,iy)){st.mv=false;return}
 if(fol&&(st.go||Math.hypot(ix,iy)>.15)){fol=null;coSay("自己走囉","You walk by yourself now!")}
 var fm=fol&&folMove();
 if(Math.hypot(ix,iy)>.15){if(st.top){doHint("down");return}if(iy<0&&Math.abs(ix)<.5)follow(dt,.8);if(st.act||st.go)stop();mark2.visible=false;var c=Math.cos(st.yaw),s=Math.sin(st.yaw),l=Math.max(1,Math.hypot(ix,iy));vx=(ix*c+iy*s)/l;vz=(-ix*s+iy*c)/l}
 else if(fm){vx=fm[0];vz=fm[1];sp2=fm[2];st.lock=true}
 else if(st.go){var dx=st.go.x-st.x,dz=st.go.z-st.z,d=Math.hypot(dx,dz);if(st.go.then)sp2=Math.max(sp2,4.5,Math.min(9,d));if(st.go.far)sp2=Math.max(3,Math.min(9,d*2));st.go.t=(st.go.t||0)+dt;
  if(d<.15||(st.go.far&&d<.6)||st.go.t>14){var a=st.go.then,climb=st.go.up;st.go=null;mark2.visible=false;if(climb){doHint("up");return}if(a)begin(a)}else{var k=Math.min(1,d/(sp2*dt));vx=dx/d*k;vz=dz/d*k}}
 var moving=Math.hypot(vx,vz)>.01;
 if(moving){st.x+=vx*sp2*dt;st.z+=vz*sp2*dt;var want=Math.atan2(vx,vz),diff=Math.atan2(Math.sin(want-st.h),Math.cos(want-st.h));st.h+=diff*Math.min(1,dt*12);
  SOLID.forEach(function(o){var ax=st.x-o[0],az=st.z-o[1],q=Math.hypot(ax,az)||1,need=o[2]+.35;if(q<need){st.x=o[0]+ax/q*need;st.z=o[1]+az/q*need;if(st.go||fm){st.x+=az/q*sp2*dt*.8;st.z-=ax/q*sp2*dt*.8}}});
  if(hs&&hs.z){var hx=st.x-hs.z.x,hy=st.z-hs.z.z,hd=Math.hypot(hx,hy);if(hd>12.5&&hd<20){st.x=hs.z.x+hx/hd*12.5;st.z=hs.z.z+hy/hd*12.5}}
  var far=Math.hypot(st.x,st.z);if(room){if(room.clamp){var rc=room.clamp(st.x,st.z);st.x=rc[0];st.z=rc[1]}}else if(far>LIMIT){st.x*=LIMIT/far;st.z*=LIMIT/far}
  st.walk+=dt*sp2*3.4;
  if(st.lock&&!near(7.1,-2.2,1.3))st.lock=false;
  if(!st.lock&&!(st.go&&(st.go.then||st.go.up))&&onStairs(vx,vz)){doHint("up");return}}
 if(fm||st.go&&!st.go.then||st.go&&st.go.t>1)follow(dt,1.2);st.mv=moving;
 if(!st.top&&!(st.act&&OWNY[st.act.id])){var ly=landY(st.x,st.z);st.y+=(ly-st.y)*Math.min(1,dt*12);if(ly<-.2&&moving&&Math.random()<dt*14)puff("#e8fbff",st.x+rnd(-.5,.5),.15,st.z+rnd(-.5,.5),rnd(-.6,.6),rnd(.5,1.2),rnd(-.6,.6),.06,.6,4)}
 if(!st.act){var sw=moving?Math.sin(st.walk)*.65:0;legs[0].rotation.x=legs[3].rotation.x=sw;legs[1].rotation.x=legs[2].rotation.x=-sw;body.position.y=moving?Math.abs(Math.sin(st.walk))*(mood.z.id==="orchard"?.26:.07):0}}
var last=performance.now(),camT=new THREE.Vector3(0,.8,1);
var paused=false;function frame(now){requestAnimationFrame(frame);if(paused||playing()){if(!paused)poseOut(Math.min(.05,(now-last)/1000));last=now;return}var dt=Math.min(.05,(now-last)/1000);last=now;step(dt,now/1000)}
function step(dt,now,skip){
 if(st.started)move(dt);
 if(st.act){st.t+=dt;pose(dt,now)}
 if(!st.act||st.act.id!=="sleep")ears.forEach(function(e,i){e.rotation.z=Math.sin(now*2+i*2)>.96?Math.sin(now*30)*.25:0});
 if(!st.act&&!st.go){var bl=(now%4)<.12?.12:1;eyes.forEach(function(e){e.scale.y=bl})}
 pals.forEach(function(P){palStep(P,dt,now)});
 jumpStep(dt);duoStep(dt,now);mateFun(dt,now);ballStep(dt);palSend(dt);bubStep(dt);guide(dt);
 capy.position.set(st.x+ox,st.y+jy+oy,st.z+oz);capy.rotation.y=st.h;shadow.position.set(st.x,.03,st.z);shadow.rotation.y=st.h;
 if(st.started){hints();gems.forEach(function(g,i){g.rotation.y+=dt*2;if(g.visible&&Math.hypot(st.x-g.position.x,st.z-g.position.z)<.9&&Math.abs(st.y+.45-g.position.y)<.6){g.visible=false;mem.gems[i]=1;save();KAKit.sfx("win");say("找到寶石","You found a gem!");mark("gem1");if(Object.keys(mem.gems).length===GEMS.length)mark("gems")}})}
 waterT.offset.set(now*.02,Math.sin(now*.4)*.05);rings.forEach(function(m,i){var u=(now*.35+i/3)%1;m.scale.setScalar(.25+u*1.5);m.material.opacity=(1-u)*.5});
 var br=Math.sin(now*2.4);torso.scale.set(1+br*.012,1+br*.022,1);whisk.rotation.x=Math.sin(now*9)*.06*(Math.sin(now*1.3)>0?1:.2);
 sun.position.set(st.x+6,9,st.z+4);sun.target.position.set(st.x,0,st.z);
 if(Math.random()<dt*5)steam();
 petals.forEach(function(p){var q=p.m.position;q.y-=p.s*dt*mood.fv;q.x+=Math.sin(now+p.p)*dt*.5;p.m.rotation.y+=dt*2;p.m.rotation.x+=dt*p.s;if(q.y<0)q.y=7;if(q.y>7)q.y=0;if(q.x-st.x>12)q.x-=24;if(q.x-st.x<-12)q.x+=24;if(q.z-st.z>12)q.z-=24;if(q.z-st.z<-12)q.z+=24});
 worldStep(dt,now);homeStep(dt,now);plugFrame(dt,now);
 for(var i=parts.length-1;i>=0;i--){var q=parts[i];q.life-=dt;q.vy-=q.g*dt;q.m.position.x+=q.vx*dt;q.m.position.y+=q.vy*dt;q.m.position.z+=q.vz*dt;if(q.floor&&q.m.position.y<.1){q.m.position.y=.1;q.vx=q.vy=q.vz=0}if(q.life<=0){scene.remove(q.m);parts.splice(i,1)}}
 camT.lerp(new THREE.Vector3(st.x,st.y+.8,st.z),Math.min(1,dt*5));
 if(!st.started)st.yaw+=dt*.12;
 if(st.first){var fx=Math.sin(st.h),fz=Math.cos(st.h);cam.position.set(st.x+fx*1.35,st.y+1.35,st.z+fz*1.35);cam.lookAt(st.x+fx*5,st.y+1,st.z+fz*5)}
 else{var d=st.started?st.dist*(cam.aspect<.8?1.2:1):6.5,cp=Math.cos(st.pitch);cam.position.set(camT.x+Math.sin(st.yaw)*cp*d,camT.y+Math.sin(st.pitch)*d,camT.z+Math.cos(st.yaw)*cp*d);cam.lookAt(camT)}
 trees.forEach(function(g){var d=Math.hypot(g.position.x-cam.position.x,g.position.z-cam.position.z);g.visible=d>6&&d<40});
 if(!skip)R.render(scene,cam)}
/* first visit: a hand points at walk, then jump, then the map. No reading needed. */
var GUIDE=[["joy","推這裡走路","Push here to walk",function(){return Math.hypot(st.x,st.z-1)>1.6}],["bJump","按這裡跳","Tap here to jump",function(){return jy>.2}],["bMap","看地圖","Open the map",function(){return !$("map").classList.contains("hide")||mood.z!==ZONES[0]}]],gT=0,gN=0,gS=-1;
function guide(dt){var n=mem.tut||0,H=$("hand");if(n>=GUIDE.length||!st.started||playing()||hs){if(gS>=0){gS=-1;H.classList.add("hide")}return}
 var g=GUIDE[n];if(gS!==n){gS=n;gT=2.8;gN=0;H.classList.add("hide")}
 gT-=dt;if(g[3]()){mem.tut=n+1;save();H.classList.add("hide");KAKit.sfx("ding");return}
 if(gT<=0){if(gN++>=3){mem.tut=n+1;save();H.classList.add("hide");return}gT=9;H.classList.remove("hide");var r=$(g[0]).getBoundingClientRect();H.style.left=(r.left+r.width/2)+"px";H.style.top=(r.top+r.height*.45)+"px";if(!st.act)say(g[1],g[2])}}
var shift=0;
function size(){var w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;
 var bh=$("bar").offsetHeight||0;shift=h<430?20:bh*.45;cam.setViewOffset(w,h,0,shift,w,h);cam.updateProjectionMatrix();
 J.style.bottom="16px";$("bJump").style.bottom=(bh+18)+"px";outB=h<430?bh+14:bh+92;$("bCoop").style.bottom=(16+(h<430?96:104)+12)+"px";/* left side, from the joystick up: friend, second friend, map, follow. Two columns when the screen is low. */
 var lo=h<430,y=16+(lo?96:104)+(lo?72:78),two=mates.length>1;[["bCoopB",two],["bMap",true],["bFollow",EASY]].forEach(function(q,i){var s=$(q[0]).style;if(lo&&q[0]!=="bMap"){s.left="106px";s.bottom=q[0]==="bCoopB"?"124px":"184px";return}s.bottom=y+"px";if(q[1])y+=q[0]==="bFollow"?72:64;if(q[0]==="bMap"){var bg=$("bag").style;bg.bottom=w<=520?y+"px":""}})}
addEventListener("resize",size);

/* ---------- screens ---------- */
$("title").innerHTML=zy("水豚櫻花森林");$("sub").innerHTML=OWNER+" "+zy("的小水豚");$("own").textContent=OWNER+"’s capybara";$("how").innerHTML=zy("點地上走路，按一個按鈕做事。");
$("go").innerHTML=zy("開始")+"<small style='font-size:14px;font-weight:700'>Start</small>";
ACTS.forEach(function(a){var b=document.createElement("button");b.dataset.id=a[0];b.setAttribute("aria-label",a[2]);b.innerHTML=pic(a[0])+zy(a[1])+"<small>"+a[2]+"</small>";b.onclick=function(){act(a[0])};$("bar").appendChild(b)});
function tool(id,zh,en){$(id).innerHTML=zy(zh)+"<small>"+en+"</small>"}
/* nine actions + Change = 10 buttons; an older save keeps its own picks and gets the rest filled in */
var SLOTS=EASY?6:9;mem.slots=(mem.slots||[]).slice(0,SLOTS);["eat","bath","play","sleep","poop","drink","roll","shake","dig","shower","wash","stand","flop","orange"].forEach(function(i){if(mem.slots.length<SLOTS&&mem.slots.indexOf(i)<0)mem.slots.push(i)});
var swap=document.createElement("button");swap.id="swap";swap.setAttribute("aria-label","Change buttons");swap.innerHTML=zy("換")+"<small>Change</small>";$("bar").appendChild(swap);
function slots(){[].forEach.call($("bar").children,function(b){var i=mem.slots.indexOf(b.dataset.id);if(b===swap)return;b.classList.toggle("off",i<0);b.style.order=i})}
function picker(){$("ptitle").innerHTML=zy("選九個")+" Pick 9 buttons";var g=$("grid");g.innerHTML="";
 ACTS.forEach(function(a){var b=document.createElement("button"),sel=mem.slots.indexOf(a[0])>=0;b.dataset.p=a[0];b.className=sel?"sel":"";b.innerHTML=pic(a[0])+zy(a[1])+"<small>"+a[2]+"</small>";
  b.onclick=function(){var i=mem.slots.indexOf(a[0]);if(i>=0)return;var old=mem.slots.shift();mem.slots.push(a[0]);save();KAKit.sfx("pop");picker();slots()};g.appendChild(b)});
 $("pick").classList.remove("hide")}
swap.onclick=picker;$("pdone").onclick=function(){$("pick").classList.add("hide")};slots();
function sound(){tool("bSound",KAKit.muted()?"靜音":"聲音",KAKit.muted()?"Muted":"Sound")}
tool("bView","視角","View");
$("score").onclick=function(){book();$("list").classList.remove("hide")};
$("lprev").onclick=function(){page=(page+3)%4;book()};$("lnext").onclick=function(){page=(page+1)%4;book()};
$("bMap").innerHTML="<i class='em'>🗺️</i><span>"+zy("地圖")+"<small>Map</small></span>";$("bMap").onclick=mapOpen;$("mclose").onclick=function(){$("map").classList.add("hide")};
$("close").onclick=function(){$("list").classList.add("hide")};tool("bColor","顏色","Color");sound();score();
$("bView").onclick=function(){st.first=!st.first;head.visible=!st.first};
$("bColor").onclick=function(){mem.color=(mem.color+1)%COATS.length;paint();save();KAKit.sfx("pop")};
$("bSound").onclick=function(){KAKit.muted(!KAKit.muted());sound();if(KAKit.muted())try{KAVoice.stop()}catch(e){}};
$("voice").onclick=function(){try{KAVoice.picker()}catch(e){}};
var music;
$("go").onclick=function(){st.started=true;st.yaw=0;$("start").classList.add("hide");["top","bar","joy","bCoop","bJump","bMap","bag"].forEach(function(i){$(i).classList.remove("hide")});$("kaVer").style.display="none";size();say("歡迎！","Welcome to the forest!");
 if(!music){music=1;band()}};
if(REAL)realSet(true);size();requestAnimationFrame(frame);
window.__test={gl:function(){return {lost:R.getContext().isContextLost(),cam:cam.position.toArray().concat(camT.toArray()),pos:[st.x,st.y,st.z,st.yaw,st.dist],calls:R.info.render.calls}},builds:function(){return {track:trN(),on:trOn,air:shared.count("ba.air"),cloth:bHas("ba.cloth"),cars:fwN(),held:cabHeld,jets:jN(),show:jShow,round:radR,wet:radWet(),up:!!radUp,rings:trRing.map(function(m){return [m.position.x,m.position.z]}),carAt:FWS,jetAt:JETS.map(function(j){return [j.x,j.z]}),sites:{bal:[BALP[0],BALP[1]],wheel:S_FW.w(0,2.9),wheelC:[S_FW.x,S_FW.z],rad:radP,train:TRW},have:[have("wood"),have("flower"),have("lamp")]}},noZy:function(t){return t.split("").filter(function(c){return /[\u4e00-\u9fff]/.test(c)&&!ZY[c]})},find:function(){var b=$("bCoop"),u=FU[0];return {arrow:u.arr,a:u.ang,arrow2:FU[1].arr,face:!!b.querySelector(".fface"),far:b.classList.contains("far"),flag:!$("fflag").classList.contains("hide"),tag:!!(mate&&(mate.tag.visible||!$("fflag").classList.contains("hide")))}},real:function(on){realSet(on)},gifts:function(){return gAll()},hat:function(){return [wearing(),mate&&mate.hat]},baby:function(){return {x:+baby.x.toFixed(2),z:+baby.z.toFixed(2),out:baby.out,nap:baby.nap,days:babyDays(),fed:fed(),rocked:rocked(),size:+baby.s.toFixed(3),icon:bIcon}},mats:function(){return mats.map(function(m){return [m.k,+m.x.toFixed(2),+m.z.toFixed(2),m.wait>0?0:1]})},cam:function(){return +st.dist.toFixed(2)+(st.first?" eye":"")},info:function(){return {calls:R.info.render.calls,tris:R.info.render.triangles,geos:R.info.memory.geometries}},finds:function(){return finds.map(function(f){return [f.id,+f.x.toFixed(1),+f.z.toFixed(1),f.g.visible]})},solid:SOLID,place:goPlace,mem:mem,page:function(n){page=n;book();$("list").classList.remove("hide")},duo:function(){return {mate:!!mate,name:mate&&mate.who,gap:+gap().toFixed(2),seat:seat,mseat:mate&&mate.seat,riding:riding,carrying:!!carrying,hs:hs&&hs.me+":"+hs.ph,seeN:seeN,relay:NET.relay,live:NET.live,n:mates.length,who:mates.map(function(m){return m.who}),all:mates.map(function(m){return [m.n,+m.x.toFixed(2),+m.y.toFixed(2),+m.z.toFixed(2),m.busy,m.toy,m.two,m.bush]}),me:NET.me,fol:!!fol,coach:coLog,play:playing(),mpos:mate&&[+mate.x.toFixed(2),+mate.y.toFixed(2),+mate.z.toFixed(2)],bush:mates.some(function(m){return m.bush}),code:NET.code}},view:function(y,p,d){st.yaw=y;st.pitch=p;st.dist=d},walk:function(x,z){stop();st.go={x:x,z:z}},screen:function(x,y,z){cam.updateMatrixWorld();var v=new THREE.Vector3(x,y,z).project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},pals:function(){return pals.map(function(P){return [P.type,P.g.visible?P.mode:"away",+P.x.toFixed(1),+P.z.toFixed(1)]})},hint:function(i){doHint(i)},jump:jump,jy:function(){return +jy.toFixed(2)},go:function(x,z,y){stop();st.x=x;st.z=z;st.y=y||0},state:function(){return{ride:!!st.ride,fork:!!st.fork,top:!!st.top,y:st.y,held:held,screen:st.started?"play":"start",zone:mood.z.id,line:line.length,act:st.act&&st.act.id,going:!!st.go,done:count(),x:st.x,z:st.z}},act:act,
 solve:function(){if(!st.started)$("go").click();var a=ACTS.filter(function(q){return !mem.done[q[0]]})[0];if(a)act(a[0])},
 pause:function(){paused=true},unpause:function(){paused=false},run:function(sec){var n=Math.round(sec*30);for(var i=0;i<n;i++)step(1/30,performance.now()/1000+i/30,i<n-1)}};
})();
