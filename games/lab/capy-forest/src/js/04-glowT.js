function glowT(){if(glowT.t)return glowT.t;return glowT.t=tex(64,64,function(g){var q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"rgba(255,255,255,.85)");q.addColorStop(.35,"rgba(255,255,255,.3)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,64,64)})}
model(gl,vcM,ZG.grove).castShadow=true;model(gg,glowM,ZG.grove);
var SCALE=[523,587,659,698,784,880,988,1047],stones=SCALE.map(function(f,k){var A=-2.5+k*.72,x=-22+Math.cos(A)*2.5,z=4.4+Math.sin(A)*2.5,c=["#ff7a8a","#ffa35a","#ffd84d","#8fe07a","#5fd6d0","#6fa8ff","#a98cff","#ff8fe0"][k];var m=new THREE.Mesh(G.c,new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.12}));m.position.set(x,.05,z);m.scale.set(.52,.12,.52);m.receiveShadow=true;ZG.grove.add(m);return {m:m,x:x,z:z,f:f,hot:0,in:false,hit:false}});
var ghosts=[[-26.4,-5.6],[-28.6,9.2],[-17.4,9.6]].map(function(q){var g=grp(q[0],.8,q[1],ZG.grove);var gm=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.82,emissive:"#6f6a9c"});var L0=[["s","#ffffff",0,.12,0,.42,.46,.38],["c","#ffffff",0,-.18,0,.4,.5,.36]];for(var k=0;k<7;k++){a=k*.9;L0.push(["s","#ffffff",Math.cos(a)*.28,-.44,Math.sin(a)*.25,.14,.16,.14])}L0.push(["s","#3a3358",-.14,.18,.35,.055,.085,.04],["s","#3a3358",.14,.18,.35,.055,.085,.04],["s","#ff9fbc",-.25,.05,.31,.07,.045,.04],["s","#ff9fbc",.25,.05,.31,.07,.045,.04],["s","#7a5a8a",0,.02,.37,.05,.06,.03],["s","#ffffff",.4,-.02,.1,.1,.16,.1,0,0,-.7],["s","#ffffff",-.4,-.02,.1,.1,.16,.1,0,0,.7]);var m=model(L0,gm,g);return {g:g,m:gm,x:q[0],z:q[1],t:0,found:false}});
var eyesD=[[-31.5,-6],[-28.5,-11],[-20,-11.5],[-32,6],[-20.5,12.5],[-27,12]].map(function(q,k){var g=grp(q[0],sr(.7,1.6),q[1],ZG.grove);model([["s","#ffe97a",-.13,0,0,.09,.11,.03],["s","#ffe97a",.13,0,0,.09,.11,.03],["s","#2a1b45",-.13,0,.03,.035,.07,.02],["s","#2a1b45",.13,0,.03,.035,.07,.02]],glowM,g);return g});
/* 4. orange orchard: silly. Jelly, a flying swing and oranges with faces */
var ol=[];function orangeTree(L,x,z,s){L.push(["c","#a87a5a",x,.7*s,z,.17*s,1.4*s,.17*s]);[[0,2.1,0,1],[.6,1.75,.2,.7],[-.6,1.8,-.1,.72],[.1,1.7,-.6,.68],[-.1,1.75,.6,.7]].forEach(function(q,k){L.push(["s",k%2?"#7fbf5a":"#8fcf66",x+q[0]*s,q[1]*s,z+q[2]*s,q[3]*s,q[3]*.85*s,q[3]*s])});for(var k=0;k<13;k++){var A=k*2.4,y=1.35+(k%5)*.3,R0=(y<1.6?1.12:y>2.4?.75:1.08);L.push(["s","#ff9f2e",x+Math.cos(A)*R0*s,y*s,z+Math.sin(A)*R0*s,.15*s])}}
[[-9,18,1.1],[-9.6,25,1.2],[12,17.4,1],[10,25.6,1.1],[-6,28.6,1],[4.4,30,1.1],[-5.4,16.4,.9]].forEach(function(q){var TL=[];orangeTree(TL,0,0,q[2]);aside(TL,q[0],q[1],ZG.orchard);SOLID.push([q[0],q[1],.4])});
ol.push(["c","#ff8fc2",SWING[0]-1.25,1.7,SWING[1]-.5,.08,3.5,.08,.28],["c","#ff8fc2",SWING[0]-1.25,1.7,SWING[1]+.5,.08,3.5,.08,-.28],["c","#8fc3ff",SWING[0]+3.35,1.7,SWING[1]-.5,.08,3.5,.08,.28],["c","#8fc3ff",SWING[0]+3.35,1.7,SWING[1]+.5,.08,3.5,.08,-.28],["c","#ffd34d",SWING[0]+1.05,3.35,SWING[1],.08,4.8,.08,0,0,1.5708]);
/* a scarecrow with an orange for a head */
ol.push(["c","#a87a5a",-2.6,.9,29,.07,1.8,.07],["c","#a87a5a",-2.6,1.3,29,.05,1.7,.05,0,0,1.5708],["n","#6fa8ff",-2.6,1.05,29,.5,1,.4],["s","#ff9f2e",-2.6,1.95,29,.36,.34,.36],["s","#2a1b25",-2.74,2.02,28.68,.05,.08,.03],["s","#2a1b25",-2.44,2,28.68,.07,.05,.03],["s","#7a3f50",-2.6,1.86,28.66,.13,.03,.03,0,0,.3],["n","#7fbf5a",-2.5,2.45,29,.34,.6,.34,0,0,-.3]);SOLID.push([-2.6,29,.3]);
model(ol,vcM,ZG.orchard).castShadow=true;
var shk=grp(OTREE[0],0,OTREE[1],ZG.orchard);(function(){var L0=[];orangeTree(L0,0,0,1.15);model(L0,vcM,shk).castShadow=true})();SOLID.push([OTREE[0],OTREE[1],.4]);
function seat1(x){var g=grp(x,3.3,SWING[1],ZG.orchard);model([["c","#c98f63",-.62,-1.25,0,.025,2.5,.025],["c","#c98f63",.62,-1.25,0,.025,2.5,.025],["b","#c98f63",0,-2.5,0,1.4,.08,.7]],vcM,g).castShadow=true;return g}
var swg=seat1(SWING[0]),sw2g=seat1(SWING[0]+2.1);
var jel=grp(JELLY[0],0,JELLY[1],ZG.orchard);[["#ff7ab8",1.75,.6,.3],["#ffb0d8",1.5,.25,.7]].forEach(function(q){var m=M("c",q[0],jel,0,q[3],0,q[1],q[2],q[1],.8);m.castShadow=true});model([["s","#4a2440",-.32,.42,-1.72,.09,.13,.05],["s","#4a2440",.32,.42,-1.72,.09,.13,.05],["s","#ff5a8a",0,.27,-1.74,.16,.05,.04]],vcM,jel);SOLID.push([JELLY[0],JELLY[1],1.6]);
var silly=[0,1,2,3,4,5,6].map(function(k){var A=k*.9,g=grp(Math.cos(A)*3.4-1,.3,23+Math.sin(A)*2.6,ZG.orchard);model([["s","#ff9f2e",0,0,0,.3,.28,.3],["s","#6cc070",.06,.3,0,.14,.03,.08],["c","#7a5a3a",0,.31,0,.025,.1,.025],["s","#ffffff",-.1,.07,.25,.08],["s","#ffffff",.1,.07,.25,.08],["s","#2a1b25",-.08+(k%3)*.01,.06,.315,.035],["s","#2a1b25",.08,.09-(k%2)*.04,.315,.035],["s","#b8405a",0,-.09,.27,.09,.05+(k%3)*.02,.04]],vcM,g).castShadow=true;return {g:g,x:g.position.x,z:g.position.z,t:rnd(0,3),h:0,vx:0,vz:0,air:0,vy:0}});
var kite=grp(0,3,20,ZG.orchard);model([["n","#ff7ab8",0,.35,0,.55,.7,.04],["n","#8fc3ff",0,-.45,0,.55,.9,.04,0,0,3.1416],["s","#ffd34d",-.13,.1,.05,.06],["s","#ffd34d",.13,.1,.05,.06]].concat([0,1,2,3].map(function(k){return ["s",k%2?"#ffd34d":"#ff8fc2",Math.sin(k)*.12,-1.1-k*.28,0,.12,.07,.03]})),vcM,kite);kite.visible=false;
var string=new THREE.Line(new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute([0,0,0,0,0,0],3)),new THREE.LineBasicMaterial({color:"#ffffff"}));string.frustumCulled=false;string.visible=false;scene.add(string);
/* treasures: a new hiding place every day */
var TREAS={shell:[["n","#ffc9a8",0,0,0,.26,.4,.12],["s","#fff0e0",0,-.12,.02,.27,.12,.12]],feather:[["s","#8fd0ff",0,.05,0,.11,.34,.03],["c","#ffffff",0,-.15,.02,.015,.6,.015]],clover:[["s","#5fc06a",.12,.12,0,.13,.13,.04],["s","#5fc06a",-.12,.12,0,.13,.13,.04],["s","#6fd07a",.12,-.1,0,.13,.13,.04],["s","#6fd07a",-.12,-.1,0,.13,.13,.04],["c","#4aa055",0,-.28,0,.02,.3,.02]],star:[0,1,2,3,4].map(function(k){var A=k*1.2566;return ["n","#ffd34d",Math.sin(A)*.16,Math.cos(A)*.16,0,.12,.28,.06,0,0,-A]}).concat([["s","#ffe48a",0,0,0,.15,.15,.08]]),acorn:[["s","#c98a4a",0,-.05,0,.17,.24,.17],["s","#8a5a34",0,.12,0,.2,.11,.2],["c","#8a5a34",0,.25,0,.025,.12,.025]],key:[["t","#ffc93d",0,.18,0,.13,.13,1.6],["c","#ffc93d",0,-.1,0,.035,.36,.035],["b","#ffc93d",.08,-.24,0,.13,.05,.05],["b","#ffc93d",.07,-.14,0,.1,.05,.05]],bell:[["s","#ffd34d",0,.08,0,.18,.2,.18],["n","#ffc93d",0,-.06,0,.25,.24,.25],["s","#c98a2e",0,-.2,0,.07]],flake:[0,1,2].map(function(k){return ["b","#8fd0ff",0,0,0,.6,.06,.05,0,0,k*1.047]}).concat([["s","#ffffff",0,0,0,.1,.1,.06]]),leaf:[-1.1,-.5,0,.5,1.1].map(function(q){return ["n","#f0653a",Math.sin(q)*.14,Math.cos(q)*.14,0,.12,.32,.03,0,0,-q]}).concat([["c","#a84a2a",0,-.18,0,.02,.26,.02]]),pearl:[["s","#fff4fb",0,0,0,.2],["s","#ffffff",-.07,.08,.14,.05]],cone:[0,1,2,3,4].map(function(k){return ["n",k%2?"#a8744a":"#8f5f3a",0,-.16+k*.09,0,.2-k*.03,.16,.2-k*.03]}),heart:[["s","#ff5f8f",-.1,.08,0,.14,.14,.09],["s","#ff5f8f",.1,.08,0,.14,.14,.09],["n","#ff5f8f",0,-.12,0,.2,.32,.09,3.1416]]};
seed=0;TODAY.split("").forEach(function(c){seed=(seed*31+c.charCodeAt(0))%2147483646});seed+=1;for(i=0;i<5;i++)sr(0,1);
var finds0=[],finds=FINDS.map(function(f,k){var x,z,n=0,ok;do{if(k%2){var q=woods[Math.floor(sr(0,woods.length))];a=sr(0,6.283);x=q[0]+Math.cos(a)*1.5;z=q[1]+Math.sin(a)*1.5}else{var y=ZONES[1+(k/2+Math.floor(k/8))%4];a=sr(0,6.283);r=sr(7,10.5);x=y.x+Math.cos(a)*r;z=y.z+Math.sin(a)*r}
 ok=Math.hypot(x,z)<30.5&&!SITES.some(function(o){return Math.hypot(x-o[0],z-o[1])<5})&&Math.hypot(x-22,z-2)>6.3&&Math.hypot(x+5.2,z+3.2)>3&&!SOLID.some(function(o){return Math.hypot(x-o[0],z-o[1])<o[2]+.8})&&!finds0.some(function(o){return Math.hypot(x-o[0],z-o[1])<4})&&!FUN.some(function(o){return Math.hypot(x-o[8],z-o[9])<1.6})}while(!ok&&++n<300);finds0.push([x,z]);var g=grp(x,landY(x,z)+.5,z);model(TREAS[f[0]],vcM,g);g.visible=!mem.fd[f[0]];return {id:f[0],g:g,x:x,z:z}});

/* ---------- capybara ---------- */
var COATS=[["#c99470","#e6c3a2"],["#f2b8d0","#ffe0ec"],["#a9c8f0","#dcebff"],["#ecd4ac","#fff0d6"]];
var coat=new THREE.MeshLambertMaterial(),muz=new THREE.MeshLambertMaterial();
var SK=null;function paint(){coat.color.set(COATS[mem.color][0]);muz.color.set(COATS[mem.color][1]);if(SK)SK.forEach(function(g){tintGeo(g[0],COATS[mem.color][0],g[1]||COATS[mem.color][1])})}paint();
/* capybara body shapes, sculpted in Blender (capy-model.js) */
function capyGeo(n){var d=window.CAPY_MODEL[n],g=new THREE.BufferGeometry(),p=new Float32Array(d.p.length),i;for(i=0;i<p.length;i++)p[i]=d.p[i]/1000;g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setIndex(d.i);g.computeVertexNormals();g.setAttribute("color",new THREE.BufferAttribute(new Float32Array(p.length),3));g.userData.m=d.m;return g}
function tintGeo(g,a,b){var A=new THREE.Color(a),B=new THREE.Color(b),C=new THREE.Color(),c=g.attributes.color,m=g.userData.m,i;for(i=0;i<c.count;i++){C.copy(A).lerp(B,(+m[i])/9);c.setXYZ(i,C.r,C.g,C.b)}c.needsUpdate=true}
var skinM=new THREE.MeshLambertMaterial({vertexColors:true});
function part(g,p){var o=new THREE.Mesh(g,skinM);p.add(o);return o}
/* fur grows from the sculpted surface and lies along the body, head to tail */
function meshFur(parent,g,n,geo,fm,skip){var P=g.attributes.position,N=g.attributes.normal,CO=g.attributes.color,I=g.index.array,m=g.userData.m,A=[],sum=0,t,k=0,i;
 var a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3();
 for(t=0;t<I.length;t+=3){a.fromBufferAttribute(P,I[t]);b.fromBufferAttribute(P,I[t+1]);c.fromBufferAttribute(P,I[t+2]);sum+=e1.subVectors(b,a).cross(e2.subVectors(c,a)).length();A.push(sum)}
 var f=new THREE.InstancedMesh(geo,fm,n),d=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),nv=new THREE.Vector3(),v=new THREE.Vector3(),q=new THREE.Vector3();
 for(i=0;i<n;i++){var r=(i+Math.random())/n*sum,lo=0,hi=A.length-1;while(lo<hi){var md=(lo+hi)>>1;if(A[md]<r)lo=md+1;else hi=md}
  var u=Math.random(),w=Math.random();if(u+w>1){u=1-u;w=1-w}var x=1-u-w,i0=I[lo*3],i1=I[lo*3+1],i2=I[lo*3+2];
  if(m&&(+m[i0]*x+ +m[i1]*u+ +m[i2]*w)>3.5)continue;
  d.position.set(0,0,0).addScaledVector(a.fromBufferAttribute(P,i0),x).addScaledVector(a.fromBufferAttribute(P,i1),u).addScaledVector(a.fromBufferAttribute(P,i2),w);
  if(skip&&skip(d.position))continue;
  nv.set(0,0,0).addScaledVector(q.fromBufferAttribute(N,i0),x).addScaledVector(q.fromBufferAttribute(N,i1),u).addScaledVector(q.fromBufferAttribute(N,i2),w).normalize();
  v.set(0,-.45,-1);v.addScaledVector(nv,-v.dot(nv)).normalize().addScaledVector(nv,.45).normalize();
  d.quaternion.setFromUnitVectors(up,v);var s=.7+Math.random()*.6;d.scale.set(s,s,s);d.updateMatrix();f.setMatrixAt(k,d.matrix);var tt=.86+Math.random()*.3;f.setColorAt(k,m?tint.setRGB(tt,tt*.98,tt*.95):tint.setRGB(CO.getX(i0)*tt,CO.getY(i0)*tt,CO.getZ(i0)*tt));k++}
 f.count=k;f.receiveShadow=true;f.frustumCulled=false;parent.add(f)}
function noFace(p){var x=Math.abs(p.x)-.29,y=p.y-.1,z=p.z-.31;return x*x+y*y+z*z<.022||(p.z>.34&&p.y<.08)}
function CM(m,p,x,y,z,sx,sy,sz){var o=new THREE.Mesh(G.s,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
/* faces +z */
var capy=grp(0,0,1),body=grp(0,0,0,capy);
var G0={t:capyGeo("torso"),h:capyGeo("head"),l:capyGeo("leg"),e:capyGeo("ear")};SK=[[G0.t],[G0.h],[G0.l],[G0.e,"#f7a8c4"]];paint();
var torso=part(G0.t,body);
var head=grp(0,1.12,.62,body);
part(G0.h,head);
var eyes=[],ears=[];
[-1,1].forEach(function(s){
 var e=grp(s*.3,.34,-.08,head);part(G0.e,e);ears.push(e);
 var ey=grp(s*.29,.1,.31,head);M("s","#2a1b25",ey,0,0,0,.085,.1,.07);M("s","#ffffff",ey,s*.025,.035,.055,.028);eyes.push(ey);
 M("s","#ff9fbc",head,s*.37,-.08,.27,.07,.05,.06);
 M("s","#6b4650",head,s*.1,-.02,.67,.035,.03,.025);
});
var mouth=M("s","#7a3f50",head,0,-.19,.665,.07,.018,.02);
var bow=grp(.27,.4,.1,head);M("s","#6fb0ff",bow,-.09,0,0,.11,.08,.06);M("s","#6fb0ff",bow,.09,0,0,.11,.08,.06);M("s","#ff8fc2",bow,0,0,.02,.055);
var legs=[];
[[-.34,.38],[.34,.38],[-.36,-.55],[.36,-.55]].forEach(function(p){var l=grp(p[0],.45,p[1],body);part(G0.l,l);legs.push(l)});
/* layered fur: dense short undercoat plus longer pale guard hairs */
function hair(len,wid){var g=new THREE.ConeGeometry(wid,len,3);g.translate(0,len*.3,0);return g}
