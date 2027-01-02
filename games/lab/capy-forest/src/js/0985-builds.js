/* ---------- five more things to build together, each built in its own way ----------
   train: walk the ring and lay track · balloon: tap fast to pump it up · Ferris wheel: carry the cars over · fountain: jump on the bubbles · radish: plant, shake water, pull
   Shared counters: bt.on, bt.<0-11> track · ba.cloth, ba.air balloon · fw.<0-5> cars · jf.<0-4> jets · gp/gw/gu.<round> planted, watered, pulled · xc.<id> color.
   Everything is drawn from the shared save, so joining combines what was built and nothing is paid for twice. */
(function(o){for(var k in o)if(!ZY[k])ZY[k]=o[k]})({火:"ㄏㄨㄛˇ",車:"ㄔㄜ",鐵:"ㄊㄧㄝˇ",鋪:"ㄆㄨ",軌:"ㄍㄨㄟˇ",熱:"ㄖㄜˋ",氣:"ㄑㄧˋ",吹:"ㄔㄨㄟ",摩:"ㄇㄛˊ",輪:"ㄌㄨㄣˊ",廂:"ㄒㄧㄤ",搬:"ㄅㄢ",樂:"ㄩㄝˋ",噴:"ㄆㄣ",泡:"ㄆㄠˋ",蘿:"ㄌㄨㄛˊ",蔔:"ㄅㄛ˙",種:"ㄓㄨㄥˋ",拔:"ㄅㄚˊ",用:"ㄩㄥˋ",力:"ㄌㄧˋ",圈:"ㄑㄩㄢ",踩:"ㄘㄞˇ",亮:"ㄌㄧㄤˋ",飛:"ㄈㄟ",坐:"ㄗㄨㄛˋ",搭:"ㄉㄚ",需:"ㄒㄩ",紅:"ㄏㄨㄥˊ",白:"ㄅㄞˊ",金:"ㄐㄧㄣ",新:"ㄒㄧㄣ",可:"ㄎㄜˇ",以:"ㄧˇ",蓋:"ㄍㄞˋ",東:"ㄉㄨㄥ",西:"ㄒㄧ",木:"ㄇㄨˋ",和:"ㄏㄢˋ",燈:"ㄉㄥ",籠:"ㄌㄨㄥˊ",把:"ㄅㄚˇ",再:"ㄗㄞˋ",長:"ㄓㄤˇ",大:"ㄉㄚˋ",出:"ㄔㄨ",澆:"ㄐㄧㄠ",跳:"ㄊㄧㄠˋ",五:"ㄨˇ",送:"ㄙㄨㄥˋ",過:"ㄍㄨㄛˋ",去:"ㄑㄩˋ",先:"ㄒㄧㄢ",多:"ㄉㄨㄛ",那:"ㄋㄚˋ",邊:"ㄅㄧㄢ",嗚:"ㄨ",起:"ㄑㄧˇ",沿:"ㄧㄢˊ",舞:"ㄨˇ",時:"ㄕˊ",間:"ㄐㄧㄢ"});
function bHas(k){return shared.count(k)>0}
/* q[2] = which way it faces: along the edge of the forest, so the treehouse or the cave is never between the camera and the place */
function bSite(q){var x=q[0],z=q[1],a=q[2],g=grp(x,0,z);g.rotation.y=a;return {x:x,z:z,a:a,g:g,w:function(u,v){return [x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v]}}}
var S_BAL=bSite(SITES[0]),S_FW=bSite(SITES[1]),S_JET=bSite(SITES[2]),S_RAD=bSite(SITES[3]);
SITES.forEach(function(q){CLEAR.push([q[0],q[1],5.4])});clearAll();
var BPAL=[["#ff6f91","#ffffff"],["#5aa9ff","#fff0c2"],["#ffb02e","#ff6f91"],["#8f7bf0","#a8fff0"]],TUNE=[523,587,659,784,880,1047,1175,1319,1568,1760,2093,2349];
function bCol(id){return BPAL[(shared.get("xc."+id)|0)%4]}
function bParty(x,y,z){KAKit.sfx("win");for(var i=0;i<44;i++)puff(["#ffd34d","#ff8fc2","#8fc3ff","#8fe0a8"][i%4],x+rnd(-2.5,2.5),y+rnd(0,2.5),z+rnd(-2.5,2.5),rnd(-1.6,1.6),rnd(1.4,3.6),rnd(-1.6,1.6),.13,1.6,4)}
function bFree(){return st.started&&!st.act&&!st.ride&&!st.fork&&!st.top&&!room&&!hs&&!playing()&&!seat&&!riding}
/* what the new things cost, and what the radishes give back. have() in 095-home.js adds this to the pile. */
function xtra(k){if(!S_RAD)return 0;var n=0,i;if(k==="wood"){for(i=0;i<12;i++)if(bHas("bt."+i))n--}
 if(k==="flower"){if(bHas("ba.cloth"))n-=6;for(i=0;i<6;i++)if(bHas("fw."+i))n--}
 if(k==="lamp"){if(bHas("ba.cloth"))n--;n+=2*radR}return n}
function bNeed(zh,en){KAKit.sfx("tap");say("需要"+zh,en+" Look around the forest!");bagPop()}

/* ---- rides: RIDE[id] = {d: seconds, g(i): waiting place of rider i, put(t): move the machine, at(i): place on it}. Every rider is drawn exactly on the machine, whatever the internet delay. */
var RIDE={};
function rideOn(t,d){return ease2(t/.9)*(1-ease2((t-d+.9)/.9))}
function addRide(id,zh,en,emoji,d,l1,l2,P,ready,o){FUN.push([id,zh,en,"",null,d,l1,l2,P[0],P[1],3.6,function(){return ready()&&!toyBy(id)}]);PIC[id]=emoji;HOMEFUN[id]=1;OWNY[id]=1;TWO[id]=[0,0];TRE[id]=[0,0];RIDE[id]=o;o.d=d;o.t=0;
 TOY[id]={b:function(){o.put(0)},seat:function(i){var u=rideOn(o.t,d),g=o.g(i),q=o.at(i);return [mix(g[0],q[0],u),mix(0,q[1],u)+Math.sin(u*3.1416)*.7,mix(g[1],q[2],u),q[3]]},
  p:function(t,dt,now){o.t=Math.min(t,d);o.put(o.t);var q=TOY[id].seat(st.act.two|0);st.x=q[0];st.y=q[1];st.z=q[2];st.h=q[3];var u=rideOn(t,d);body.position.y=-.22*u;legs.forEach(function(l,i){l.rotation.x=(i<2?-1.3:1.3)*u});head.rotation.z=Math.sin(t*1.8)*.08;if(o.fx)o.fx(t,dt,now)},
  e:function(){o.t=0;o.put(0);var g=o.g(st.act&&st.act.two|0);st.x=g[0];st.z=g[1];st.y=0}}}

/* ---------- 1. the train around the meadow ---------- */
var TR=12.9,TA0=2.12,CARW=2.15/TR,trOn=false,trT=0,trCars=[],trSol=[],trCol="";
function trP(a,r){r=r||TR;return [Math.cos(a)*r,Math.sin(a)*r]}
var railM=(function(){var L=[],j,a;for(j=0;j<6;j++){a=(j-2.5)*Math.PI/36;L.push(["b","#a8754c",Math.cos(a)*TR,.05,Math.sin(a)*TR,1.75,.08,.3,0,-a]);[-.55,.55].forEach(function(d){L.push(["b","#8f97ad",Math.cos(a)*(TR+d),.13,Math.sin(a)*(TR+d),.1,.1,1.2,0,-a])})}
 var m0=model(L),f=new THREE.InstancedMesh(m0.geometry,vcM,12);scene.remove(m0);f.frustumCulled=false;f.receiveShadow=true;scene.add(f);return f})();
var ringM=new THREE.MeshBasicMaterial({color:"#ffd34d",transparent:true,opacity:.9}),trRing=[];
for(i=0;i<12;i++){var tg=new THREE.Mesh(G.t,ringM),tq=trP(i*Math.PI/6+.2618);tg.rotation.x=1.5708;tg.position.set(tq[0],.16,tq[1]);tg.visible=false;scene.add(tg);trRing.push(tg)}
function trN(){for(var n=0,i=0;i<12;i++)if(bHas("bt."+i))n++;return n}
function trReady(){return trN()===12}
function trDraw(){var n=0,i,o=dum;trOn=bHas("bt.on");if(trOn&&!CLEAR.ring){CLEAR.ring=TR;clearAll()}
 for(i=0;i<12;i++){var d=bHas("bt."+i);if(d)n++;o.position.set(0,0,0);o.rotation.set(0,-(i*Math.PI/6+.2618),0);o.scale.setScalar(d?1:.0001);o.updateMatrix();railM.setMatrixAt(i,o.matrix);trRing[i].visible=trOn&&!d}railM.instanceMatrix.needsUpdate=true;
 var c=bCol("train");if(c[0]!==trCol){trCol=c[0];trCars.forEach(function(g){while(g.children.length){g.children[0].geometry.dispose();g.remove(g.children[0])}});trModel(c)}
 P_TR.en=n===12?"Train":"Train "+n+"/12"}
function trModel(c){var W=function(L,zs){zs.forEach(function(z){[-.62,.62].forEach(function(x){L.push(["c","#5b4a7a",x,.3,z,.27,.12,.27,0,0,1.5708],["c","#ffd34d",x*1.1,.3,z,.11,.13,.11,0,0,1.5708])})})};
 var L=[["b","#5b4a7a",0,.42,0,1.15,.18,2.1],["c",c[0],0,.98,.35,.5,1.25,.5,1.5708],["s",c[0],0,.98,.98,.5,.5,.2],["b",c[0],0,1.15,-.62,1.2,1.35,.8],["b",c[1],0,1.92,-.62,1.45,.14,1.05],["b","#cfe4fb",0,1.4,-.2,.8,.5,.05],["c","#5b4a7a",0,1.7,.65,.15,.55,.15],["c","#ffd34d",0,2,.65,.24,.16,.24],["s","#ffd34d",0,1.55,.15,.17],
  ["s","#ffffff",-.2,1.1,1.13,.14,.18,.07],["s","#ffffff",.2,1.1,1.13,.14,.18,.07],["s","#2a1b25",-.19,1.08,1.19,.07,.1,.04],["s","#2a1b25",.19,1.08,1.19,.07,.1,.04],["s","#ffb0c8",-.35,.88,1.06,.1,.06,.05],["s","#ffb0c8",.35,.88,1.06,.1,.06,.05],["b",c[1],0,.42,1.15,1.1,.24,.16]];W(L,[-.65,.1,.75]);
 model(L.map(low),vcM,trCars[0]).castShadow=true;
 for(var k=1;k<4;k++){var a=k%2?c[1]:c[0],b=k%2?c[0]:c[1];L=[["b","#5b4a7a",0,.4,0,1.1,.14,1.95],["b","#e8c79a",0,.5,0,1.35,.08,1.8],["b",a,-.68,.75,0,.1,.5,1.85],["b",a,.68,.75,0,.1,.5,1.85],["b",a,0,.75,-.9,1.4,.5,.1],["b",a,0,.7,.9,1.4,.4,.1],["b",b,-.68,1.02,0,.15,.08,1.9],["b",b,.68,1.02,0,.15,.08,1.9],["s",b,-.74,.75,0,.05,.14,.14],["s",b,.74,.75,0,.05,.14,.14],["b","#5b4a7a",0,.4,1.05,.14,.1,.4]];W(L,[-.55,.55]);model(L.map(low),vcM,trCars[k]).castShadow=true}}
for(i=0;i<4;i++){trCars.push(grp(0,0,0));var ts=[0,0,.75];trSol.push(ts);SOLID.push(ts)}
function trAng(k,u){return TA0+(k-1.5)*CARW-u*6.28319}
function trPut(t){var u=ease2((t-1)/3)*.5*0+Math.max(0,Math.min(1,(t-1)/18));u=u<.1?u*u*5/.9:u>.9?1-(1-u)*(1-u)*5/.9:(u-.05)/.9;trT=u;
 trCars.forEach(function(g,k){var a=trAng(k,u),p=trP(a);g.position.set(p[0],t>1&&t<19?Math.abs(Math.sin(t*11+k))*.025:0,p[1]);g.rotation.y=Math.atan2(Math.sin(a),-Math.cos(a));trSol[k][0]=p[0];trSol[k][1]=p[1];trSol[k][2]=t?-9:.75})}
var TRW=trP(TA0,TR-2.3);
addRide("z_train","坐火車","Ride the train","🚂",20,"嗚嗚！火車開了","Choo choo! All aboard!",TRW,trReady,{g:function(i){return trP(TA0+[0,.16,-.16][i],TR-2.3)},put:trPut,at:function(i){var c=trCars[i+1];return [c.position.x,.52+c.position.y,c.position.z,c.rotation.y]},
 fx:function(t,dt){if(t<1||t>19)return;var l=trCars[0],s=Math.sin(l.rotation.y),c=Math.cos(l.rotation.y),n=Math.floor(t*4);if(Math.random()<dt*9)puff("#ffffff",l.position.x+s*.65,2.2,l.position.z+c*.65,rnd(-.2,.2),rnd(.7,1.2),rnd(-.2,.2),rnd(.12,.22),1.5,-.2);if(n!==st.act.k){st.act.k=n;note(n%2?110:140,.06,.05,"square");if(n%24===4){note(740,.5,.05,"triangle");note(932,.5,.04,"triangle")}}}});
var P_TR={x:trP(TA0)[0],z:trP(TA0)[1],mx:53,my:32.3,row:1,zh:"火車",en:"Train",emoji:"🚂",hop:trP(TA0,TR-3.4)};PLACES.push(P_TR);trPut(0);
function trStep(dt,now){var on=!room;railM.visible=on;trCars.forEach(function(g){g.visible=on&&Math.hypot(g.position.x-cam.position.x,g.position.z-cam.position.z)<44});if(!trOn)return;
 ringM.opacity=.65+Math.sin(now*5)*.3;trRing.forEach(function(m,i){if(!m.visible)return;if(!on){m.scale.setScalar(.0001);return}m.scale.setScalar(.75+Math.sin(now*4+i)*.1);if(Math.hypot(m.position.x-st.x,m.position.z-st.z)<9&&Math.random()<dt*3)puff("#ffd34d",m.position.x+rnd(-.5,.5),.2,m.position.z+rnd(-.5,.5),0,.9,0,.06,.9,0);
  if(bFree()&&Math.hypot(m.position.x-st.x,m.position.z-st.z)<1.35&&!shared.count("bt."+i)){if(have("wood")<1){if(now-(trStep.w||-99)>6){trStep.w=now;bNeed("木頭","Each piece of track needs 1 wood.")}return}shared.add("bt."+i,1)}})}
function trLaid(i){var p=trP(i*Math.PI/6+.2618),n=trN();if(!near(p[0],p[1],30)||!st.started)return;note(TUNE[n-1]/2,.4,.07,"triangle");for(var k=0;k<14;k++)puff(k%2?"#ffd34d":"#d9a066",p[0],.3,p[1],rnd(-1.6,1.6),rnd(1,2.4),rnd(-1.6,1.6),.09,.9,5);if(n===12){bParty(p[0],.5,p[1]);say("鐵路鋪好了！坐火車","The track is finished! Go ride the train!")}else if(n===1||n===6)say(n===1?"再踩亮亮的圈圈":"好棒，再走","Track "+n+" of 12. Follow the gold rings!")}

/* ---------- 2. the balloon ---------- */
var AIR=24,balG=grp(S_BAL.x,0,S_BAL.z),envG=grp(0,0,0,balG),envM=null,envC="",airS=0,BALP=S_BAL.w(0,3),balSol=[S_BAL.x,S_BAL.z,1.5];balG.rotation.y=S_BAL.a;SOLID.push(balSol);
(function(){var L=[["b","#c98f63",0,.16,0,3.1,.16,2.6]],i;[-1,1].forEach(function(s){for(i=0;i<3;i++){L.push(["b",i%2?"#b8804f":"#d9a66f",s*1.5,.38+i*.24,0,.12,.23,2.6],["b",i%2?"#b8804f":"#d9a66f",0,.38+i*.24,s*1.25,3.1,.23,.12])}L.push(["c","#8d5f3c",s*1.5,1.02,0,.09,2.7,.09,1.5708],["c","#8d5f3c",0,1.02,s*1.25,.09,3.1,.09,0,0,1.5708]);[-1,1].forEach(function(q){L.push(["c","#f2e6c8",s*1.42,2.05,q*1.17,.035,2.1,.035],["s","#e8c79a",s*1.66,.6,q*.7,.2,.27,.2])})});
 var bk=model(L.map(low),vcM,balG);bk.castShadow=true;bk.scale.z=1.25})();
function balReady(){return bHas("ba.cloth")&&shared.count("ba.air")>=AIR}
function balDraw(){var c=bCol("bal"),k=c.join();if(k!==envC){envC=k;if(envM){envG.remove(envM);envM.geometry.dispose()}
  var g=new THREE.SphereGeometry(3.1,32,20),p=g.attributes.position,C=[],q=new THREE.Color(),j;for(j=0;j<p.count;j++){var y=p.getY(j)/3.1;if(y<0){var s=1+y*.28;p.setX(j,p.getX(j)*s);p.setZ(j,p.getZ(j)*s);p.setY(j,p.getY(j)*1.18)}q.set(Math.abs(y)<.16?"#ffd34d":Math.floor((j%33)/2)%2?c[1]:c[0]);C.push(q.r,q.g,q.b)}g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();envM=new THREE.Mesh(g,vcM);envM.castShadow=true;envG.add(envM)}
 envG.visible=bHas("ba.cloth");var n=Math.min(AIR,shared.count("ba.air"));P_BAL.en=balReady()?"Balloon":"Balloon "+n+"/"+AIR;
 var e=$("hint").querySelector("[data-h=b_pump] small");if(e)e.textContent="Pump "+n+"/"+AIR}
function balPut(t){var u=Math.max(0,Math.min(1,(t-1.2)/23.6)),a=u*6.28319,k=(1-Math.cos(a))/2,l=Math.hypot(S_BAL.x,S_BAL.z),s=Math.sin(a)*13,up=ease2(u*5)*ease2((1-u)*5);
 balG.position.set(mix(S_BAL.x,-7,k)-S_BAL.z/l*s,up*(8.5+Math.sin(t*.9)*.4),mix(S_BAL.z,6,k)+S_BAL.x/l*s);balG.rotation.z=Math.sin(t*1.1)*.03*up;balSol[2]=t?-9:1.5}
addRide("z_fly","坐熱氣球","Fly the balloon","🎈",26,"飛高高！","Up, up and away!",BALP,balReady,{g:function(i){return S_BAL.w([0,1.7,-1.7][i],3)},put:balPut,at:function(i){var q=[[0,.75],[1,0],[-1,0]][i],c=Math.cos(S_BAL.a),s=Math.sin(S_BAL.a),p=balG.position;return [p.x+c*q[0]+s*q[1],p.y+.28,p.z-s*q[0]+c*q[1],S_BAL.a+.5*Math.sin(RIDE.z_fly.t*.4)]},
 fx:function(t,dt){var p=balG.position;if(t>1&&t<22&&t%3<1){if(Math.random()<dt*16)puff(Math.random()<.5?"#ffb02e":"#ff6f4d",p.x+rnd(-.2,.2),p.y+2.2,p.z+rnd(-.2,.2),0,1.6,0,.15,.5,0);if(Math.floor(t/3)!==st.act.k){st.act.k=Math.floor(t/3);slide(120,70,.9,.05,"sawtooth")}}if(p.y>5&&Math.random()<dt*5)puff(Math.random()<.5?"#ffd34d":"#ff8fc2",p.x+rnd(-1,1),p.y-.1,p.z+rnd(-1,1),rnd(-.5,.5),-.4,rnd(-.5,.5),.1,2.6,.8)}});
var P_BAL={x:S_BAL.x,z:S_BAL.z,mx:87,my:9,zh:"熱氣球",en:"Balloon",emoji:"🎈",hop:S_BAL.w(0,4.2)};PLACES.push(P_BAL);
plugDo.b_cloth=function(){if(bHas("ba.cloth"))return;if(have("flower")<6||have("lamp")<1){bNeed("花和燈籠","The balloon needs 6 flowers and 1 lantern.");return}shared.add("ba.cloth",1);KAKit.sfx("ding");say("快按打氣，吹大氣球","Now pump! Tap fast, everybody!");hintKey=null};
plugDo.b_pump=function(){if(balReady())return;shared.add("ba.air",1);var n=shared.count("ba.air");slide(160+n*12,300+n*16,.16,.06,"triangle");body.scale.set(1.08,.84,1.08);setTimeout(function(){if(!st.act)body.scale.set(1,1,1)},110);var p=S_BAL.w(0,1.4);for(var k=0;k<4;k++)puff("#e8fbff",p[0]+rnd(-.5,.5),1.4,p[1]+rnd(-.5,.5),0,rnd(1,2),0,.1,.6,0)};
function balStep(dt,now){var on=!room;balG.visible=on&&Math.hypot(balG.position.x-cam.position.x,balG.position.z-cam.position.z)<60;var n=bHas("ba.cloth")?Math.min(1,shared.count("ba.air")/AIR):0;airS+=(n-airS)*Math.min(1,dt*5);envG.scale.set(.42+airS*.58,.1+airS*.9,.42+airS*.58);envG.position.set(0,1.55+airS*4.9,0);if(envG.visible&&n<1)envG.rotation.z=Math.sin(now*3)*.05;else envG.rotation.z=0}

/* ---------- 3. the Ferris wheel ---------- */
var FR=4.2,FY=6.7,FWC=["#ff6f91","#ffb02e","#ffe066","#7fdc9a","#5aa9ff","#b79cff"],FWS=[[-4.6,3.2],[-3.6,6.2],[-1.2,8.2],[1.8,8.2],[4,6],[4.8,3]].map(function(q){return S_FW.w(q[0],q[1])}),whG=grp(0,FY,0,S_FW.g),cabs=[],cabHeld=-1,fwA=0;
(function(){var L=[],i,a;[-1.05,1.05].forEach(function(z){L.push(["thin","#ffffff",0,0,z,FR,FR,3.4],["thin","#ffc9df",0,0,z,FR*.55,FR*.55,3]);for(i=0;i<6;i++){a=i*1.0472;L.push(["c",i%2?"#ffc9df":"#ffffff",Math.cos(a)*FR/2,Math.sin(a)*FR/2,z,.06,FR,.06,0,0,a-1.5708])}});for(i=0;i<6;i++){a=i*1.0472;L.push(["c","#ffd34d",Math.cos(a)*FR,Math.sin(a)*FR,0,.06,2.2,.06,1.5708])}L.push(["c","#ffd34d",0,0,0,.4,2.8,.4,1.5708]);model(L.map(low),vcM,whG).castShadow=true;
 L=[];[-1.45,1.45].forEach(function(z){[-1,1].forEach(function(s){L.push(["c","#8fc3ff",s*1.35,FY/2,z,.14,FY+.5,.14,0,0,s*.39])});L.push(["b","#5f93cf",0,.1,z,5.8,.2,.5])});model(L.map(low),vcM,S_FW.g).castShadow=true;
 for(i=0;i<6;i++){var g=grp(0,0,0);L=[["b","#fff6e6",0,.1,0,1.5,.14,1.75],["b",FWC[i],-.72,.42,0,.1,.55,1.75],["b",FWC[i],.72,.42,0,.1,.55,1.75],["b",FWC[i],0,.42,-.85,1.5,.55,.1],["b",FWC[i],0,.3,.85,1.5,.3,.1],["n",FWC[i],0,2.3,0,1.15,.5,1.15],["s","#ffd34d",0,2.6,0,.13]];[-.68,.68].forEach(function(x){[-.8,.8].forEach(function(z){L.push(["c","#ffffff",x,1.1,z,.05,2,.05])})});model(L.map(low),vcM,g).castShadow=true;cabs.push(g)}
 [-2.7,0,2.7].forEach(function(x){var p=S_FW.w(x,0);SOLID.push([p[0],p[1],x?.4:1.1])})})();
function fwN(){for(var n=0,i=0;i<6;i++)if(bHas("fw."+i))n++;return n}
function fwReady(){return fwN()===6}
function fwPut(t){fwA=6.28319*ease2((t-1)/14)*(t>0?1:0);whG.rotation.z=fwA}
/* place of car k on the wheel; car 0 waits at the bottom */
function fwCar(k){var a=fwA-1.5708+k*1.0472,p=S_FW.w(Math.cos(a)*FR,0);return [p[0],FY+Math.sin(a)*FR-2.3,p[1]]}
addRide("z_wheel","坐摩天輪","Ride the wheel","🎡",16,"好高喔！看那邊","So high! Look over there!",S_FW.w(0,2.9),fwReady,{g:function(i){return S_FW.w([0,1.8,-1.8][i],2.9)},put:fwPut,at:function(i){var c=fwCar([0,5,1][i]);return [c[0],c[1]+.18,c[2],S_FW.a]},
 fx:function(t){var n=Math.floor(t*2.4);if(n!==st.act.k&&t>1&&t<15){st.act.k=n;note([523,659,784,659,587,698,880,698][n%8],.45,.04,"triangle")}}});
var P_FW={x:S_FW.x,z:S_FW.z,mx:13,my:91,zh:"摩天輪",en:"Ferris wheel",emoji:"🎡",hop:S_FW.w(0,5.2)};PLACES.push(P_FW);
function fwStep(dt,now){var on=!room,far=on&&Math.hypot(S_FW.x-cam.position.x,S_FW.z-cam.position.z)<52;S_FW.g.visible=far;if(cabHeld>=0&&(bHas("fw."+cabHeld)||!st.started||room))cabHeld=-1;
 cabs.forEach(function(g,k){var d;g.visible=far||k===cabHeld&&on;if(bHas("fw."+k)){var c=fwCar(k);g.position.set(c[0],c[1],c[2]);g.rotation.set(0,S_FW.a,Math.sin(now*1.6+k)*.04);g.scale.setScalar(1)}
  else if(k===cabHeld){g.position.set(st.x+ox,st.y+jy+1.75+Math.sin(now*6)*.03,st.z+oz);g.rotation.set(0,st.h,0);g.scale.setScalar(.6)}
  else{g.position.set(FWS[k][0],Math.abs(Math.sin(now*2+k))*.1,FWS[k][1]);g.rotation.set(0,k*1.3,0);g.scale.setScalar(.72);d=Math.hypot(st.x-FWS[k][0],st.z-FWS[k][1]);if(d<8&&Math.random()<dt*3)puff("#fff3a8",FWS[k][0]+rnd(-.7,.7),rnd(.4,1.6),FWS[k][1]+rnd(-.7,.7),0,.6,0,.06,.9,0);
   if(cabHeld<0&&bFree()&&d<1.35){if(have("flower")<1){if(now-(fwStep.w||-99)>6){fwStep.w=now;bNeed("花","Each car needs 1 flower.")}}else{cabHeld=k;KAKit.sfx("pop");say("搬到摩天輪那邊","Carry it to the wheel!")}}}});
 if(cabHeld>=0&&bFree()&&near(S_FW.x,S_FW.z,3.3)){var h=cabHeld;cabHeld=-1;if(have("flower")<1)bNeed("花","Each car needs 1 flower.");else shared.add("fw."+h,1)}}
function fwOn(k){var n=fwN(),c=fwCar(k);P_FW.en=n===6?"Ferris wheel":"Wheel "+n+"/6";if(!st.started||!near(S_FW.x,S_FW.z,20))return;note(TUNE[n-1],.5,.07,"triangle");for(var j=0;j<14;j++)puff(j%2?FWC[k]:"#ffffff",c[0],c[1]+1,c[2],rnd(-1.5,1.5),rnd(.6,2),rnd(-1.5,1.5),.1,1,4);if(n===6){bParty(S_FW.x,2,S_FW.z);say("摩天輪蓋好了！","The Ferris wheel is finished! Hop on!")}else say("再搬"+["","五","四","三","兩","一"][n]+"個",(6-n)+" more to carry!")}

/* ---------- 4. the music fountain ---------- */
var JC=["#ff8fc2","#ffb86a","#ffe066","#8fe0a8","#8fc3ff"],JETS=[0,1,2,3,4].map(function(k){var a=k*1.2566+.3,p=S_JET.w(Math.cos(a)*2.9,Math.sin(a)*2.9);return {x:p[0],z:p[1],u:Math.cos(a)*2.9,v:Math.sin(a)*2.9,hot:0,in:false}}),JN=2,jTot=0,jShow=0,jPrev=0;
(function(){var L=[["c","#e9e1ee",0,.18,0,1.5,.36,1.5],["c","#7ecbe6",0,.37,0,1.3,.03,1.3],["c","#d8cfe2",0,.7,0,.25,.9,.25],["c","#e9e1ee",0,1.15,0,.75,.14,.75],["c","#7ecbe6",0,1.23,0,.64,.03,.64],["s","#ffd34d",0,1.5,0,.26,.26,.26]];JETS.forEach(function(j,k){L.push(["c","#d8cfe2",j.u,.03,j.v,.82,.06,.82],["c",JC[k],j.u,.05,j.v,.66,.06,.66])});model(L.map(low),vcM,S_JET.g).castShadow=true;SOLID.push([S_JET.x,S_JET.z,1.5]);
 JETS.forEach(function(j,k){j.m=new THREE.Mesh(G.c,new THREE.MeshBasicMaterial({color:JC[k],transparent:true,opacity:.55,depthWrite:false}));j.m.position.set(j.u,0,j.v);S_JET.g.add(j.m)})})();
var jMid=new THREE.Mesh(G.n,new THREE.MeshBasicMaterial({color:"#bff0ff",transparent:true,opacity:.6,depthWrite:false}));S_JET.g.add(jMid);
function jOpen(k){return shared.count("jf."+k)>=JN}
function jN(){for(var n=0,k=0;k<5;k++)if(jOpen(k))n++;return n}
var P_JET={x:S_JET.x,z:S_JET.z,mx:87,my:91,zh:"噴泉",en:"Fountain",emoji:"⛲",hop:S_JET.w(0,5)};PLACES.push(P_JET);
function jHit(k){var j=JETS[k];if(!j)return;j.hot=1;note(TUNE[k],.8,.08);for(var n=0;n<12;n++)puff(n%2?JC[k]:"#ffffff",j.x,.4,j.z,rnd(-1.2,1.2),rnd(2,4.6),rnd(-1.2,1.2),.09,1,6);if(jN()===5&&!jShow&&++jTot>=12){jTot=0;jShow=7;st.jk=-1;if(near(S_JET.x,S_JET.z,16)){say("水跳舞了！","The water is dancing!");KAKit.sfx("win")}}}
plugMsg.jet=function(o){jHit(o.i|0)};
function jStep(dt,now){var far=!room&&Math.hypot(S_JET.x-cam.position.x,S_JET.z-cam.position.z)<48;S_JET.g.visible=far;var land=jPrev>.1&&jy===0,all=jN()===5,k;jPrev=jy;
 if(jShow>0){jShow=Math.max(0,jShow-dt);k=Math.floor((7-jShow)*3);if(k!==st.jk){st.jk=k;var i=[0,2,4,2,1,3,4,3,0,2,3,4,3,2,1,0][k%16];JETS[i].hot=1;if(near(S_JET.x,S_JET.z,16))note(TUNE[i],.6,.05,"triangle")}}
 JETS.forEach(function(j,k){var on=jOpen(k),d=Math.hypot(st.x-j.x,st.z-j.z);j.hot=Math.max(0,j.hot-dt*1.1);var h=on?.9+Math.sin(now*3+k*1.3)*.2+j.hot*2.8:.12;j.m.scale.set(.3+j.hot*.15,h,.3+j.hot*.15);j.m.position.y=h/2;
  if(far&&Math.random()<dt*(on?5:3))puff(on?JC[k]:"#d9f4ff",j.x+rnd(-.35,.35),on?h:.15,j.z+rnd(-.35,.35),rnd(-.5,.5),on?rnd(.5,1.4):rnd(.3,.8),rnd(-.5,.5),on?.07:.1,.7,on?5:0);
  if(!bFree())return;if(!on){if(land&&d<1.25)shared.add("jf."+k,1);return}
  /* step on a jet and it throws you up */
  if(d<.8&&jy===0&&!jn&&!j.in){j.in=true;jn=1;jv=8.6;jy=.01;jHit(k);if(mate&&NET.live)NET.send({t:"x",o:{k:"jet",i:k}})}else if(d>1||jy===0&&j.in&&(j.w=(j.w||0)+dt)>.5){j.in=false;j.w=0}});
 jMid.visible=all;if(all){var q=1.3+Math.sin(now*2)*.15+(jShow>0?1.6+Math.sin(now*7)*.6:0);jMid.scale.set(.28,q,.28);jMid.position.y=1.5+q/2;if(far&&Math.random()<dt*(jShow>0?26:6)){k=Math.floor(rnd(0,5));puff(jShow>0?JC[k]:"#d9f4ff",S_JET.x,1.6+q,S_JET.z,rnd(-1.5,1.5),rnd(.8,2.4),rnd(-1.5,1.5),.09,1.1,5)}}}
function jGot(k){var c=shared.count("jf."+k),n=jN(),j=JETS[k];P_JET.en=n===5?"Fountain":"Fountain "+n+"/5";if(!j||!st.started||!near(S_JET.x,S_JET.z,16)||c>JN)return;for(var q=0;q<12;q++)puff("#d9f4ff",j.x,.2,j.z,rnd(-1.5,1.5),rnd(1,3),rnd(-1.5,1.5),.1,.8,6);slide(200,500,.25,.06);if(c<JN)say("再跳一次","Jump on it once more!");else{j.hot=1;note(TUNE[k],.8,.08);if(n===5){bParty(S_JET.x,1,S_JET.z);say("噴泉好了！踩水玩音樂","The fountain works! Step on the water to play music!")}else say("水出來了！","Water! "+(5-n)+" more to open.")}}

/* ---------- 5. the giant radish: a new one every round ---------- */
var VEG=[["白蘿蔔","radish","#ffffff","#f3e6f7"],["紅蘿蔔","carrot","#ff9a3c","#ffb870"],["大地瓜","sweet potato","#c05a7a","#d98098"],["金蘿蔔","golden radish","#ffd34d","#fff0a8"]],WAT=4,PUL=3,radR=0,radG=grp(0,0,0,S_RAD.g),radM=null,radK=-1,radS=0,radUp=null,radP=S_RAD.w(0,2.1),radSol=[S_RAD.x,S_RAD.z,1];SOLID.push(radSol);
(function(){var L=[["c","#8a5f48",0,.08,0,2.5,.18,2.5],["c","#a87355",0,.15,0,2.2,.12,2.2]],i,a;for(i=0;i<16;i++){a=i*.3927;L.push(["s","#d8cfe2",Math.cos(a)*2.5,.1,Math.sin(a)*2.5,.3,.2,.26])}
 L.push(["c","#a8754c",-3.1,.9,-1,.06,1.8,.06],["c","#a8754c",-3.1,1.25,-1,.05,1.3,.05,0,0,1.5708],["s","#fff0d2",-3.1,1.85,-1,.32],["n","#ffb02e",-3.1,2.2,-1,.5,.4,.5],["s","#2a1b25",-3.2,1.9,-.7,.04],["s","#2a1b25",-3,1.9,-.7,.04],["b","#8fc3ff",-3.1,1.15,-1,.5,.6,.25]);model(L.map(low),vcM,S_RAD.g).receiveShadow=true})();
function radRound(){while(shared.count("gu."+radR)>=PUL)radR++;return radR}
function radPlanted(){return bHas("gp."+radR)}
function radWet(){return Math.min(WAT,shared.count("gw."+radR))}
function radDraw(){var v=VEG[radR%4],k=radR%4;if(k!==radK){radK=k;if(radM){radG.remove(radM);radM.geometry.dispose()}var L=[["s",v[2],0,0,0,1,1.05,1],["n",v[2],0,-1.15,0,.72,1.5,.72,3.1416],["s",v[3],0,.55,0,.75,.55,.75],["s","#2a1b25",-.3,.2,.93,.09,.13,.05],["s","#2a1b25",.3,.2,.93,.09,.13,.05],["s","#ff8fa8",-.52,-.02,.84,.13,.08,.06],["s","#ff8fa8",.52,-.02,.84,.13,.08,.06]],i,a;for(i=0;i<7;i++){a=i*.9;L.push(["s",i%2?"#5fb86a":"#7fd08a",Math.cos(a)*.38,1.65+(i%3)*.15,Math.sin(a)*.38,.2,.8,.12,Math.sin(a)*.35,0,-Math.cos(a)*.35])}radM=model(L.map(low),vcM,radG);radM.castShadow=true}
 P_RAD.en=radR?"Radish ×"+radR:"Giant radish"}
var P_RAD={x:S_RAD.x,z:S_RAD.z,mx:13,my:9,zh:"大蘿蔔",en:"Giant radish",emoji:"🥕",hop:S_RAD.w(0,4.8)};PLACES.push(P_RAD);
plugDo.b_seed=function(){if(radPlanted())return;shared.add("gp."+radR,1);KAKit.sfx("pop");aim(S_RAD.x,S_RAD.z);for(var k=0;k<12;k++)puff("#a87355",S_RAD.x,.3,S_RAD.z,rnd(-1,1),rnd(1,2.4),rnd(-1,1),.09,.8,6);say("種好了，甩甩水","Planted! Now shake water on it.");hintKey=null};
function radTug(id){return st.act&&st.act.id===id||toyBy(id)}
FUN.push(["z_wet","甩水","Shake water","",null,2.4,"甩甩甩","Shake shake shake!",radP[0],radP[1],3.4,function(){return !radUp&&radPlanted()&&radWet()<WAT}],["z_pull","用力拔","Pull!","",null,3.2,"嘿呀！用力拔","Heave ho! Pull!",radP[0],radP[1],3.4,function(){return !radUp&&radWet()>=WAT}]);
PIC.z_wet="💦";PIC.z_pull="💪";HOMEFUN.z_wet=HOMEFUN.z_pull=1;TWO.z_wet=[1.7,0];TRE.z_wet=[-1.7,0];TWO.z_pull=[0,-1.9];TRE.z_pull=[0,-3.8];
/* the round is kept from the start, so two who finish at the same moment never spill into the next one */
TOY.z_wet={b:function(){aim(S_RAD.x,S_RAD.z);st.act.R=radR},p:function(t,dt){body.rotation.z=Math.sin(t*36)*.2;head.rotation.y=Math.sin(t*32)*.3;if(Math.random()<dt*34)puff("#8fd3f4",st.x+ox,1.2,st.z+oz,(S_RAD.x-st.x)*.7+rnd(-1,1),rnd(1,2.6),(S_RAD.z-st.z)*.7+rnd(-1,1),.07,.9,5);var n=Math.floor(t*5);if(n!==st.act.k){st.act.k=n;note(rnd(700,1000),.08,.04)}},f:function(){shared.add("gw."+st.act.R,1)}};
TOY.z_pull={b:function(){aim(S_RAD.x,S_RAD.z);st.act.R=radR},p:function(t){var w=Math.max(0,Math.sin(t*3.9));body.rotation.x=-.12-w*.3;body.position.z=-w*.25;head.rotation.x=.3-w*.2;legs[0].rotation.x=legs[1].rotation.x=-.7+w*.3;legs[2].rotation.x=legs[3].rotation.x=-.5*w;var n=Math.floor(t*3.9/6.2832);if(n!==st.act.k){st.act.k=n;slide(140,260,.35,.06,"triangle")}},f:function(){shared.add("gu."+st.act.R,1)}};
function radStep(dt,now){var far=!room&&Math.hypot(S_RAD.x-cam.position.x,S_RAD.z-cam.position.z)<48;S_RAD.g.visible=far;
 if(radUp){radUp.t+=dt;var t=radUp.t,u=Math.min(1,t/1.1);radG.visible=true;radG.position.set(u*.9,mix(.3,1.15,u)+Math.sin(u*3.1416)*3.2+(t>1.1?Math.abs(Math.sin(t*5))*.2*Math.max(0,1-(t-1.1)):0),0);radG.rotation.set(0,Math.sin(t*2)*.2,-u*7.6);radG.scale.setScalar(1.05);if(t>1.1&&!radUp.b){radUp.b=1;note(90,.3,.1,"triangle");for(var k=0;k<20;k++)puff("#a87355",S_RAD.x,.2,S_RAD.z,rnd(-2,2),rnd(.8,2),rnd(-2,2),.1,.8,5)}
  if(t>7){radUp=null;radS=0;radDraw();hintKey=null}return}
 var w=radWet(),p=Math.min(PUL,shared.count("gu."+radR)),pull=radTug("z_pull"),goal=radPlanted()?.22+w*.2:0;radS+=(goal-radS)*Math.min(1,dt*2.5);radG.visible=radS>.02;radG.scale.setScalar(Math.max(.01,radS));radG.rotation.set(pull?Math.sin(now*3.9)*.13:0,0,Math.sin(now*(pull?17:1.7))*(pull?.05:.03));radG.position.set(0,-.75*radS+.1+p*.22*radS+(pull?Math.max(0,Math.sin(now*3.9))*.12:0),0)}
/* a save that is further ahead (after joining) moves the round on without a party for a child far away */
function radGot(k){var R=radR;radRound();if(radR>R){if(st.started&&near(S_RAD.x,S_RAD.z,14)){radUp={t:0};var v=VEG[R%4];mem.balls=(mem.balls||0)+1;save();bParty(S_RAD.x,1,S_RAD.z);say("拔出來了！"+v[0],"Out it comes! A giant "+v[1]+"! You get 2 lanterns and a treat.")}else radDraw()}
 else if(st.started&&near(S_RAD.x,S_RAD.z,14)&&k.slice(k.indexOf(".")+1)===radR+""){if(k[1]==="w"){note(TUNE[radWet()],.4,.06,"triangle");say(radWet()<WAT?"長大了，再甩水":"好大喔！用力拔",radWet()<WAT?"It grew! More water!":"It is huge! Now pull together!")}else if(k[1]==="u")say("再用力拔","Almost! Pull again!")}}

/* ---------- all five ---------- */
/* coming from the map to something tall: step the camera back so all of it shows; walking away puts the camera back */
var bCam=null;[P_BAL,P_FW].forEach(function(P){P.then=function(){bCam=bCam||{d:st.dist,p:st.pitch};bCam.P=P;st.dist=P===P_FW?11:10;st.pitch=.14}});
PIC.b_rail="🛤️";PIC.b_cloth="🎈";PIC.b_pump="💨";PIC.b_seed="🌱";PIC.b_ctr=PIC.b_cbal="🎨";
plugDo.b_rail=function(){if(trOn)return;shared.add("bt.on",1);KAKit.sfx("ding");say("踩亮亮的圈圈，鋪鐵路","Walk on the gold rings to lay the track!");hintKey=null};
function bPaint(id){return function(){shared.set("xc."+id,((shared.get("xc."+id)|0)+1)%4);KAKit.sfx("pop")}}
plugDo.b_ctr=bPaint("train");plugDo.b_cbal=bPaint("bal");
plugHint.push(function(){if(room)return [];var h=[];if(near(TRW[0],TRW[1],3.8)){if(!trOn)h.push(["b_rail","鋪鐵路","Build a railway"]);else if(trReady()&&!RIDE.z_train.t)h.push(["b_ctr","顏色","Color"])}
 if(near(S_BAL.x,S_BAL.z,5.4)&&!RIDE.z_fly.t){if(!bHas("ba.cloth"))h.push(["b_cloth","搭氣球","Start a balloon"]);else if(!balReady())h.push(["b_pump","打氣","Pump "+shared.count("ba.air")+"/"+AIR]);else h.push(["b_cbal","顏色","Color"])}
 if(near(S_RAD.x,S_RAD.z,5)&&!radPlanted()&&!radUp)h.push(["b_seed","種下去","Plant"]);return h});
shared.on(function(k){var i=+k.slice(3);if(/^(bt\.|xc\.train)/.test(k)){trDraw();if(/^bt\.\d/.test(k)&&shared.count(k)===1)trLaid(i);hintKey=null}else if(/^(ba\.|xc\.bal)/.test(k)){var was=balDraw.r;balDraw();balDraw.r=balReady();if(balDraw.r&&!was){hintKey=null;if(st.started&&near(S_BAL.x,S_BAL.z,16)){bParty(S_BAL.x,3,S_BAL.z);say("氣球好大！可以飛了","The balloon is full! Time to fly!")}}else if(k==="ba.cloth")hintKey=null}
 else if(/^fw\./.test(k))fwOn(i);else if(/^jf\./.test(k))jGot(i);else if(/^g[pwu]\./.test(k)){radGot(k);hintKey=null}});
/* say once what to do at a place that is not finished; Milo hears it again after a while */
var bTell=[[S_BAL,function(){return !balReady()},"搭氣球，快按打氣","Build a balloon: start it, then pump!"],[S_FW,function(){return !fwReady()},"把車廂搬到摩天輪","Carry the colored cars to the wheel."],[S_JET,function(){return jN()<5},"在泡泡上跳一跳","Jump on the bubbles to let the water out!"],[S_RAD,function(){return !radPlanted()&&!radUp},"種一個大蘿蔔","Plant a giant radish!"],[{x:TRW[0],z:TRW[1],r:4},function(){return !trReady()},"鋪鐵路，坐火車","Lay the track, then ride the train!"]],bWait=14,bDist=0;
function bStep(dt,now){trStep(dt,now);balStep(dt,now);fwStep(dt,now);jStep(dt,now);radStep(dt,now);if(!st.started)return;
 var r=st.act&&RIDE[st.act.id];if(r){if(!bDist){bDist=st.dist;if(st.act.id==="z_wheel")st.yaw=S_FW.a+.45}st.dist+=(10-st.dist)*Math.min(1,dt);if(st.act.id!=="z_wheel"&&st.t>1)follow(dt,.9)}else if(bDist){st.dist=bDist;bDist=0}
 if(bCam&&!st.act&&!near(bCam.P.x,bCam.P.z,11)){st.dist=bCam.d;st.pitch=bCam.p;bCam=null}
 if(!bFree()||hopping||holding!==null||$("say").classList.contains("show")||gAll().some(function(g){return !g.o&&!g.mine&&near(g.x,g.z,5)}))return;
 for(var i=0;i<5;i++){var q=bTell[i];if(near(q[0].x,q[0].z,q[0].r||7)&&q[1]()&&(q.t===undefined||EASY&&now-q.t>70)){q.t=now;say(q[2],q[3]);return}}
 if(!mem.five&&(mem.tut||0)>=GUIDE.length&&(bWait-=dt)<0){mem.five=1;save();say("可以蓋新東西了！看地圖","Five new things to build! Look at the map.")}}
plugStep.push(bStep);
radRound();trDraw();balDraw();balDraw.r=balReady();airS=balReady()?1:0;radDraw();P_FW.en=fwReady()?"Ferris wheel":"Wheel "+fwN()+"/6";P_JET.en=jN()===5?"Fountain":"Fountain "+jN()+"/5";bagDraw();
