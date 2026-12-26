var under=hair(.062,.02),guard=hair(.092,.007);
function fur(parent,cx,cy,cz,sx,sy,sz,n,face,geo,lay,fm){var f=new THREE.InstancedMesh(geo,fm||coat,n),d=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),k=0,i,off=Math.random()*6;
 for(i=0;i<n;i++){var y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996+off,x=Math.cos(a)*r,z=Math.sin(a)*r;if(face&&z>.3&&y<.65)continue;
  d.position.set(cx+x*sx*.98,cy+y*sy*.98,cz+z*sz*.98);var nv=new THREE.Vector3(x/sx,y/sy,z/sz).normalize(),v=nv.clone();v.z-=lay;v.y-=.35;v.normalize().addScaledVector(nv,.12).normalize();
  d.quaternion.setFromUnitVectors(up,v);var q=.7+Math.random()*.6;d.scale.set(q,q,q);d.updateMatrix();f.setMatrixAt(k,d.matrix);var t=geo===guard?rnd(.98,1.18):rnd(.84,1.1);f.setColorAt(k,tint.setRGB(t,t*.98,t*.95));k++}
 f.count=k;f.receiveShadow=true;parent.add(f)}
meshFur(body,G0.t,5600,under,coat);meshFur(body,G0.t,1200,guard,coat);
meshFur(head,G0.h,2600,under,coat,noFace);meshFur(head,G0.h,400,guard,coat,noFace);
legs.forEach(function(l){meshFur(l,G0.l,380,under,coat)});
var whisk=grp(0,-.11,.61,head);(function(){var pts=[];[-1,1].forEach(function(sd){for(var k=0;k<5;k++){var y=(k-2)*.035;pts.push(sd*.2,y,0,sd*(.34+Math.random()*.08),y*2.2-.03,-.05)}});var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));whisk.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:"#fff8f0",transparent:true,opacity:.85})))})();
var basket=[0,1,2].map(function(k){var m=M("s",k===2?"#ff9f2e":"#ff6f91",body,(k-1)*.26,1.34,-.25-(k%2)*.2,.17);m.visible=false;return m}),held=0;
function showHeld(){basket.forEach(function(m,k){m.visible=k<held})}
var orange=grp(0,.55,-.05,head);M("s","#ff9f2e",orange,0,0,0,.2,.18,.2);M("s","#5fb86a",orange,.05,.19,0,.12,.03,.07);orange.visible=false;
var shadow=grp(0,0,1);
capy.traverse(function(o){if(o.isMesh&&!o.isInstancedMesh){o.castShadow=true}});
/* visiting friends: same round build, fur and light as the capybara */
var softHair=hair(.07,.03),pals=[];
var shellT=tex(128,128,function(g,w,h){g.fillStyle="#6f9a6a";g.fillRect(0,0,w,h);g.strokeStyle="#47684a";g.lineWidth=4;for(var y=0;y<6;y++)for(var x=0;x<6;x++){var px=x*26+(y%2)*13,py=y*23;g.fillStyle=["#8bb57c","#7fab74","#9cc28a"][(x+y)%3];g.beginPath();for(var k=0;k<6;k++){var q=k*1.0472;g.lineTo(px+Math.cos(q)*13,py+Math.sin(q)*13)}g.closePath();g.fill();g.stroke()}},2,1);
function pal(type,col,soft,size,speed){
 var g=grp(0,0,0),b=grp(0,0,0,g),fm=lam({color:col}),sm=lam({color:soft}),legs=[],eyes=[],head;
 function ball(m,p,x,y,z,sx,sy,sz){return CM(m,p,x,y,z,sx,sy,sz)}
 function eye(p,x,y,z,k){[-1,1].forEach(function(d){var e=grp(d*x,y,z,p);M("s","#2a1b25",e,0,0,0,.075*k,.09*k,.06*k);M("s","#ffffff",e,d*.02,.03,.05*k,.025*k);eyes.push(e)})}
 function coatFur(p,cx,cy,cz,sx,sy,sz,n,face,lay){var f0=p.children.length;fur(p,cx,cy,cz,sx,sy,sz,n,face,softHair,lay,fm);p.children[f0].frustumCulled=false}
 function leg(x,z,len){var l=grp(x,.45,z,b);ball(fm,l,0,-.2,0,.17,len,.19);ball(sm,l,0,-.4,.07,.16,.08,.2);legs.push(l)}
 if(type==="capy"){var G1={t:capyGeo("torso"),h:capyGeo("head"),l:capyGeo("leg"),e:capyGeo("ear")};["t","h","l"].forEach(function(k){tintGeo(G1[k],col,soft)});tintGeo(G1.e,col,"#f7a8c4");
  part(G1.t,b);head=grp(0,1.12,.62,b);part(G1.h,head);
  [-1,1].forEach(function(d){part(G1.e,grp(d*.3,.34,-.08,head));M("s","#6b4650",head,d*.1,-.02,.67,.035,.03,.025);M("s","#ff9fbc",head,d*.37,-.08,.27,.07,.05,.06)});eye(head,.29,.1,.31,1);
  meshFur(b,G1.t,2000,softHair,fm);meshFur(head,G1.h,900,softHair,fm,noFace);[[-.34,.38],[.34,.38],[-.36,-.55],[.36,-.55]].forEach(function(q){var l=grp(q[0],.45,q[1],b);part(G1.l,l);legs.push(l)})}
 if(type==="pig"){ball(fm,b,0,.72,-.1,.66,.58,.8);head=grp(0,1.05,.62,b);ball(fm,head,0,0,0,.45,.43,.42);var sn=M("c","#ee8fae",head,0,-.08,.45,.18,.14,.15);sn.rotation.x=1.5708;
  [-1,1].forEach(function(d){M("s","#b85a7c",head,d*.06,-.08,.53,.028,.045,.015);var e=M("n","#f2a0bd",head,d*.27,.4,-.02,.15,.26,.07);e.rotation.z=-d*.45;M("s","#ff86ae",head,d*.3,-.1,.3,.09,.06,.06)});eye(head,.19,.1,.39,.9);
  var tl=M("t","#ee8fae",b,0,.85,-.92,.11);tl.rotation.y=1.2;coatFur(b,0,.72,-.1,.66,.58,.8,1100,false,1.4);coatFur(head,0,0,0,.45,.43,.42,400,true,1.2);[[-.33,.35],[.33,.35],[-.35,-.5],[.35,-.5]].forEach(function(q){leg(q[0],q[1],.27)})}
 if(type==="duck"){ball(fm,b,0,.55,-.1,.45,.4,.62);var tail=M("n",col,b,0,.72,-.7,.18,.36,.14);tail.rotation.x=-1.0;head=grp(0,1.08,.34,b);ball(fm,head,0,0,0,.34,.33,.33);
  M("s","#ff9f2e",head,0,-.07,.36,.19,.07,.2);M("s","#e8821c",head,0,-.13,.33,.15,.04,.16);[-1,1].forEach(function(d){ball(fm,b,d*.43,.6,-.15,.1,.24,.4);M("s","#ff9fbc",head,d*.25,-.04,.22,.07,.045,.05)});eye(head,.17,.08,.28,.85);
  coatFur(b,0,.55,-.1,.45,.4,.62,800,false,1.6);coatFur(head,0,0,0,.34,.33,.33,300,true,1.2);[-.18,.18].forEach(function(x){var l=grp(x,.3,-.05,b);M("c","#ff9f2e",l,0,-.14,0,.045,.3,.045);M("s","#ff9f2e",l,0,-.28,.1,.13,.035,.18);legs.push(l)})}
 if(type==="turtle"){var sh=new THREE.Mesh(new THREE.SphereGeometry(1,28,14,0,6.2832,0,1.65),lam({map:shellT}));sh.scale.set(.68,.56,.82);sh.position.set(0,.42,-.08);b.add(sh);M("t","#cdb98a",b,0,.4,-.08,.66,.8,1.4).rotation.x=1.5708;ball(sm,b,0,.4,-.08,.62,.14,.76);
  head=grp(0,.62,.84,b);ball(fm,head,0,0,0,.27,.25,.28);M("s","#ff9fbc",head,.17,-.06,.2,.06,.04,.04);M("s","#ff9fbc",head,-.17,-.06,.2,.06,.04,.04);eye(head,.13,.07,.23,.8);
  [[-.5,.4],[.5,.4],[-.5,-.55],[.5,-.55]].forEach(function(q){var l=grp(q[0],.36,q[1],b);ball(fm,l,0,-.17,0,.16,.21,.18);legs.push(l)})}
 g.scale.setScalar(size);g.visible=false;
 var P={g:g,b:b,head:head,hy:head.position.y,hz:head.position.z,legs:legs,eyes:eyes,type:type,speed:speed,size:size,mode:"away",t:0,stay:0,x:0,z:0,tx:0,tz:0,h:0,walk:0,next:""};pals.push(P);return P}
pal("capy","#9c6b4a","#d9b693",.85,1);pal("pig","#f4a9c4","#ffd3e2",.8,1.1);pal("duck","#ffd95a","#fff0b0",.62,1.2);pal("duck","#fff6ee","#ffffff",.58,1.25);pal("turtle","#9fcf8e","#e8dcae",.7,.55);
/* friends who live in the new places (friends-model.js, made by tools/sculpt-capy-friends.py) */
function bytes(s){var b=atob(s),u=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function friendGeo(d){var v=new Int16Array(bytes(d.v).buffer),c=bytes(d.c),p=new Float32Array(v.length),k=new Float32Array(v.length),C=new THREE.Color(),i;for(i=0;i<v.length;i++)p[i]=v[i]/1000;for(i=0;i<c.length;i+=3){C.setRGB(c[i]/255,c[i+1]/255,c[i+2]/255,THREE.SRGBColorSpace);k[i]=C.r;k[i+1]=C.g;k[i+2]=C.b}
 var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("color",new THREE.BufferAttribute(k,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(d.i).buffer),1));g.computeVertexNormals();return g}
var whiteM=lam({color:"#ffffff"}),spike=hair(.2,.032);
function friend(id,x,z,r,low){var d=window.CAPY_FRIENDS[id],g=grp(0,0,0),b=grp(0,0,0,g),legs=[],eyes=[],B=friendGeo(d.b),H=friendGeo(d.h),L=friendGeo(d.l);
 part(B,b).castShadow=true;var head=grp(d.hd[0],d.hd[1],d.hd[2],b);part(H,head).castShadow=true;
 d.f.forEach(function(f){var e=grp(f[1],f[2],f[3],head);M("s",f[7],e,0,0,0,f[4],f[5],f[6]);if(f[0]==="e"){M("s","#ffffff",e,.02,.03,f[6]*.8,.026);eyes.push(e)}});
 d.lg.forEach(function(q){var l=grp(q[0],q[1],q[2],b);part(L,l).castShadow=true;legs.push(l)});
 var n0=b.children.length,h0=head.children.length;
 function face(p){return p.z>.12&&p.y<.3||p.z>.3}
 if(d.fur===2){meshFur(b,B,620,spike,whiteM,function(p){return p.z>.38||p.y<.42});meshFur(head,H,130,spike,whiteM,function(p){return p.z>-.02||p.y<.05})}
 else if(d.fur){meshFur(b,B,Math.round(1500*d.fur),softHair,whiteM);meshFur(head,H,Math.round(700*d.fur),softHair,whiteM,face)}
 var fur=b.children.slice(n0).concat(head.children.slice(h0));fur.forEach(function(f){f.frustumCulled=true;f.computeBoundingSphere()});
 g.scale.setScalar(d.size);var P={g:g,b:b,head:head,hy:d.hd[1],hz:d.hd[2],legs:legs,eyes:eyes,type:id,key:id,speed:d.speed,size:d.size,mode:"chill",t:rnd(2,8),stay:1e9,x:x,z:z,tx:x,tz:z,h:rnd(0,6),walk:0,next:"",home:[x,z,r],lowY:low,fur:fur,swim:id==="frog"||id==="otter"};pals.push(P);return P}
["capy","pig","duck","duck2","turtle"].forEach(function(k,i){pals[i].key=k});
friend("frog",19,7.4,6.4,0);friend("otter",24,-4.6,7,-.2);friend("penguin",-3.2,-18.4,5,0);friend("chick",-4.4,-18.8,5,0);
friend("panda",-19.6,2.4,5.5,-.22);friend("deer",-25.6,2,5.5,-.44);friend("fox",2.4,20.4,5.5,-.24);friend("hedgehog",-2,25.6,5,-.02);
var PALS={capy:["水豚","Capybara"],pig:["小豬","Pig"],duck:["小鴨","Duck"],duck2:["白鴨","White duck"],turtle:["烏龜","Turtle"],frog:["青蛙","Frog"],otter:["水獺","Otter"],penguin:["企鵝","Penguin"],chick:["小企鵝","Baby penguin"],panda:["熊貓","Panda"],deer:["小鹿","Fawn"],fox:["狐狸","Fox"],hedgehog:["刺蝟","Hedgehog"]};
var line=[];/* friends walking behind the capybara */

var partner=null;
function spot(P){var k=Math.random();P.next="chill";
 if(P.home){var n=0;do{var a3=rnd(0,7),r3=Math.sqrt(Math.random())*P.home[2];P.tx=P.home[0]+Math.cos(a3)*r3;P.tz=P.home[1]+Math.sin(a3)*r3}while(++n<20&&(SOLID.some(function(o){return Math.hypot(P.tx-o[0],P.tz-o[1])<o[2]+.7})||(!P.swim&&landY(P.tx,P.tz)<0)));if(k<.5)P.next="roam";P.mode="walk";return}
 if(k<.18){var a=rnd(0,7);P.tx=sp.position.x+Math.cos(a)*1.1;P.tz=sp.position.z+Math.sin(a)*1.1;P.next="soak"}
 else{var a2=rnd(0,7),r=rnd(2,9);P.tx=Math.cos(a2)*r;P.tz=Math.sin(a2)*r;if(k<.6)P.next="roam"}
 P.mode="walk"}
function arrive(P){var a=rnd(0,7);P.x=Math.cos(a)*14;P.z=Math.sin(a)*14;P.g.visible=true;P.stay=rnd(60,130);spot(P)}
function leave(P){var a=Math.atan2(P.z,P.x);P.tx=Math.cos(a)*15;P.tz=Math.sin(a)*15;P.mode="walk";P.next="away"}
/* first visit: three are already here, two wander in */
pals.forEach(function(P,i){if(i<3){var a=i*2.1+.7;P.x=Math.cos(a)*4.2;P.z=Math.sin(a)*4.2+1;P.h=rnd(0,6);P.g.visible=true;P.mode="chill";P.t=rnd(3,9);P.stay=rnd(70,140)}else P.t=rnd(5,18)});
function walkTo(P,tx,tz,dt,stopAt){var dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);if(d<=(stopAt||.15))return true;var v=Math.min(d,dt*P.speed*1.4);P.x+=dx/d*v;P.z+=dz/d*v;
 SOLID.forEach(function(o){var ex=P.x-o[0],ez=P.z-o[1],e=Math.hypot(ex,ez),m=o[2]+.4;if(e<m&&e>.01){P.x=o[0]+ex/e*m+ez/e*dt;P.z=o[1]+ez/e*m-ex/e*dt}});
 var want=Math.atan2(dx,dz),diff=Math.atan2(Math.sin(want-P.h),Math.cos(want-P.h));P.h+=diff*Math.min(1,dt*7);P.walk+=dt*P.speed*7;return false}
/* two tablets: the one that made the room moves the animals and sends where they are; the other draws them there.
   An animal that a player is playing with (or that follows a player) is moved by that player's tablet. */
var palT=0,PALN=[];
function mine(P){return P===partner||P.mode==="with"||P.mode==="follow"||P.mode==="come"||P.hold>0}
function taken(P){return !!(P.net&&P.net.t>0&&P.net.c)}
function palNet(P,dt){if(P.hold>0)P.hold-=dt;if(mine(P))P.net=null;var n=P.net;if(!n)return null;n.t-=dt;if(n.t<=0||!mate){P.net=null;P.g.visible=!!n.v;P.mode=n.v?"chill":"away";P.next="";P.t=rnd(3,8);P.stay=Math.max(P.stay,40);return null}
 P.mode="chill";P.next="";P.g.visible=!!n.v;var far=Math.hypot(n.x-P.x,n.z-P.z),k=Math.min(1,dt*6);if(far>5){P.x=n.x;P.z=n.z;P.h=n.h}else{P.x+=(n.x-P.x)*k;P.z+=(n.z-P.z)*k;P.h+=Math.atan2(Math.sin(n.h-P.h),Math.cos(n.h-P.h))*k}
 if(n.m)P.walk+=Math.min(.35,dt*P.speed*7*Math.max(1,far));return n}
function palSend(dt){if(!mate||!NET.live)return;palT-=dt;if(palT>0)return;palT=NET.relay?.6:.2;var L=[];
 pals.forEach(function(P,i){if(!P.out||!mine(P)&&(!NET.isHost||P.net))return;var o=P.out,q=function(v){return Math.round(v*100)/100};L.push([i,q(P.x),q(P.z),q(P.h),(P.g.visible?1:0)|(o.m?2:0)|(o.r?4:0)|(o.s?8:0)|(mine(P)?16:0),q(o.y),q(P.head.rotation.x)])});
 if(L.length)NET.send({t:"pals",p:L})}
function palGet(L){if(!Array.isArray(L)||L.length>pals.length)return;L.forEach(function(a){if(!Array.isArray(a)||a.length!==7||!a.every(function(v){return typeof v==="number"&&isFinite(v)&&Math.abs(v)<100}))return;var P=pals[a[0]],f=a[4]|0;if(!P)return;
 if(NET.isHost&&!(f&16))return;P.net={t:NET.relay?2:1,x:a[1],z:a[2],h:a[3],v:f&1,m:f&2,r:f&4,s:f&8,c:f&16,y:a[5],hx:a[6]}})}
function palStep(P,dt,now){var nt=palNet(P,dt);if(nt&&!nt.v)return;
 if(P.mode==="follow"){var ix=line.indexOf(P),ld=ix>0?line[ix-1]:st,d0=Math.hypot(ld.x-P.x,ld.z-P.z);if(d0>16){P.x=ld.x-Math.sin(ld.h)*2;P.z=ld.z-Math.cos(ld.h)*2}var v0=Math.max(2.4,Math.min(9,(d0-1)*2.2));P.fm=d0>(P.fm?1.55:2);if(P.fm){walkTo(P,ld.x,ld.z,dt*v0/(P.speed*1.4),1.5);P.walk-=dt*v0*4}else face(P,st.x,st.z,dt)}
 if(!nt&&P.mode==="away"){P.out={m:0,r:0,s:0,y:0};P.t-=dt;if(P.t<=0)arrive(P);return}
 var moving=nt?!!nt.m:P.mode==="follow"&&P.fm,low=0;
 if(nt){}
 else if(P.mode!=="with"&&P.mode!=="follow"){P.stay-=dt;
  if(P.mode==="walk"){moving=true;if(walkTo(P,P.tx,P.tz,dt)){if(P.next==="away"){P.mode="away";P.g.visible=false;P.t=rnd(12,35);return}if(P.next==="roam")spot(P);else{P.mode=P.next;P.t=rnd(7,16)}}}
  else if(P.mode==="come"){var f=st.h,tx=st.x+Math.cos(f)*1.45,tz=st.z-Math.sin(f)*1.45;moving=!walkTo(P,tx,tz,dt*1.8);if(!moving)face(P,st.x,st.z,dt);P.t-=dt;if(P.t<=0){P.mode="chill";P.t=6}}
  else{P.t-=dt;if(P.t<=0){if(P.stay<=0)leave(P);else spot(P)}}}
 else if(P.walking){moving=true}
 var rest=nt?!!nt.r:P.mode==="chill"||P.mode==="soak"||(P.mode==="with"&&P.low);
 if(nt)low=nt.y;else if(P.mode==="soak"||(P.mode==="with"&&P.low==="soak"))low=-.38+Math.sin(now*2+P.size*9)*.04;else if(rest)low=P.lowY!==undefined?P.lowY:P.type==="duck"?-.16:-.24;
 var sw=moving?Math.sin(P.walk)*.6:0;P.legs.forEach(function(l,i){l.rotation.x=rest&&P.type!=="duck"&&!(P.lowY>-.1)?(i<2?-1.2:1.2):((i===0||i===3)?sw:-sw)});
 P.b.position.y=low+(moving?Math.abs(Math.sin(P.walk))*(P.type==="frog"?.5:.06):0);P.b.rotation.z=moving&&(P.type==="duck"||P.type==="penguin"||P.type==="chick")?Math.sin(P.walk)*.12:0;
 P.head.position.y=P.hy+Math.sin(now*2.3+P.size*7)*.012;if(P.mode!=="with")P.head.rotation.set(0,rest?Math.sin(now*.7+P.size*5)*.35:0,0);if(nt&&nt.c)P.head.rotation.x=nt.hx;
 var shut=nt&&nt.c?!!nt.s:(rest&&P.mode!=="with"&&(now+P.size*11)%9<3)||P.shut||(now+P.size*5)%4<.12;P.eyes.forEach(function(e){e.scale.y=shut?.14:1});
 P.g.position.set(P.x,landY(P.x,P.z)*(landY(P.x,P.z)<0?P.size:1),P.z);P.g.rotation.y=P.h;P.out={m:moving,r:rest,s:!!P.shut,y:low}}
