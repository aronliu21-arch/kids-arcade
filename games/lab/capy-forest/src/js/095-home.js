/* ---------- things the two children keep together: one shared save ----------
   Every tablet has a full copy, so one child can play alone. When two tablets join, the copies are combined and nothing is lost:
   - counters only go up, and each tablet has its own column, so adding the larger of each column is always right
   - other values carry a clock; the later one wins
   It is separate from each child's own save (KEY), which is not touched. */
(function(o){for(var k in o)if(!ZY[k])ZY[k]=o[k]})({串:"ㄔㄨㄢˋ",以:"ㄧˇ",們:"ㄇㄣ˙",先:"ㄒㄧㄢ",可:"ㄎㄜˇ",壁:"ㄅㄧˋ",夠:"ㄍㄡˋ",家:"ㄐㄧㄚ",戶:"ㄏㄨˋ",敲:"ㄑㄧㄠ",旗:"ㄑㄧˊ",木:"ㄇㄨˋ",東:"ㄉㄨㄥ",桌:"ㄓㄨㄛ",毯:"ㄊㄢˇ",牆:"ㄑㄧㄤˊ",盆:"ㄆㄣˊ",窗:"ㄔㄨㄤ",籠:"ㄌㄨㄥˊ",蓋:"ㄍㄞˋ",西:"ㄒㄧ",頂:"ㄉㄧㄥˇ"});
var TKEY="ka-capy-forest-together"+(KID==="tester"?"-tester":"")+(window.__tgKey||""),TG={v:1,dev:"",n:0,c:{},s:{}},tgOn=[],tgOut=null;
try{var tv=JSON.parse(localStorage.getItem(TKEY));if(tv&&tv.v===1&&tv.c&&tv.s)TG=tv}catch(e){}
if(!TG.dev)TG.dev="d"+Math.random().toString(36).slice(2,9);
var tgLate;function tgSave(){clearTimeout(tgLate);tgLate=setTimeout(tgWrite,200)}
function tgWrite(){try{localStorage.setItem(TKEY,JSON.stringify(TG))}catch(e){}}
addEventListener("pagehide",tgWrite);
function tgTell(k){tgOn.forEach(function(f){try{f(k)}catch(e){if(window.console)console.error(e)}})}
var shared={
 count:function(k){var t=0;for(var d in TG.c)t+=TG.c[d][k]||0;return t},
 add:function(k,n){n=n===undefined?1:n|0;if(n<=0)return;var m=TG.c[TG.dev]=TG.c[TG.dev]||{};m[k]=(m[k]||0)+n;tgSave();tgPush("c",k);tgTell(k)},
 get:function(k){return TG.s[k]?TG.s[k][0]:undefined},
 set:function(k,v){TG.s[k]=[v,++TG.n,TG.dev];tgSave();tgPush("s",k);tgTell(k)},
 keys:function(p){return Object.keys(TG.s).filter(function(k){return k.indexOf(p)===0})},
 on:function(f){tgOn.push(f)},
 dump:function(){var o={};Object.keys(TG.c).sort().forEach(function(d){Object.keys(TG.c[d]).sort().forEach(function(k){o[d+"/"+k]=TG.c[d][k]})});Object.keys(TG.s).sort().forEach(function(k){o[k]=TG.s[k]});return o}};
function tgPush(w,k){if(!mate||!NET.live)return;tgOut=tgOut||{c:{},s:{}};if(w==="c")tgOut.c[k]=TG.c[TG.dev][k];else tgOut.s[k]=TG.s[k]}
function tgFlush(){if(!tgOut||!NET.live)return;var o=tgOut,c={};tgOut=null;c[TG.dev]=o.c;NET.send({t:"tg",c:c,s:o.s})}
/* a whole copy goes over in small pieces, so one message never gets too long */
function tgAll(ask){var d,k,c={},s={},n=0;function out(last){NET.send({t:"tg",c:c,s:s,ask:last&&ask?1:0});c={};s={};n=0}
 for(d in TG.c)for(k in TG.c[d]){(c[d]=c[d]||{})[k]=TG.c[d][k];if(++n>90)out()}for(k in TG.s){s[k]=TG.s[k];if(++n>90)out()}out(true)}
function okKey(k){return /^[\w.:-]{1,40}$/.test(k)&&k!=="__proto__"&&k!=="constructor"}
function okVal(v){return v===null||typeof v==="number"&&isFinite(v)||typeof v==="boolean"||typeof v==="string"&&v.length<=60}
function tgGet(m){var ch={},d,k,a,b;
 if(m.c&&typeof m.c==="object")for(d in m.c)if(/^d\w{3,9}$/.test(d)&&m.c[d]&&typeof m.c[d]==="object"){if(!TG.c[d]&&Object.keys(TG.c).length>40)continue;for(k in m.c[d]){a=m.c[d][k];if(okKey(k)&&typeof a==="number"&&a>0&&a<1e6){b=TG.c[d]=TG.c[d]||{};if(!(b[k]>=a)){b[k]=a|0;ch[k]=1}}}}
 if(m.s&&typeof m.s==="object")for(k in m.s){a=m.s[k];if(!okKey(k)||!Array.isArray(a)||!okVal(a[0])||typeof a[1]!=="number"||!(a[1]>0&&a[1]<1e9)||typeof a[2]!=="string")continue;b=TG.s[k];if(!b&&Object.keys(TG.s).length>3000)continue;
  if(!b||a[1]>b[1]||a[1]===b[1]&&a[2]>b[2]){TG.s[k]=[a[0],a[1]|0,a[2].slice(0,10)];ch[k]=1}TG.n=Math.max(TG.n,a[1]|0)}
 var L=Object.keys(ch);if(L.length){tgSave();L.forEach(tgTell)}
 if(m.ask)tgAll(false);if(m.mat&&Array.isArray(m.mat))matSync(m.mat)}

/* a separate room far outside the forest, such as a cave; the ground, the tap and the mood of the room come from the room itself */
var roomBack=null,lastOut=[0,1,0],lost=0;
function setRoom(r){if(r&&!room)roomBack=lastOut.slice();room=r||null;st.go=null;mark2.visible=false;if(!r&&roomBack){st.x=roomBack[0];st.z=roomBack[1];st.h=roomBack[2]+Math.PI;st.yaw=st.h+Math.PI;st.y=landY(st.x,st.z);camT.set(st.x,st.y+.8,st.z);roomBack=null}hintKey=null}
/* ---------- plug-in points for other files (quest.js and friends) ---------- */
var plugStep=[],plugHint=[],plugDo={},plugMsg={},plugJoin=[],plugLeave=[],plugGone=[],hadMate=false,newMate=false,tgWait=40;
function safe(f,a,b){try{return f(a,b)}catch(e){if(window.console)console.error(e)}}
function plugHints(){var h=[];plugHint.forEach(function(f){var q=safe(f);if(Array.isArray(q))h=h.concat(q)});h.forEach(function(q){if(q[3])PIC[q[0]]=q[3]});return h}
function plugFrame(dt,now){var fr=Math.hypot(st.x,st.z);if(room&&fr<40){room=null;roomBack=null}
 if(!room&&fr<40){lastOut=[st.x,st.z,st.h];lost=0}else if(!room&&(lost+=dt)>3){/* outside the world with no room around: go back to the last good place */roomBack=lastOut.slice();lost=0;setRoom(null)}
 if((tgWait-=dt)<0){tgWait=40;if(mate&&NET.live)tgAll(false)}var on=!!(mate&&NET.live);if(on&&newMate){newMate=false;tgAll(true);matHello()}if(on!==hadMate){hadMate=on;(on?plugJoin:plugLeave).forEach(function(f){safe(f)})}plugStep.forEach(function(f){safe(f,dt,now)});tgFlush()}
window.CapyForest={v:1,THREE:THREE,scene:scene,cam:cam,kid:KID,shared:shared,group:function(x,z,y){return grp(x,y||0,z)},model:function(l,m,p){return model(l,m,p)},glow:glowM,
 solid:function(x,z,r){var o=[x,z,r];SOLID.push(o);return function(){var i=SOLID.indexOf(o);if(i>=0)SOLID.splice(i,1)}},
 me:function(){return {x:st.x,y:st.y+jy,z:st.z,h:st.h,busy:busy()||!!st.act||playing()||!st.started,zone:mood.z.id,act:st.act&&st.act.id}},
 mate:function(){return mate?{x:mate.x,y:mate.y,z:mate.z,h:mate.h,busy:!!mate.busy,who:mate.who,zone:where(mate.x,mate.z).id}:null},
 isHost:lead,keep:function(f){locks.push(f)},want:function(f){if(tied())return;var m=mates.filter(f)[0];if(m)mate=m},live:function(){return !!(mate&&NET.live)},step:function(f){plugStep.push(f)},hint:function(f){plugHint.push(f)},onHint:function(id,f){plugDo[id]=f},
 send:function(o){if(mate&&NET.live)toMate({t:"x",o:o})},on:function(k,f){plugMsg[k]=f},onJoin:function(f){plugJoin.push(f);if(hadMate)safe(f)},onLeave:function(f){plugLeave.push(f)},
 /* everybody in the room: n = player number, mates() = the others, sendAll / sendTo reach them whoever mate is, on(k,f) gets f(o,n), onGone(f) gets f(n) */
 n:function(){return NET.me|0},mates:function(){return mates.map(function(m){return {n:m.n,x:m.x,y:m.y,z:m.z,h:m.h,busy:!!m.busy,who:m.who}})},sendAll:function(o){if(mates.length&&NET.live)NET.send({t:"xa",o:o})},sendTo:function(o,n){if(NET.live)NET.send({t:"xa",o:o},n)},onGone:function(f){plugGone.push(f)},
 say:say,zy:zy,zh:function(o){for(var k in o)if(!ZY[k])ZY[k]=o[k]},sfx:function(n){KAKit.sfx(n)},note:note,puff:puff,hop:function(x,z,a,b){hopTo(x,z,[a===undefined?x:a,b===undefined?z+1:b])},stop:stop,earn:function(k,n){earn(k,n,"")},ground:landY,save:save,mine:mem.mine=mem.mine||{},room:setRoom,view:function(y,p,d){st.yaw=y;st.pitch=p;if(d)st.dist=Math.max(NEAR,Math.min(14,d));camT.set(st.x,st.y+.8,st.z)},
 finds:function(){return FINDS.map(function(f){return [f[0],f[1],f[2],mem.finds[f[0]]||0]})},give:function(id){if(!FINDS.some(function(f){return f[0]===id}))return;mem.finds[id]=(mem.finds[id]||0)+1;save();mark("find")},
 place:function(o){PLACES.push(o)},mark:function(id){if(TASKS.some(function(t){return t[0]===id}))mark(id)}};

/* ---------- treehouse materials lying around: everything found goes into one shared pile ---------- */
var MATS={wood:["木頭","Wood","🪵"],flower:["花","Flowers","🌸"],lamp:["燈籠","Lanterns","🏮"]},HOUSE=[14.5,14.5],matN=[],matI={},matD=1;
/* what is left = everything ever found minus the price of every part that stands. If both children built the same part while apart, it is paid for once. */
function have(k){var c={wood:4,flower:5,lamp:6}[k],n=shared.count(k);PARTS.forEach(function(p){if(paid(p[0]))n-=p[c]});return Math.max(0,n+xtra(k))}
function earn(k,n,why){if(!MATS[k])return;shared.add(k,n);if(why!=="quiet")bagPop()}
function hash(a,b){var h=(a*374761393+b*668265263+parseInt(new Date().getDate(),10)*97)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}
/* the same spot on both tablets: it depends only on the day, the item and how often it was picked */
function matAt(i,n){for(var t=0;t<30;t++){var a=hash(i*31+t*7,n*13+1)*6.2832,r=5+Math.sqrt(hash(i*17+t*3,n*29+5))*25,x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(landY(x,z)<0||hillY(x,z)>.02||Math.hypot(x-HOUSE[0],z-HOUSE[1])<4.6||Math.hypot(x+5.2,z+3.2)<3||Math.hypot(x+14,z+14)<4.5||Math.hypot(x+13,z-13)<4||SITES.some(function(o){return Math.hypot(x-o[0],z-o[1])<5})||SOLID0.some(function(o){return Math.hypot(x-o[0],z-o[1])<o[2]+.9}))continue;return [x,z]}return [x,z]}
/* small round things need few faces */
G.o=new THREE.SphereGeometry(1,8,6);G.d=new THREE.CylinderGeometry(1,1,1,8);
function low(q){var c=q.slice();if(c[0]==="s"&&c[5]<.35)c[0]="o";if(c[0]==="c"&&c[5]<.2)c[0]="d";return c}
var SOLID0=SOLID.slice(),mats=[];
(function(){var G0={wood:join([["c","#a8754c",0,.17,0,.15,1,.15,1.5708,0,.35],["c","#f0d2a2",.0,.17,0,.12,1.02,.12,1.5708,0,.35],["c","#8d5f3c",.24,.16,.05,.12,.8,.12,1.5708,0,-.2],["c","#f0d2a2",.24,.16,.05,.095,.82,.095,1.5708,0,-.2]].map(shape),["#a8754c","#f0d2a2","#8d5f3c","#f0d2a2"]),
  flower:join([0,1,2].reduce(function(L,k){var x=(k-1)*.24,z=k%2*.18,h=.5+k*.08;L.push(["c","",x,h/2,z,.02,h,.02]);for(var j=0;j<5;j++)L.push(["s","",x+Math.cos(j*1.257)*.12,h,z+Math.sin(j*1.257)*.12,.09,.05,.09]);L.push(["s","",x,h+.03,z,.07]);return L},[]).map(shape),[0,1,2].reduce(function(C,k){var c=["#ff8fc2","#8fb8ff","#ffb86a"][k];return C.concat(["#5fb86a",c,c,c,c,c,"#ffe27a"])},[])),
  lamp:join([["c","",0,.12,0,.16,.06,.16],["s","",0,.42,0,.26,.28,.26],["c","",0,.72,0,.15,.06,.15],["t","",0,.84,0,.1]].map(shape),["#6a4a86","#ff7a4d","#6a4a86","#ffd34d"])};
 function shape(q){q=low(q);dum.position.set(q[2],q[3],q[4]);dum.scale.set(q[5],q[6]===undefined?q[5]:q[6],q[7]===undefined?q[5]:q[7]);dum.rotation.set(q[8]||0,q[9]||0,q[10]||0);dum.updateMatrix();return G[q[0]].clone().applyMatrix4(dum.matrix)}
 [["wood",13],["flower",13],["lamp",6]].forEach(function(q){var f=new THREE.InstancedMesh(G0[q[0]],q[0]==="lamp"?new THREE.MeshLambertMaterial({vertexColors:true,emissive:"#5a2a10"}):vcM,q[1]);f.frustumCulled=false;f.castShadow=true;scene.add(f);matI[q[0]]=f;for(var k=0;k<q[1];k++){mats.push({k:q[0],f:f,j:k,i:mats.length,wait:0});matN.push(0)}});
 mats.forEach(matPut)})();
function matPut(m){var p=matAt(m.i,matN[m.i]);m.x=p[0];m.z=p[1];matDraw(m)}
function matDraw(m){var s=m.wait>0?.0001:1.25;dum.position.set(m.x,landY(m.x,m.z),m.z);dum.rotation.set(0,m.i*1.7,0);dum.scale.setScalar(s);dum.updateMatrix();m.f.setMatrixAt(m.j,dum.matrix);m.f.instanceMatrix.needsUpdate=true}
function matTake(i,his){var m=mats[i];if(!m||m.wait>0)return;for(var n=0;n<10;n++)puff({wood:"#d9a066",flower:"#ff8fc2",lamp:"#ffd34d"}[m.k],m.x,.6+landY(m.x,m.z),m.z,rnd(-1.2,1.2),rnd(1,2.4),rnd(-1.2,1.2),.08,.9,5);
 matN[i]++;m.wait=45;matDraw(m);if(!his){shared.add(m.k,1);tell("mat",i);KAKit.sfx("pop");note({wood:330,flower:659,lamp:880}[m.k],.25,.05,"triangle");if(!shared.get("told")){shared.set("told",1);say("找到樹屋的東西","Something for a treehouse! See the map.")}}}
function matHello(){NET.send({t:"tg",mat:matN})}
/* both tablets keep the higher count, so an item one child already took is gone for both */
function matSync(L){L.slice(0,mats.length).forEach(function(n,i){n|=0;if(n>matN[i]&&n<1e5){matN[i]=n;matPut(mats[i])}})}
function matStep(dt){var free1=!st.act&&!st.ride&&!st.fork&&!st.top&&!playing();mats.forEach(function(m){if(m.wait>0){m.wait-=dt;if(m.wait<=0)matPut(m);return}var d=Math.hypot(st.x-m.x,st.z-m.z);if(d<1.15&&free1&&st.started)matTake(m.i);else if(d<7&&Math.random()<dt*1.5)puff("#fff3a8",m.x+rnd(-.3,.3),.5+landY(m.x,m.z),m.z+rnd(-.3,.3),0,.6,0,.04,.8,0)})}

/* ---------- the treehouse ---------- */
var told=0;
/* id, Chinese, English, picture, wood, flowers, lanterns, needs, colors */
var PARTS=[["floor","地板","Floor","🪜",6,0,0,"",["#d9a679","#f2c6d8","#a9c8f0","#c9e6b0"]],["wall","牆壁","Walls","🧱",8,2,0,"floor",["#ffe3ef","#cfe4fb","#fff0c2","#d8f0d0"]],["roof","屋頂","Roof","🏠",8,4,0,"wall",["#ff8fc2","#8fc3ff","#ffb86a","#8fd6a8"]],
 ["window","窗戶","Window","🪟",3,0,1,"wall",["#ffffff","#ffd34d","#ff9fd0","#8fc3ff"]],["slide","溜滑梯","Slide","🛝",8,2,0,"floor",["#8fc3ff","#ff8fc2","#ffd34d","#7fdc9a"]],["light","燈串","Lights","🏮",2,0,4,"floor",["#ffd34d","#ff8fc2","#7fd9ff","#b79cff"]],
 ["pot","花盆","Flower pots","🪴",2,6,0,"floor",["#ff8fc2","#ffd34d","#b79cff","#ffffff"]],["table","桌子","Table","🫖",4,2,0,"floor",["#fff6e6","#ffd6ea","#cfe4fb","#d8f0d0"]],["rug","地毯","Rug","🧶",0,6,0,"floor",["#b79cff","#ff8fc2","#8fd6a8","#ffb86a"]],
 ["flag","旗子","Flag","🚩",3,3,0,"floor",["#ff6f91","#5aa9ff","#ffd34d","#7fdc9a"]],["garden","花園","Garden","🌷",2,8,0,"",["#ff8fc2","#ffd34d","#8fb8ff","#ffffff"]],["bell","鈴鐺","Bell","🔔",2,2,2,"floor",["#ffd34d","#dfe6ee","#ffb0c8","#c9a0ff"]]],HITS=4;
var PLACES=[{x:HOUSE[0],z:HOUSE[1],zh:"樹屋",en:"Treehouse",emoji:"🏡",hop:[10.9,10.9]}];
var HA=Math.atan2(-HOUSE[0],-HOUSE[1]),hG=grp(HOUSE[0],0,HOUSE[1]),hM=[],hSig="";hG.rotation.y=HA;SOLID.push([HOUSE[0],HOUSE[1],1]);
function HW(x,z){return [HOUSE[0]+Math.cos(HA)*x+Math.sin(HA)*z,HOUSE[1]-Math.sin(HA)*x+Math.cos(HA)*z]}
function partOf(id){return PARTS.filter(function(p){return p[0]===id})[0]}
function paid(id){return shared.count("h."+id)>0}
function done(id){return paid(id)&&shared.count("hit."+id)>=HITS}
function building(){return PARTS.filter(function(p){return paid(p[0])&&!done(p[0])})[0]}
function can(p){return !paid(p[0])&&(!p[7]||done(p[7]))&&have("wood")>=p[4]&&have("flower")>=p[5]&&have("lamp")>=p[6]}
function shade(p){return p[8][(shared.get("col."+p[0])|0)%4]}
/* clearings: the treehouse, the night market corner and the cave corner */
var CLEAR=[[HOUSE[0],HOUSE[1],5.6],[-13,13,4.4],[-14,-14,4.8]];
function clearOf(x,z){return CLEAR.ring&&Math.abs(Math.hypot(x,z)-CLEAR.ring)<1.25||CLEAR.some(function(c){return Math.hypot(x-c[0],z-c[1])<c[2]})}
function clearAll(){trees.slice().forEach(function(g){if(g.parent===scene&&clearOf(g.position.x,g.position.z)){scene.remove(g);trees.splice(trees.indexOf(g),1);for(var i=SOLID.length-1;i>=0;i--)if(Math.hypot(SOLID[i][0]-g.position.x,SOLID[i][1]-g.position.z)<.1)SOLID.splice(i,1)}});
(function(){var o=new THREE.Matrix4().makeScale(.0001,.0001,.0001);for(var i=0;i<520;i++){var c=BC[i%26];if(clearOf(c[0],c[1]))bush.setMatrixAt(i,o)}bush.instanceMatrix.needsUpdate=true})();
 scene.children.slice().forEach(function(o){if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent&&(o.geometry===G.c||o.geometry===G.s||/Icosa/.test(o.geometry.type))&&o.position.y<1&&clearOf(o.position.x,o.position.z))scene.remove(o)})}
clearAll();
(function(){var m=new THREE.Mesh(join([limb(0,0,-.2,.15,3.4,-.4,.95),limb(.1,3,-.4,-2.2,5.3,-.6,.42),limb(.1,3,-.4,2.3,5.5,-.9,.42),limb(.1,3.2,-.4,.2,6.4,-1.2,.45),limb(0,.5,0,1.3,-.1,.7,.3),limb(0,.5,0,-1.3,-.1,.5,.3),limb(0,.5,-.4,.2,-.1,-1.6,.3)]),barkM);m.castShadow=m.receiveShadow=true;hG.add(m);
 var f=new THREE.InstancedMesh(bloomG,bloomM,420),T=[[-2.4,5.7,-.8,1.6],[2.4,5.9,-1,1.6],[.2,6.9,-1.3,1.9],[0,6,-2.4,1.5]];for(var i=0;i<420;i++){var t=T[i%4],a=sr(0,6.283),b=sr(-1,1),r=t[3]*sr(.75,1.05),q=Math.sqrt(1-b*b);dum.position.set(t[0]+Math.cos(a)*q*r*1.15,t[1]+b*r*.75,t[2]+Math.sin(a)*q*r);dum.rotation.set(sr(-1,1),sr(0,6.3),sr(-1,1));var s=sr(.7,1.15);dum.scale.set(s,s,s);dum.updateMatrix();f.setMatrixAt(i,dum.matrix);f.setColorAt(i,tint.set(["#ffffff","#ffeaf4","#ffd3e8","#e9ecff"][i%4]))}f.computeBoundingSphere();f.castShadow=true;hG.add(f)})();
var PY=2.15;
function houseDraw(){var sig=PARTS.map(function(p){return done(p[0])?shared.get("col."+p[0])|0:paid(p[0])?"b"+Math.min(HITS,shared.count("hit."+p[0])):"-"}).join();if(sig===hSig)return;hSig=sig;hM.forEach(function(m){hG.remove(m);m.geometry.dispose()});hM=[];
 var L=[],W=[],C={},D={},i,k,W0="#c98f63",W1="#a8754c";PARTS.forEach(function(p){C[p[0]]=shade(p);D[p[0]]=done(p[0])});
 /* an empty plot shows what is coming: a low ring of stones, a saw bench */
 for(i=0;i<16;i++){var a=i/16*6.283;if(Math.abs(Math.cos(a))<.35&&Math.sin(a)>0)continue;L.push(["s","#d8cfe2",Math.cos(a)*3.7,.08,Math.sin(a)*3.7,.28,.17,.24])}
 L.push(["b",W0,-3.1,.5,2.2,1.1,.09,.5,0,.4],["c",W1,-3.5,.25,2.3,.06,.5,.06],["c",W1,-2.7,.25,2,.06,.5,.06]);
 var B=building();if(B){L.push(["b","#e8c79a",-3.1,.62,2.2,1,.12,.2,0,.3],["b","#e8c79a",-3.05,.74,2.2,.9,.12,.2,0,.6]);k=Math.min(HITS,shared.count("hit."+B[0]));for(i=0;i<HITS;i++)W.push(["s",i<k?"#ffd34d":"#ffffff",-3.55+i*.3,1.15,2.2,.1])}
 if(D.floor){for(i=0;i<9;i++)L.push(["b",i%2?C.floor:"#e8c79a",-2.4+i*.6,PY,.75,.57,.12,3.5]);[[-2.4,2.2],[2.4,2.2],[-2.4,-.7],[2.4,-.7]].forEach(function(q){L.push(["c",W1,q[0],PY/2,q[1],.12,PY,.12])});
  [-2.1,-1.3].forEach(function(x){L.push(["c",W0,x,PY/2+.15,2.95,.05,PY+.75,.05,-.42])});for(i=0;i<6;i++)L.push(["c","#e8c79a",-1.7,.3+i*.36,3.32-i*.16,.045,.85,.045,0,0,1.5708]);
  L.push(["c",W0,.9,PY+.62,2.42,.05,2.9,.05,0,0,1.5708]);for(i=0;i<5;i++)L.push(["c",W0,-.4+i*.65,PY+.33,2.42,.045,.6,.045])}
 if(D.wall){for(i=0;i<9;i++)L.push(["b",i%2?C.wall:"#ffffff",-2.4+i*.6,PY+1,-.92,.58,1.9,.1]);[-1,1].forEach(function(s){for(i=0;i<3;i++)L.push(["b",i%2?C.wall:"#ffffff",s*2.65,PY+.62,-.62+i*.58,.1,1.15,.56]);L.push(["c",W1,s*2.65,PY+1.05,-.92,.09,2.1,.09],["c",W1,s*2.65,PY+1.05,2.3,.08,2.1,.08])})}
 if(D.roof){for(i=0;i<5;i++)[-1,1].forEach(function(s){L.push(["b",i%2?"#ffffff":C.roof,s*(2.75-i*.6),PY+2.12+i*.27,.7,.72,.09,3.9,0,0,-s*.42])});L.push(["c",C.roof,0,PY+3.42,.7,.12,3.9,.12,1.5708])}
 if(D.window){L.push(["s","#bfe6ff",0,PY+1.1,-.84,.5,.5,.05],["t",C.window,0,PY+1.1,-.82,.52],["b",C.window,0,PY+1.1,-.8,.98,.06,.05],["b",C.window,0,PY+1.1,-.8,.06,.98,.05])}
 if(D.slide){for(i=0;i<12;i++){var u=i/11,x=2.75+u*2.9,y=PY*(1-u*u*(3-2*u))+.12;L.push(["b",C.slide,x,y,1.6,.36,.08,.95,0,0,-Math.sin(u*3.14)*.95],["b","#ffffff",x,y+.14,1.12,.36,.24,.07,0,0,-Math.sin(u*3.14)*.95],["b","#ffffff",x,y+.14,2.08,.36,.24,.07,0,0,-Math.sin(u*3.14)*.95])}}
 if(D.light)for(i=0;i<13;i++){u=i/12;W.push(["s",i%2?C.light:"#fff0b8",-2.6+u*5.2,PY+(D.wall?2:1.35)-Math.sin(u*9.42%3.14)*.28,2.5,.12,.15,.12])}
 if(D.pot)[[-2.3,2.1],[2.35,-.45],[-2.35,-.45]].forEach(function(q){L.push(["c","#d98a5a",q[0],PY+.2,q[1],.2,.3,.2]);for(k=0;k<6;k++)L.push(["s",k%3?C.pot:"#5fb86a",q[0]+Math.cos(k)*.16,PY+.46+(k%2)*.12,q[1]+Math.sin(k)*.16,.13])});
 if(D.table)L.push(["c",C.table,0,PY+.42,.1,.5,.07,.5],["c",W1,0,PY+.22,.1,.08,.4,.08],["s","#8fc3ff",-.05,PY+.6,.1,.17,.15,.17],["n","#8fc3ff",.16,PY+.62,.1,.05,.2,.05,0,0,-1],["c","#ffffff",.3,PY+.5,.25,.07,.1,.07],["c","#ffffff",-.3,PY+.5,.25,.07,.1,.07]);
 if(D.rug)L.push(["c",C.rug,0,PY+.075,.85,1.9,.03,1.25],["c","#ffffff",0,PY+.085,.85,1.5,.03,.95],["c",C.rug,0,PY+.095,.85,1.1,.03,.68]);
 if(D.flag)L.push(["c","#ffffff",2.65,PY+2.3,2.35,.045,2.5,.045],["n",C.flag,2.65,PY+3.25,1.85,.3,.95,.05,-1.5708],["s","#ffd34d",2.65,PY+3.6,2.35,.09]);
 if(D.bell)L.push(["c",W1,-2.65,PY+1.75,2.62,.04,.6,.04,1.5708],["n",C.bell,-2.65,PY+1.4,2.85,.2,.36,.2],["s","#8d5f3c",-2.65,PY+1.2,2.85,.07]);
 if(D.garden)for(i=0;i<34;i++){a=.6+i/33*5.1+1.571;var r=3.15+(i%3)*.22,h=.35+(i%4)*.1;x=Math.cos(a)*r;var z=Math.sin(a)*r;if(x>1.8&&Math.abs(z-1.6)<1||x<-1&&z>1.5)continue;L.push(["c","#5fb86a",x,h/2,z,.025,h,.025]);L.push(["s",i%4?C.garden:"#ffffff",x,h+.05,z,.13,.15,.13])}
 var m=model(L.map(low),vcM,hG);m.castShadow=m.receiveShadow=true;hM.push(m);if(W.length)hM.push(model(W.map(low),glowM,hG));
 var n=PARTS.filter(function(p){return D[p[0]]}).length;$("bag").dataset.n=n}
/* hammering and tea time use the same one-button system as the boat and the sled, so a friend who stands close joins in */
var hf=HW(-2.4,3.9),ht0=HW(-1.7,4.3);
FUN.push(["z_ham","敲敲敲","Hammer","",null,3.2,"敲敲敲！","Bang bang bang!",hf[0],hf[1],3,function(){return !!building()}],["z_tea","上樹屋","Go up","",null,13,"我們的家！","Our house!",ht0[0],ht0[1],3,function(){return done("floor")}]);
TWO.z_ham=[1.7,0];
var HOMEFUN={z_ham:1,z_tea:1};TWO.z_tea=[0,0];OWNY.z_tea=1;PIC.z_ham="🔨";PIC.z_tea="🏡";PIC.h_plan="🏗️";
/* TOY[id] = {b: begin, p: pose, e: end, f: finished} for one-button activities in other files; ALONE = the friend is not pulled in */
var TOY={},ALONE={};
function homeBegin(id){if(TOY[id]){TOY[id].b();return}st.h=id==="z_ham"?Math.atan2(HW(-3.1,2.2)[0]-st.x,HW(-3.1,2.2)[1]-st.z):HA}
function homeEnd(id){if(TOY[id]){st.y=landY(st.x,st.z);if(TOY[id].e)TOY[id].e();return}var p=id==="z_tea"&&done("slide")&&st.t>=12.6?HW(6.3,1.6):null;st.y=0;if(p){st.x=p[0];st.z=p[1]}}
function homePose(id,t,dt,now){if(TOY[id]){TOY[id].p(t,dt,now);return}var w,u,p,two=st.act.two;if(id==="z_tea"&&two)t=Math.max(0,t-.9*two);
 if(id==="z_ham"){w=Math.abs(Math.sin(t*6));body.rotation.x=-.28;legs[0].rotation.x=-2+w*1.3;legs[1].rotation.x=-1.6+w*.9;head.rotation.x=.25-w*.15;var n=Math.floor(t*6/3.1416);if(n!==st.act.k){st.act.k=n;note(rnd(170,210),.08,.09,"square");p=HW(-3.1,2.2);for(u=0;u<5;u++)puff(u%2?"#ffe27a":"#e8c79a",p[0],.8,p[1],rnd(-1.4,1.4),rnd(.8,2.2),rnd(-1.4,1.4),.06,.6,6)}}
 else{var A=HW(-1.7,4.3),B=HW(-1.7,3),C=HW(two===2?0:two?1.2:-1.2,1.05),S0=HW(2.6,1.6),S1=HW(6.3,1.6),sl=done("slide");
  if(t<1.6){u=t/1.6;st.x=mix(A[0],B[0],u);st.z=mix(A[1],B[1],u);st.y=PY*ease2(u);st.h=HA+Math.PI;body.rotation.x=-.6*Math.sin(u*3.14);legs.forEach(function(l,i){l.rotation.x=Math.sin(t*12+(i%3?0:3.14))*.6})}
  else if(t<2.4){u=ease2((t-1.6)/.8);st.x=mix(B[0],C[0],u);st.z=mix(B[1],C[1],u);st.y=PY+.06;st.h=HA+Math.PI*(1-u);body.rotation.x=0}
  else if(t<10){st.x=C[0];st.z=C[1];st.y=PY+.06;st.h=HA;body.position.y=-.25;legs.forEach(function(l,i){l.rotation.x=i<2?-1.3:1.3});eyes.forEach(function(e){e.scale.y=t%2.6<.9?.15:1});head.rotation.z=Math.sin(t*1.6)*.1;head.rotation.x=t%2.6<.9?-.2:.05;if(Math.random()<dt*2.5)puff(Math.random()<.5?"#ff8fc2":"#ffd34d",st.x+rnd(-.4,.4),st.y+1.6,st.z+rnd(-.4,.4),0,.7,0,.09,1.4,0);if(done("bell")&&Math.floor(t)!==st.act.k){st.act.k=Math.floor(t);if(st.act.k%3===0)note(1175,.9,.05)}}
  else if(sl){u=t-10;legs.forEach(function(l,i){l.rotation.x=i<2?-1.2:1.2});if(u<.7){u=ease2(u/.7);st.x=mix(C[0],S0[0],u);st.z=mix(C[1],S0[1],u);st.y=PY+.06;st.h=HA+1.5708}else{if(!st.act.s){st.act.s=1;slide(900,300,.9,.05)}u=Math.min(1,(u-.7)/1.1);st.x=mix(S0[0],S1[0],u);st.z=mix(S0[1],S1[1],u);var q=Math.min(1,u*1.2);st.y=PY*(1-q*q*(3-2*q))+.1*(1-u);st.h=HA+1.5708;body.rotation.x=Math.sin(q*3.14)*.4}}
  else{u=ease2((t-10)/2);st.x=mix(C[0],A[0],u);st.z=mix(C[1],A[1],u);st.y=PY*(1-ease2((u-.3)/.7));st.h=HA}}}
/* the friend slides down after you, not inside you */
function hammered(){var B=building();if(!B)return;shared.add("hit."+B[0],1);var k=shared.count("hit."+B[0]);if(k>=HITS)builtNow(B);else say("再敲敲",(HITS-k)+" more to go! Hammer together.")}
var cheerT={};
function builtNow(p){if(cheerT[p[0]])return;cheerT[p[0]]=1;houseDraw();KAKit.sfx("win");say(p[1]+"完成",p[2]+" is finished! We built it!");for(var i=0;i<46;i++)puff(["#ffd34d","#ff8fc2","#8fc3ff","#8fe0a8"][i%4],HOUSE[0]+rnd(-2.5,2.5),rnd(1,4),HOUSE[1]+rnd(-2.5,2.5),rnd(-1.6,1.6),rnd(1.4,3.6),rnd(-1.6,1.6),.13,1.6,4)}
shared.on(function(k){if(/^(h|hit|col)\./.test(k)){var B=k.indexOf("hit.")===0&&partOf(k.slice(4));if(B&&done(B[0])&&st.started&&near(HOUSE[0],HOUSE[1],14))builtNow(B);houseDraw();if(!$("home").classList.contains("hide"))homeOpen()}bagDraw()});
/* what is in the shared pile, always in view */
function bagDraw(){var h="";for(var k in MATS)h+="<b data-m='"+k+"'>"+MATS[k][2]+Math.min(999,have(k))+"</b>";if($("bag").innerHTML!==h)$("bag").innerHTML=h;$("bag").classList.toggle("ready",!building()&&PARTS.some(can))}
function bagPop(){var b=$("bag");b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop")}
function homeHints(){if(!near(HOUSE[0],HOUSE[1],6.2))return [];return [["h_plan","樹屋","Treehouse"]]}
function homeOpen(){var B=building(),h="";PARTS.forEach(function(p){var d=done(p[0]),b=paid(p[0])&&!d,ok=can(p)&&!B,lock=p[7]&&!done(p[7]);
  h+="<button data-h='"+p[0]+"' class='"+(d?"ok":b?"now":ok?"can":"no")+"'"+(d?" style='background:"+shade(p)+"'":"")+"><i class='em'>"+p[3]+"</i>"+zy(p[1])+"<small>"+(d?"🎨 "+p[2]:b?"🔨 "+Math.min(HITS,shared.count("hit."+p[0]))+"/"+HITS:lock?"🔒 "+partOf(p[7])[3]:[["🪵",4],["🌸",5],["🏮",6]].filter(function(q){return p[q[1]]}).map(function(q){return q[0]+p[q[1]]}).join(" "))+"</small></button>"});
 $("hgrid").innerHTML=h;$("htitle").innerHTML=zy("樹屋")+" Treehouse <b>"+Object.keys(MATS).map(function(k){return MATS[k][2]+have(k)}).join(" ")+"</b>";$("home").classList.remove("hide");
 [].forEach.call($("hgrid").children,function(b){b.onclick=function(){homeTap(b.dataset.h)}})}
function homeTap(id){var p=partOf(id),B=building();
 if(done(id)){shared.set("col."+id,((shared.get("col."+id)|0)+1)%4);KAKit.sfx("pop");return}
 if(B){$("home").classList.add("hide");say("先敲敲","Hammer the "+B[2].toLowerCase()+" first!");return}
 if(p[7]&&!done(p[7])){KAKit.sfx("tap");say("先蓋"+partOf(p[7])[1],"Build the "+partOf(p[7])[2].toLowerCase()+" first.");return}
 if(!can(p)){KAKit.sfx("tap");say("東西不夠","Find more things in the forest!");bagPop();return}
 shared.add("h."+id,1);$("home").classList.add("hide");KAKit.sfx("ding");funStart("z_ham")}
$("hclose").onclick=function(){$("home").classList.add("hide")};
function homeStep(dt,now){matStep(dt);var far=Math.hypot(cam.position.x-HOUSE[0],cam.position.z-HOUSE[1]);hG.visible=far<44;
 if(far<30&&hG.children[1])hG.children[1].visible=far>4;
 var r=!building()&&PARTS.some(can);if(r&&!told&&st.started&&!st.act&&!hs){told=1;say("可以蓋樹屋了","You can build! Go to the treehouse on the map.")}if(!r)told=0}
houseDraw();bagDraw();
plugDo.h_plan=homeOpen;plugHint.push(homeHints);
