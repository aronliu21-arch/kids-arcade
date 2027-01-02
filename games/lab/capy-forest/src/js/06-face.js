function face(P,x,z,dt){var want=Math.atan2(x-P.x,z-P.z);P.h+=Math.atan2(Math.sin(want-P.h),Math.cos(want-P.h))*Math.min(1,dt*7)}
function nearest(max){var best=null,bd=max;pals.forEach(function(P){if(!P.g.visible||taken(P)||P.next==="away"&&P.mode==="walk")return;var d=Math.hypot(P.x-st.x,P.z-st.z);if(d<bd){bd=d;best=P}});return best}
function free(){if(!partner)return;var P=partner;partner=null;P.shut=false;P.low=false;P.walking=false;P.head.position.z=P.hz;if(line.indexOf(P)>=0){P.mode="follow";return}P.mode="chill";P.t=rnd(2,5);P.stay=Math.max(P.stay,20)}
scene.traverse(function(o){if(o.isMesh&&!o.isInstancedMesh&&o.material.isMeshLambertMaterial&&!o.material.transparent&&o!==ground){o.receiveShadow=true;if(o.geometry!==petalG)o.castShadow=true}});
/* ---------- particles ---------- */
/* a picture of what is happening pops up over the capybara's head, for children who can't read */
var PIC={eat:"🍎",drink:"💧",bath:"♨️",shower:"🚿",pee:"🚽",poop:"💩",play:"⚽",sleep:"😴",roll:"🌀",dig:"⛏️",stand:"🙌",wash:"🧼",shake:"💦",flop:"😌",orange:"🍊",friend:"🐷",climb:"🧗",run:"🏃",
 v_hi:"👋",v_share:"🍎",v_play:"⚽",v_soak:"♨️",v_nap:"😴",v_follow:"🐾",v_bye:"👋",z_boat:"🦢",z_hop:"🐸",z_fish:"🐟",z_sled:"🛷",z_man:"⛄",z_skate:"⛸️",z_fire:"🔥",z_jump:"🍮",z_swing:"🎠",z_shake:"🌳",z_kite:"🪁",
 carry:"🧺",stash:"📦",tube:"🚇",t1:"⬆️",t2:"↪️",up:"🌉",slide:"🛝",down:"⬇️",see:"⚖️",push:"⬆️",off:"⬇️",d_boop:"👃",d_ball:"⚽",d_splash:"💦",stack:"🔝",hs:"🙈",games:"🎲",w_snow:"❄️",meadow:"🌸",pond:"🦢",snow:"⛄",grove:"🍄",orchard:"🍊"},picT={};
function pic(id){return PIC[id]?"<i class='em' aria-hidden='true'>"+PIC[id]+"</i>":""}
var bub=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,fog:false}));bub.visible=false;bub.renderOrder=5;scene.add(bub);
function bubStep(dt){var a=st.act?st.act.id:st.go&&st.go.then?st.go.then[0]:null;if(!a||!PIC[a]||st.first){bub.visible=false;bub.id0=null;return}
 if(bub.id0!==a){bub.id0=a;bub.k=0;bub.material.map=picT[a]||(picT[a]=tex(128,128,function(g){g.fillStyle="#fff";g.beginPath();g.arc(64,56,50,0,7);g.fill();g.beginPath();g.moveTo(24,80);g.lineTo(8,118);g.lineTo(50,100);g.fill();g.font="60px 'Apple Color Emoji','Noto Color Emoji',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#000";g.fillText(PIC[a],64,60)}));bub.material.needsUpdate=true;bub.visible=true}
 bub.k=Math.min(1,bub.k+dt*4);var q=.8*(bub.k<1?Math.sin(bub.k*2.2)*1.24:1);bub.scale.set(q,q,1);var cr=[cam.matrixWorld.elements[0],cam.matrixWorld.elements[2]];bub.position.set(st.x+ox+cr[0]*1.25,st.y+jy+oy+1.55+Math.sin(performance.now()/250)*.04,st.z+oz+cr[1]*1.25)}
function cheer(){for(var i=0;i<16;i++)puff(["#ffd34d","#ff8fc2","#8fc3ff","#8fe0a8"][i%4],st.x+ox,1.3+st.y,st.z+oz,rnd(-1.8,1.8),rnd(1.4,3.2),rnd(-1.8,1.8),.11,1.1,5)}
var parts=[];
function puff(color,x,y,z,vx,vy,vz,size,life,grav,floor){var m=M("s",color,scene,x,y,z,size);parts.push({m:m,vx:vx,vy:vy,vz:vz,life:life,g:grav,floor:floor});if(parts.length>160){scene.remove(parts[0].m);parts.shift()}return m}
var petals=[],fallM=[0,1].map(function(k){return new THREE.MeshLambertMaterial({color:ZONES[0].fall[k],side:THREE.DoubleSide})});for(i=0;i<90;i++){var pm=new THREE.Mesh(petalG,fallM[i%3?0:1]);pm.position.set(rnd(-12,12),rnd(0,7),rnd(-12,12));pm.rotation.x=rnd(-2,2);scene.add(pm);petals.push({m:pm,p:rnd(0,7),s:rnd(.35,.8)})}
function steam(){puff("#ffffff",sp.position.x+rnd(-1.4,1.4),.3,sp.position.z+rnd(-1.4,1.4),0,rnd(.3,.6),0,rnd(.05,.11),1.6,0)}

/* ---------- sound and words ---------- */
var sayT;
function note(f,d,v,w){if(quiet||KAKit.muted())return;try{var c=KAKit.ac();if(!c)return;var o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=w||"sine";o.frequency.value=f;g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.001,t+(d||.4));o.connect(g).connect(c.destination);o.start(t);o.stop(t+(d||.4))}catch(e){}}
function say(zh,en){$("say").innerHTML=zy(zh.replace(/[^\u4e00-\u9fff]/g,""))+"<small>"+en+"</small>";$("say").classList.add("show");clearTimeout(sayT);sayT=setTimeout(function(){$("say").classList.remove("show")},2600);
 try{if(!KAKit.muted())KAVoice.sayParts([[zh,"zh-TW"]])}catch(e){}}

/* ---------- state ---------- */
var st={x:0,z:1,h:0,y:0,act:null,t:0,go:null,run:false,walk:0,first:false,yaw:0,pitch:.42,dist:5.6,started:false,fr:0};
function count(){return TASKS.filter(function(a){return mem.done[a[0]]}).length}
function score(){$("score").innerHTML="<b>"+count()+" / "+TASKS.length+"</b><small>"+zy("今天")+" Today</small>"}
var toastT;
function mark(id){if(mem.done[id])return;mem.done[id]=1;save();score();var n=count(),t=TASKS.filter(function(q){return q[0]===id})[0];
 $("toast").innerHTML="✓ "+zy(t[1])+" "+zy("完成");$("toast").classList.add("show");clearTimeout(toastT);toastT=setTimeout(function(){$("toast").classList.remove("show")},2200);
 try{KA.progress({where:"today",pct:Math.round(n/TASKS.length*100),detail:n+"/"+TASKS.length+" tasks"})}catch(e){}
 if(n===TASKS.length){setTimeout(function(){say("太棒了！","You did everything!");KAKit.sfx("win")},1200)}}
function reset(){body.position.set(0,0,0);body.rotation.set(0,0,0);body.scale.set(1,1,1);head.rotation.set(0,0,0);head.position.set(0,1.12,.62);legs.forEach(function(l){l.rotation.set(0,0,0);l.scale.set(1,1,1)});eyes.forEach(function(e){e.scale.y=1});mouth.scale.y=.018}
function stop(){if(st.act&&st.act.id==="climb"){st.z=-2.8;st.y=0}if(st.act&&st.act.id.indexOf("z_")===0){var two=st.act.two?[st.act.id==="z_hop"?1.6:ox,oz]:null;funEnd(st.act.id);if(two){st.x+=two[0];st.z+=two[1];st.y=landY(st.x,st.z)}ox=oy=oz=0;if(MF)MF.id=null}free();snack.visible=false;snack.scale.setScalar(1);st.act=null;st.go=null;if(seat||riding)getOff();ball.position.set(SPOT.ball[0]+.9,.35,SPOT.ball[1]);reset();hi(null)}
function hi(id){[].forEach.call($("bar").children,function(b){b.classList.toggle("on",b.dataset.id===id||(b.dataset.id==="run"&&st.run))})}
function begin(a){st.act={id:a[0],d:a[5],a:a};st.t=0;st.go=null;say(a[6],a[7]);KAKit.sfx("pop");
 var o={food:fd,drink:dk,shower:null,ball:ball}[a[4]];if(o)st.h=Math.atan2(o.position.x-st.x,o.position.z-st.z);
 if(a[0]==="bath"){st.x=sp.position.x;st.z=sp.position.z}
 if(a[0]==="sleep"){st.x=bd.position.x;st.z=bd.position.z}
 if(a[0].indexOf("z_")===0)funBegin(a[0]);
 if(a[0]==="friend"){var P=nearest(99);if(!P){P=pals[0];arrive(P);P.x=st.x+5;P.z=st.z+2}if(Math.hypot(P.x-st.x,P.z-st.z)>9){P=pals[0];if(P.mode==="follow")P=line[0];P.g.visible=true;P.x=st.x-Math.sin(st.h)*5;P.z=st.z-Math.cos(st.h)*5;P.stay=60}if(P.mode!=="follow")P.mode="come";P.next="";P.t=14;P.stay=Math.max(P.stay,30)}
}
/* walking onto the foot of the stairs climbs them; after coming down, step away first */
function onStairs(vx,vz){var ax=7.1,az=-2.2,bx=.6,bz=-1.7,u=Math.max(0,Math.min(1,((st.x-ax)*bx+(st.z-az)*bz)/(bx*bx+bz*bz)));
 return Math.hypot(st.x-ax-bx*u,st.z-az-bz*u)<.75&&(vx*.333-vz*.943)>.35*Math.hypot(vx,vz)}
function ride(pts,speed,end){stop();var c=curve(pts);st.ride={c:c,u:0,len:c.getLength(),v:speed,end:end}}
var forkT;
function doHint(id){if(plugDo[id]){plugDo[id]();return}
 if(id==="carry"){if(held<3){held++;showHeld();KAKit.sfx("pop");mark("carry");say(held<3?"撿起來了":"籃子滿了",held<3?"Got one!":"Basket is full!")}}
 else if(id==="stash"){mem.stash+=held;held=0;showHeld();pile();save();KAKit.sfx("ding");say("藏好了","Safe and hidden!");if(mem.stash>=3)mark("stash")}
 else if(id==="tube"){ride(T_IN,2.6,function(){st.fork=true;forkT=setTimeout(function(){doHint("t1")},6000)});say("隧道","Into the tunnel!")}
 else if(id==="t1"||id==="t2"){if(!st.fork)return;clearTimeout(forkT);st.fork=false;ride(id==="t1"?T_A:T_B,2.6,function(){mark(id)});say(id==="t1"?"直走":"轉彎",id==="t1"?"Straight on!":"Turn!")}
 else if(id==="up"){ride(BR,2.4,function(){st.top=true;mark("bridge")});say("上橋","Up the bridge!")}
 else if(id==="slide"){st.top=false;ride(SL,6,function(){st.y=0;mark("slide")});say("哇","Wheee!");KAKit.sfx("win")}
 else if(id==="down"){st.top=false;ride(BR.slice().reverse(),2.4,function(){st.y=0;st.lock=true})}
 else if(id.indexOf("z_")===0){funStart(id)}
 else if(id==="w_snow")snowThrow();
 else if(id==="v_follow"||id==="v_bye"){var F0=nearest(3.4);if(F0){var at=line.indexOf(F0);if(at<0){line.push(F0);F0.mode="follow";F0.next="";meet(F0);say("跟我走","Come with me!");mark("v_follow");KAKit.sfx("pop")}else{line.splice(at,1);F0.mode="chill";F0.t=4;say("再見","Bye bye!")}}}
 else if(id.indexOf("v_")===0)together(id);
 else if(duoHint(id)){}
 else act(id);
 hintKey=null}
var hintKey=null;
function meet(P){if(!mem.met[P.key]){mem.met[P.key]=1;save()}if(Object.keys(mem.met).length>=3)mark("met")}
function near(x,z,r){return Math.hypot(st.x-x,st.z-z)<r}
function hints(){var h=[];
 if(hs){h=[]}
 else if(seat||riding)h=duoHints();
 else if(st.fork)h=[["t1","直走","Straight"],["t2","轉彎","Turn"]];
 else if(st.act||st.ride||st.go){h=[]}
 else if(st.top)h=[["slide","溜滑梯","Slide"],["down","下橋","Walk down"]];
 else{if(near(7.2,7.6,3.1)&&!carrying)h.push(["see","蹺蹺板","Seesaw"]);
  if(near(4.6,3.3,1.9)){h.push(["eat","吃飯","Eat"]);if(held<3)h.push(["carry","撿起","Pick up"])}
  if(near(STASH[0],STASH[1],1.7)&&held)h.push(["stash","藏好","Stash"]);
  if(near(-7.6,4.6,1.3))h.push(["tube","隧道","Tunnel"]);
  if(near(7.1,-2.2,1.2))h.push(["up","上橋","Bridge"]);
  if(near(8,-.4,1.6))h.push(["drink","喝水","Drink"]);
  if(near(-5.2,-3.2,2.5))h.push(["bath","溫泉","Hot spring"]);
  if(near(4.6,-4.6,1.6))h.push(["shower","沖澡","Shower"]);
  if(near(-.6,-7.2,1.6))h.push(["pee","尿尿","Pee"],["poop","便便","Poop"]);
  if(near(2.1,4.8,1.3))h.push(["play","玩球","Ball"]);
  if(near(-5.6,3,1.6))h.push(["sleep","睡覺","Sleep"]);
  if(near(-1.8,6.6,1.5))h.push(["dig","挖土","Dig"]);
  if(near(0,-2.8,1.1))h.push(["climb","爬高","Climb"])
  FUN.forEach(function(f){if(near(f[8],f[9],f[10])&&(!f[11]||f[11]()))h.push([f[0],f[1],f[2]])});
  var N=near(7.1,-2.2,1.2)||(h.length&&h[0][0].indexOf("z_")===0)?null:nearest(2.3);
  if(N&&line.indexOf(N)>=0){if(!h.length&&!st.mv)h=[["v_hi","打招呼","Say hi"],["v_play","一起玩","Play"],["v_nap","一起睡","Nap"],["v_bye","再見","Bye"]]}
  else if(N)h=WITH.filter(function(q){return q[0]!=="v_soak"||near(-5.2,-3.2,10)}).map(function(q){return q[0]==="v_share"&&mem.balls?[q[0],"地瓜球","Share ("+mem.balls+")"]:[q[0],q[1],q[2]]}).concat([["v_follow","跟我走","Follow me"]])
  h=plugHints().concat(h)}
 if(!st.act&&!st.ride&&!st.go&&!st.top&&!st.fork&&!seat&&!riding){var dh=duoHints(),rank=function(q){return /^(g_|q_out|q_chest)/.test(q[0])?0:/^z_/.test(q[0])?1:/^v_/.test(q[0])?3:2};
  h=h.map(function(q,i){return [rank(q),i,q]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).map(function(q){return q[2]});
  /* with a friend: what this place offers comes first (up to four), then what two can do anywhere */
  if(dh.length){var any=function(q){return q[0]==="q_map"},top2=function(q){return q[0]==="w_snow"||q[0]==="d_splash"||q[0]==="games"};
   dh=dh.filter(top2).concat(h.filter(any),dh.filter(function(q){return !top2(q)}));h=h.filter(function(q){return !any(q)&&!/^v_/.test(q[0])}).slice(0,4).concat(dh)}}
 if(EASY)h=h.filter(function(q){return !/^(q_map|h_plan|v_nap|v_bye|stash|carry)$/.test(q[0])});h=h.slice(0,EASY?3:mate?7:h[0]&&h[0][0]==="v_hi"?6:3);var key=h.map(function(q){return q[0]}).join();if(key===hintKey)return;hintKey=key;
 var box=$("hint");box.innerHTML="";h.forEach(function(q){var b=document.createElement("button");b.dataset.h=q[0];b.innerHTML=pic(q[0])+"<span>"+zy(q[1])+"<small>"+q[2]+"</small></span>";b.onclick=function(){doHint(q[0])};box.appendChild(b)});
 [].forEach.call($("bar").children,function(b){b.classList.toggle("near",h.some(function(q){return q[0]===b.dataset.id}))})}
var WITH=[["v_hi","打招呼","Say hi","",null,3.5,"你好！","Hello!"],["v_share","分享","Share food","",null,5,"分你吃","Some for you!"],["v_play","一起玩","Play","",null,6,"一起玩球","Play with me!"],["v_soak","一起泡","Soak","",null,8,"一起泡溫泉","Warm together!"],["v_nap","一起睡","Nap","",null,8,"一起睡覺","Nap time!"]];
var snack=grp(0,0,0);M("s","#ff9f2e",snack,0,.2,0,.2,.18,.2);M("s","#5fb86a",snack,.05,.39,0,.12,.03,.07);M("s","#ff6f91",snack,.28,.14,.08,.13);snack.visible=false;
function together(id){if(st.ride||st.fork)return;var P=nearest(3.2);if(!P)return;var a=WITH.filter(function(q){return q[0]===id})[0];stop();
 if(st.top){st.top=false;st.y=0}
 if(id==="v_share"&&mem.balls){mem.balls--;save()}
 partner=P;P.mode="with";meet(P);P.g.visible=true;
 if(id==="v_soak"){P.low="soak";st.x=sp.position.x-.75;st.z=sp.position.z;P.x=sp.position.x+.75;P.z=sp.position.z;st.h=P.h=0}
 var dx=P.x-st.x,dz=P.z-st.z,d=Math.hypot(dx,dz)||1,gap=id==="v_play"?3:(id==="v_nap"?1.35:2.5);
 if(id==="v_nap"&&near(sp.position.x,sp.position.z,3)){st.x=bd.position.x;st.z=bd.position.z}
 if(id!=="v_soak"){P.x=st.x+dx/d*gap;P.z=st.z+dz/d*gap;var m=Math.hypot(P.x,P.z);if(m>LIMIT){P.x*=LIMIT/m;P.z*=LIMIT/m}
  st.h=Math.atan2(P.x-st.x,P.z-st.z);P.h=st.h+Math.PI;
  if(id==="v_nap"){P.low=true;P.shut=true;P.h=st.h;P.x=st.x+Math.cos(st.h)*1.3;P.z=st.z-Math.sin(st.h)*1.3}}
 hi(null);begin(a)}
function act(id){if(st.ride||st.fork||hs&&hs.me==="seek"&&hs.ph==="count")return;var a=ACTS.filter(function(q){return q[0]===id})[0];
 if(id==="run"){st.run=!st.run;say(st.run?a[6]:"慢慢走",st.run?a[7]:"Walk slowly");if(st.run)mark(id);hi(st.act&&st.act.id);return}
 stop();
 if(st.top&&a[4]){st.top=false;st.x=7.1;st.z=-2.2;st.y=0;st.lock=true}
 if(id==="orange"){orange.visible=!orange.visible;if(orange.visible){say(a[6],a[7]);mark(id)}KAKit.sfx("pop");return}
 hi(id);
 if(a[4]){var s=SPOT[a[4]];st.go={x:s[0],z:s[1],then:a}}else begin(a)}
function finish(){var a=st.act.a,id=a[0];if(id.indexOf("d_")===0){stop();return}if(TASKS.some(function(t){return t[0]===id}))mark(id);KAKit.sfx("ding");cheer();if(id==="z_ham")hammered();else if(TOY[id]&&TOY[id].f)TOY[id].f();
 if(id==="poop"){var f=grp(st.x-Math.sin(st.h)*1.2,0,st.z-Math.cos(st.h)*1.2);M("c","#5fb86a",f,0,.18,0,.03,.36,.03);for(var j=0;j<5;j++)M("s","#ff9fd0",f,Math.cos(j*1.257)*.1,.38,Math.sin(j*1.257)*.1,.08);M("s","#ffe27a",f,0,.4,0,.07);setTimeout(function(){scene.remove(f)},20000)}
 stop()}

/* one frame of the current activity */
function pose(dt,now){var id=st.act.id,t=st.t,fx=Math.sin(st.h),fz=Math.cos(st.h),w=Math.sin(t*9);
 if(id.indexOf("d_")===0){duoPose(id,t,dt);if(!st.act)return}
 if(id==="eat"){var bite=Math.min(5,Math.floor(t/.65));snack.visible=bite<5;snack.scale.setScalar(1.7*(1-bite*.17));snack.position.set(st.x+fx*1.45,.12,st.z+fz*1.45);if(bite!==st.act.k){st.act.k=bite;if(bite){note(150,.07,.1,"square");note(620,.05,.04);for(var c=0;c<9;c++)puff(c%2?"#ff9f2e":"#ff6f91",st.x+fx*1.3,.6,st.z+fz*1.3,rnd(-1.4,1.4),rnd(1,2.4),rnd(-1.4,1.4),.09,.8,6,true)}}
  head.position.y=.78;head.position.z=.82;head.rotation.x=.45+w*.08;mouth.scale.y=.02+Math.abs(w)*.06;if(Math.random()<dt*6)puff("#ff6f91",st.x+fx*1.2,.55,st.z+fz*1.2,rnd(-.6,.6),rnd(.5,1.4),rnd(-.6,.6),.05,.7,4)}
 if(id==="drink"){if(Math.floor(t/.6)!==st.act.k){st.act.k=Math.floor(t/.6);slide(260,420,.14,.06)}head.position.y=.74;head.position.z=.85;head.rotation.x=.55+w*.05;if(Math.random()<dt*8)puff("#8fd3f4",st.x+fx*1.25,.4,st.z+fz*1.25,rnd(-.4,.4),rnd(.6,1.2),rnd(-.4,.4),.045,.6,4)}
 if(id==="bath"){body.position.y=-.45+Math.sin(t*2)*.04;eyes.forEach(function(e){e.scale.y=.15});orange.visible=true;if(Math.random()<dt*10)steam()}
 if(id==="shower"){head.rotation.x=-.2;head.rotation.z=w*.12;eyes.forEach(function(e){e.scale.y=.15});for(var k=0;k<2;k++)puff("#8fd3f4",sh.position.x+rnd(-.5,.5),2.4,sh.position.z+rnd(-.5,.5),0,-2,0,.045,.8,5,true);if(Math.random()<dt*10)puff("#ffffff",st.x+rnd(-.6,.6),rnd(.6,1.4),st.z+rnd(-.6,.6),0,.3,0,.1,.9,0)}
 if(id==="pee"){body.position.y=-.14;body.rotation.x=-.12;if(t<2.4&&Math.random()<dt*25)puff("#ffe27a",st.x-fx*.85,.35,st.z-fz*.85,-fx*.7,.3,-fz*.7,.045,1.4,5,true)}
 if(id==="poop"){body.position.y=-.14;body.rotation.x=-.12;eyes.forEach(function(e){e.scale.y=t<2?.15:1});st.act.n=st.act.n||0;if(st.act.n<5&&t>.8+st.act.n*.35){st.act.n++;note(220-st.act.n*14,.15,.08);puff("#8a5a44",st.x-fx*.95+rnd(-.12,.12),.4,st.z-fz*.95+rnd(-.12,.12),-fx*.3,.2,-fz*.3,.1,5,5,true)}}
 if(id==="play"){var u=Math.abs(Math.sin(t*3.2));ball.position.set(st.x+fx*1.35,.45+u*1.5,st.z+fz*1.35);ball.rotation.x+=dt*6;head.rotation.x=-u*.4;body.position.y=(1-u)*.28}
 if(id==="sleep"){body.position.y=-.2;body.scale.y=.92+Math.sin(t*2)*.03;legs.forEach(function(l){l.scale.y=.4});head.position.y=.82;head.rotation.x=.25;eyes.forEach(function(e){e.scale.y=.12});if(Math.random()<dt*1.6){puff("#b79cff",st.x+rnd(-.2,.4),1.6,st.z,.2,.45,0,.09,2,0);note(392,.8,.02)}}
 if(id==="roll"){ /* crouch, flop onto the side, wriggle on its back, roll back, shake */
  var ease=function(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},on=ease((t-.35)/.9)-ease((t-2.7)/.8),wig=t>1.25&&t<2.7?Math.sin((t-1.25)*9):0,ang=on*2.9+wig*.22,side=Math.min(1,Math.abs(ang)/1.5708),crouch=ease(t/.3)*(1-on)*(1-ease((t-3.5)/.3));
  body.rotation.z=ang;body.position.set(.72*Math.sin(ang)+on*.3,.72-.15*side-.72*Math.cos(ang)-crouch*.16,0);
  head.position.y=1.12-.38*side;head.rotation.z=-ang*.3+wig*.12;
  legs.forEach(function(l,i){l.rotation.x=on>.6?Math.sin(t*13+i*1.9)*.65:(i<2?-1:1)*crouch});
  eyes.forEach(function(e){e.scale.y=on>.6?.15:1});
  if(t>3.5)body.rotation.z=Math.sin(t*36)*.13}
 if(id==="dig"){head.position.y=.84;head.rotation.x=.5;legs[0].rotation.x=Math.sin(t*16)*.8;legs[1].rotation.x=-Math.sin(t*16)*.8;if(Math.random()<dt*25)puff("#f6dfae",st.x+fx*.9,.2,st.z+fz*.9,-fx*rnd(.5,1.5)+rnd(-.8,.8),rnd(1,2.4),-fz*rnd(.5,1.5)+rnd(-.8,.8),.08,.9,6,true);if(t>3&&!st.act.gem){st.act.gem=1;for(var g=0;g<14;g++)puff(g%2?"#6fb0ff":"#ff8fc2",st.x+fx,.5,st.z+fz,rnd(-1,1),rnd(1,2.5),rnd(-1,1),.11,1.2,4)}}
 if(id==="stand"){body.rotation.x=-1.1;body.position.set(0,.45,-.35);head.rotation.x=.9;legs[0].rotation.x=w*.3;legs[1].rotation.x=-w*.3}
 if(id==="wash"){head.rotation.x=.25;legs[0].rotation.x=-2+Math.sin(t*11)*.35;legs[1].rotation.x=-2-Math.sin(t*11)*.35;legs[0].scale.y=legs[1].scale.y=1.5;eyes.forEach(function(e){e.scale.y=.15})}
 if(id==="shake"){body.rotation.z=Math.sin(t*38)*.22;head.rotation.y=Math.sin(t*34)*.3;if(Math.random()<dt*30)puff("#8fd3f4",st.x,1,st.z,rnd(-2.5,2.5),rnd(0,1.5),rnd(-2.5,2.5),.05,.6,4)}
 if(id==="flop"){body.position.y=-.34;body.scale.set(1.14,.82,1.05);head.position.y=.68;head.position.z=.82;legs[0].rotation.x=legs[1].rotation.x=-1.4;legs[2].rotation.x=legs[3].rotation.x=1.4;eyes.forEach(function(e){e.scale.y=.3})}
 if(id==="friend"){head.rotation.y=.35;if(Math.random()<dt*4)puff("#ff8fc2",st.x,1.7,st.z,rnd(-.2,.2),.6,rnd(-.2,.2),.1,1.2,0)}
 if(partner){var P=partner,mx=(st.x+P.x)/2,mz=(st.z+P.z)/2;
  if(id==="v_hi"){body.position.y=Math.abs(Math.sin(t*6))*.16;P.b.position.y=Math.abs(Math.sin(t*6+1.5))*.16;head.rotation.z=Math.sin(t*5)*.15;P.head.rotation.z=-Math.sin(t*5)*.15;if(Math.random()<dt*6)puff("#ff8fc2",mx,1.5,mz,rnd(-.3,.3),.7,rnd(-.3,.3),.1,1.2,0)}
  if(id==="v_share"){snack.visible=true;snack.position.set(mx,0,mz);head.position.y=.78;head.position.z=.82;head.rotation.x=.45+w*.08;mouth.scale.y=.02+Math.abs(w)*.06;P.head.rotation.x=.45-w*.08;P.head.position.z=P.hz+.12;if(Math.random()<dt*3)puff("#ff8fc2",mx,1.3,mz,rnd(-.2,.2),.6,rnd(-.2,.2),.09,1.1,0)}
  if(id==="v_play"){var u=(t*.75)%2,k=u<1?u:2-u;ball.position.set(st.x+(P.x-st.x)*(.22+.56*k),.35+Math.abs(Math.sin(u*3.1416))*1.1,st.z+(P.z-st.z)*(.22+.56*k));head.rotation.x=k<.2?.3:-.1;P.head.rotation.x=k>.8?.3:-.1}
  if(id==="v_soak"){body.position.y=-.45+Math.sin(t*2)*.04;eyes.forEach(function(e){e.scale.y=.15});P.shut=true;if(Math.random()<dt*12)steam()}
  if(id==="v_nap"){body.position.y=-.34;head.position.y=.72;legs[0].rotation.x=legs[1].rotation.x=-1.4;legs[2].rotation.x=legs[3].rotation.x=1.4;eyes.forEach(function(e){e.scale.y=.15});if(Math.random()<dt*2)puff("#bcd2ff",mx,1.4,mz,rnd(0,.3),.5,0,.09,1.8,0)}}
 if(id.indexOf("z_")===0){funPose(id,t,dt,now);seatTwo(id)}
 if(id==="climb"){var p=Math.min(1,t/1.2);st.x=0;st.z=-2.8+(-4.4+2.8)*p;st.y=1.72*p+Math.sin(p*3.14)*.8;if(p>=1){st.h+=dt*1.6;body.position.y=Math.abs(Math.sin(t*5))*.12}}
 if(st.t>=st.act.d)finish()}

