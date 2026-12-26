var rockT=tex(128,128,function(g,w,h){g.fillStyle="#bdb4c9";g.fillRect(0,0,w,h);speck(g,w,h,["#8f86a0","#e3dcea","#a79cb8","#d8c3d3"],650,1,6)});
var bloomT=tex(128,128,function(g){function flower(x,y,r,c){g.fillStyle=c;for(var k=0;k<5;k++){var a=k*1.2566+x;g.beginPath();g.ellipse(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.55,r*.4,a,0,7);g.fill()}g.fillStyle="#f7c65a";g.beginPath();g.arc(x,y,r*.18,0,7);g.fill();g.fillStyle="#d9568f";g.beginPath();g.arc(x,y,r*.09,0,7);g.fill()}
 var cs=["#ffc4de","#ffe3ef","#ff9fc9","#fff4f9","#f7b2d6"];for(var k=0;k<17;k++){var a=k*2.4,r=Math.sqrt(k/17)*42;flower(64+Math.cos(a)*r,64+Math.sin(a)*r,rnd(15,22),cs[k%5])}});
var ground=new THREE.Mesh(new THREE.CircleGeometry(70,96,0,6.2832),lam({map:grassT}));ground.rotation.x=-1.5708;ground.receiveShadow=true;scene.add(ground);
var i,a,r,dum=new THREE.Object3D(),tint=new THREE.Color();
function scatter(geo,m,n,fn){var f=new THREE.InstancedMesh(geo,m,n);for(var k=0;k<n;k++){dum.position.set(0,0,0);dum.rotation.set(0,0,0);dum.scale.set(1,1,1);var c=fn(dum,k);dum.updateMatrix();f.setMatrixAt(k,dum.matrix);if(c)f.setColorAt(k,tint.set(c))}f.receiveShadow=true;scene.add(f);return f}
/* grass tufts */
var blade=new THREE.ConeGeometry(.022,.3,3);blade.translate(0,.13,0);
scatter(blade,lam({color:"#ffffff"}),4200,function(d,k){if(!(k%6))this.cx=rnd(-15,15),this.cz=rnd(-15,15);d.position.set(this.cx+rnd(-.2,.2),0,this.cz+rnd(-.2,.2));d.rotation.set(rnd(-.45,.45),rnd(0,6),rnd(-.45,.45));var q=rnd(.5,1.15);d.scale.set(q,q,q);return ["#7fc39b","#9bd6ae","#6fb7a0","#bde6c4"][k%4]}.bind({}));
/* fallen petals and tiny flowers */
var petalG=new THREE.CircleGeometry(.1,8);petalG.scale(1,.62,1);
var petalM=lam({color:"#ffffff",side:THREE.DoubleSide});
scatter(petalG,petalM,900,function(d,k){a=rnd(0,7);r=Math.sqrt(Math.random())*13;d.position.set(Math.cos(a)*r,.025+rnd(0,.02),Math.sin(a)*r);d.rotation.set(-1.5708+rnd(-.2,.2),0,rnd(0,7));return ["#ffc2dd","#ffe6f1","#ff9fc8","#c9ddff"][k%4]});
/* cherry trees: trunk, branches, clusters of blossoms */
var bloomM=lam({map:bloomT,alphaTest:.45,side:THREE.DoubleSide,emissive:"#5a2a44"}),barkM=lam({map:barkT}),bloomG=new THREE.PlaneGeometry(1,1),trunkG=new THREE.CylinderGeometry(.55,1,1,9);
var trees=[],seed=7;function sr(a,b){seed=(seed*16807)%2147483647;return a+(b-a)*(seed/2147483647)}
function limb(x,y,z,x2,y2,z2,w){var v=new THREE.Vector3(x2-x,y2-y,z2-z);dum.position.set((x+x2)/2,(y+y2)/2,(z+z2)/2);dum.scale.set(w,v.length(),w);dum.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());dum.updateMatrix();return trunkG.clone().applyMatrix4(dum.matrix)}
/* join shapes that never move into one mesh: far fewer things for the iPad to draw */
function join(list,cols){var P=[],N=[],U=[],C=[],I=[],c=new THREE.Color();list.forEach(function(g,k){var o=P.length/3,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,q;if(cols)c.set(cols[k]);
 for(q=0;q<p.count;q++){P.push(p.getX(q),p.getY(q),p.getZ(q));N.push(n.getX(q),n.getY(q),n.getZ(q));if(!cols)U.push(u.getX(q),u.getY(q));else C.push(c.r,c.g,c.b)}
 if(g.index)for(q=0;q<g.index.count;q++)I.push(o+g.index.getX(q));else for(q=0;q<p.count;q++)I.push(o+q)});
 var r=new THREE.BufferGeometry();r.setAttribute("position",new THREE.Float32BufferAttribute(P,3));r.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));if(cols)r.setAttribute("color",new THREE.Float32BufferAttribute(C,3));else r.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));r.setIndex(I);return r}
var TIPS=[[-1.1,2.7,.2],[1.1,2.6,-.3],[.1,3.4,.1],[.3,2.6,1],[-.3,2.5,-1]],treeG=join([limb(0,0,0,.1,1.7,0,.26)].concat(TIPS.map(function(t){return limb(.1,1.5,0,t[0],t[1],t[2],.1)})));
var BLOOM={pink:["#ffffff","#ffeaf4","#ffd3e8","#e9ecff"],teal:["#d5fff2","#a8ead9","#c9f5b8","#8fd9cf"],snow:["#ffffff","#eaf3ff","#d5e6ff","#f6f9ff"],glow:["#b79cff","#7fd9ff","#ff9df0","#8a7bf0"],gold:["#ffd36b","#ffb347","#fff0a8","#ff9a5a"]},puffT=tex(128,128,function(g){for(var k=0;k<26;k++){var a=k*2.4,r=Math.sqrt(k/26)*44;g.fillStyle=k%3?"#ffffff":"#e4e4ea";g.beginPath();g.ellipse(64+Math.cos(a)*r,64+Math.sin(a)*r,15,8,a,0,7);g.fill()}});
var puffM=lam({map:puffT,alphaTest:.45,side:THREE.DoubleSide,emissive:"#3a3550"}),crowns={};
Object.keys(BLOOM).forEach(function(k){var f=new THREE.InstancedMesh(bloomG,k==="pink"?bloomM:puffM,110);for(var i=0;i<110;i++){var t=TIPS[i%5];dum.position.set(t[0]+sr(-.8,.8),t[1]+sr(-.45,.6),t[2]+sr(-.8,.8));dum.rotation.set(sr(-1,1),sr(0,6.3),sr(-1,1));var q=sr(.55,.95);dum.scale.set(q,q,q);dum.updateMatrix();f.setMatrixAt(i,dum.matrix);f.setColorAt(i,tint.set(BLOOM[k][i%4]))}f.computeBoundingSphere();crowns[k]=f});
function crown(k){var a=crowns[k],f=new THREE.InstancedMesh(a.geometry,a.material,0);f.count=110;f.instanceMatrix=a.instanceMatrix;f.instanceColor=a.instanceColor;f.boundingSphere=a.boundingSphere;return f}
function tree(x,z,s,k,solid){var g=grp(x,0,z);trees.push(g);g.scale.setScalar(s);g.rotation.y=sr(0,6.3);var m=new THREE.Mesh(treeG,barkM);m.castShadow=true;g.add(m,crown(k));if(solid)SOLID.push([x,z,.42*s]);return g}
function where(x,z){if(room&&Math.hypot(x,z)>40)return room;var b=ZONES[0],d=12;for(var i=1;i<5;i++){var q=Math.hypot(x-ZONES[i].x,z-ZONES[i].z);if(q<13&&q-1<d){d=q-1;b=ZONES[i]}}return b}
var KINDS={meadow:"pink",pond:"teal",snow:"snow",grove:"glow",orchard:"gold"};
function onPath(x,z,w){return Math.min(Math.abs(x),Math.abs(z))<w}
for(i=0;i<46;i++){a=i/46*6.283;r=sr(34.5,36.5);var tx=Math.cos(a)*r,tz=Math.sin(a)*r;tree(tx,tz,sr(1,1.6),KINDS[where(tx*.75,tz*.75).id])}
for(i=0;i<20;i++){a=i/20*6.283+.1;r=sr(13.4,14.6);if(i%2||onPath(Math.cos(a)*r,Math.sin(a)*r,3.6))continue;tree(Math.cos(a)*r,Math.sin(a)*r,sr(.8,1.25),"pink",1)}
var woods=[];for(i=0;i<400&&woods.length<26;i++){a=sr(0,6.283);r=sr(16,31);var tx=Math.cos(a)*r,tz=Math.sin(a)*r;if(onPath(tx,tz,3.4)||ZONES.some(function(q){return q.x+q.z&&Math.hypot(tx-q.x,tz-q.z)<10.5})||woods.some(function(q){return Math.hypot(tx-q[0],tz-q[1])<4.4}))continue;woods.push([tx,tz]);tree(tx,tz,sr(.8,1.3),KINDS[where(tx,tz).id],1)}
/* blossom bushes and low hanging blooms, so the pink shows from the play camera */
var bush=new THREE.InstancedMesh(bloomG,bloomM,520),BC=[];for(i=0;i<26;i++){a=i/26*6.283+rnd(-.08,.08);r=rnd(11.6,13);if(onPath(Math.cos(a)*r,Math.sin(a)*r,3)){a=Math.floor(a/1.5708)*1.5708+.7854+rnd(-.22,.22);r=rnd(15.5,18)}BC.push([Math.cos(a)*r,Math.sin(a)*r,rnd(.7,1.15)])}
for(i=0;i<520;i++){var c=BC[i%26];dum.position.set(c[0]+rnd(-.7,.7)*c[2],rnd(.15,1.05)*c[2],c[1]+rnd(-.7,.7)*c[2]);dum.rotation.set(rnd(-1,.3),rnd(0,6.3),rnd(-1,1));var q=rnd(.45,.75)*c[2];dum.scale.set(q,q,q);dum.updateMatrix();bush.setMatrixAt(i,dum.matrix);bush.setColorAt(i,tint.set(["#ffffff","#ffd9ea","#ffc3df","#e6eaff"][(i%26)%4]))}scene.add(bush);
/* soft, out-of-focus forest far away */
var farT=tex(128,128,function(g){for(var k=0;k<34;k++){var x=64+rnd(-34,34),y=52+rnd(-26,26),rr=rnd(14,28),gr=g.createRadialGradient(x,y,0,x,y,rr);var c=["255,183,214","255,214,232","196,203,250","244,166,204"][k%4];gr.addColorStop(0,"rgba("+c+",.9)");gr.addColorStop(1,"rgba("+c+",0)");g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2)}g.fillStyle="rgba(150,108,128,.35)";g.fillRect(60,80,9,48)});
var farG=grp(0,0,0),farM=new THREE.SpriteMaterial({map:farT,transparent:true,depthWrite:false});for(i=0;i<34;i++){a=i/34*6.283+rnd(-.05,.05);r=rnd(27,31);var fs=new THREE.Sprite(farM);var q=rnd(7,11);fs.scale.set(q,q,1);fs.position.set(Math.cos(a)*r,q*.36,Math.sin(a)*r);farG.add(fs)}
/* glowing mushrooms */
for(i=0;i<14;i++){a=rnd(0,7);r=rnd(8.6,10.4);var h=rnd(.2,.5);M("c","#fff6fb",scene,Math.cos(a)*r,h/2,Math.sin(a)*r,.07,h,.07);M("s",i%2?"#8fc3ff":"#ff9fd0",scene,Math.cos(a)*r,h,Math.sin(a)*r,h*.6,h*.35,h*.6)}
/* hot spring */
var sp=grp(SPOT.spring[0],0,SPOT.spring[1]);
var waterT=tex(256,256,function(g,w,h){g.fillStyle="#7ecbe6";g.fillRect(0,0,w,h);for(var k=0;k<90;k++){g.strokeStyle=k%3?"rgba(255,255,255,.45)":"rgba(40,130,180,.35)";g.lineWidth=rnd(1,3);var x=Math.random()*w,y=Math.random()*h;g.beginPath();g.ellipse(x,y,rnd(8,26),rnd(3,9),0,rnd(0,3),rnd(3,6));g.stroke()}},2,2);
var water=new THREE.Mesh(new THREE.CircleGeometry(1.9,48),new THREE.MeshPhongMaterial({map:waterT,transparent:true,opacity:.82,shininess:90,specular:"#ffffff"}));water.rotation.x=-1.5708;water.position.y=.17;water.receiveShadow=true;sp.add(water);
var rings=[0,1,2].map(function(){var m=new THREE.Mesh(new THREE.RingGeometry(.94,1,40),new THREE.MeshBasicMaterial({color:"#ffffff",transparent:true,depthWrite:false}));m.rotation.x=-1.5708;m.position.y=.18;sp.add(m);return m});
var rockM=lam({map:rockT});
function rock(p,x,y,z,sx,sy,sz){var geo=new THREE.IcosahedronGeometry(1,2),v=geo.attributes.position,q=Math.random()*9;for(var k=0;k<v.count;k++){var X=v.getX(k),Y=v.getY(k),Z=v.getZ(k),n=1+.18*Math.sin(X*4+q)*Math.sin(Y*5+q*2)+.12*Math.sin(Z*7+q);v.setXYZ(k,X*n,Y*n,Z*n)}geo.computeVertexNormals();var m=new THREE.Mesh(geo,rockM);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=rnd(0,6);m.castShadow=m.receiveShadow=true;p.add(m);return m}
for(i=0;i<20;i++){a=i/20*6.283;rock(sp,Math.cos(a)*2.05,.14,Math.sin(a)*2.05,rnd(.3,.46),rnd(.22,.4),rnd(.3,.46))}
for(i=0;i<16;i++){a=rnd(0,7);r=rnd(10.5,12.8);if(onPath(Math.cos(a)*r,Math.sin(a)*r,2.4))a+=.45;rock(scene,Math.cos(a)*r,.05,Math.sin(a)*r,rnd(.2,.6),rnd(.15,.4),rnd(.2,.6))}
/* flower shower */
var sh=grp(SPOT.shower[0],0,SPOT.shower[1]);M("c","#a9d2ff",sh,0,.05,0,1.3,.08,1.3);
M("c","#f4a6c8",sh,-1.25,1.3,0,.1,2.6,.1);M("c","#f4a6c8",sh,-.65,2.6,0,.07,1.3,.07).rotation.z=1.5708;
for(i=0;i<6;i++){a=i/6*6.283;M("s","#ffb7d5",sh,Math.cos(a)*.4,2.55,Math.sin(a)*.4,.28,.16,.28)}M("s","#ffe27a",sh,0,2.56,0,.25,.18,.25);
/* picnic */
var fd=grp(SPOT.food[0],0,SPOT.food[1]+1);M("b","#ffc9df",fd,0,.04,0,2,.05,1.4);
M("c","#8fc3ff",fd,0,.2,-.25,.55,.24,.55);
for(i=0;i<3;i++){M("s","#ff6f91",fd,-.25+i*.25,.42,-.25,.17,.2,.17);M("s","#6cc070",fd,-.65+i*.12,.16,.35,.07,.28,.07)}
M("n","#ff9f43",fd,.6,.16,.3,.12,.55,.12).rotation.z=1.4;
/* water bowl */
var dk=grp(SPOT.drink[0]+1,0,SPOT.drink[1]);M("c","#f4a6c8",dk,0,.14,0,.75,.28,.75);M("c","#8fd3f4",dk,0,.29,0,.62,.03,.62);
/* bed */
var bd=grp(SPOT.bed[0],0,SPOT.bed[1]);M("c","#ffb7d5",bd,0,.1,0,1.25,.2,1.25);M("t","#a9d2ff",bd,0,.24,0,1.2,1.2,2.6).rotation.x=1.5708;M("s","#ffffff",bd,-.75,.3,0,.3,.16,.55);
/* potty leaf corner */
var pt=grp(SPOT.potty[0],0,SPOT.potty[1]);M("c","#efdcc0",pt,0,.04,0,1.1,.06,1.1);
for(i=0;i<7;i++){a=3.5+i*.4;M("s",i%2?"#8fd6a8":"#a8e3bc",pt,Math.cos(a)*1.25,.45,Math.sin(a)*1.25,.3,.6,.3)}
/* sand */
var sd=grp(SPOT.sand[0],0,SPOT.sand[1]);M("c","#f6dfae",sd,0,.05,0,1.2,.08,1.2);
/* mushroom hut */
var ht=grp(0,0,-4.4);M("c","#fff3e8",ht,0,.55,0,.85,1.1,.85);M("s","#ff8fc2",ht,0,1.1,0,1.45,.62,1.45);M("s","#8fc3ff",ht,0,.35,.82,.3,.45,.1);
for(i=0;i<6;i++){a=i/6*6.283;M("s","#fff",ht,Math.cos(a)*.95,1.53,Math.sin(a)*.95,.17,.08,.17)}
/* ball */
var ball=grp(SPOT.ball[0]+.9,.35,SPOT.ball[1]);M("s","#8fc3ff",ball,0,0,0,.35);M("t","#ff8fc2",ball,0,0,0,.36);M("t","#ffffff",ball,0,0,0,.36).rotation.y=1.5708;

/* ---------- tunnel, treehouse, slide, stash, gems ---------- */
function curve(pts){return new THREE.CatmullRomCurve3(pts.map(function(p){return new THREE.Vector3(p[0],p[1],p[2])}))}
var T_IN=[[-7.6,0,4.6],[-7,0,5.8],[-5.9,0,6.9]],T_A=[[-5.9,0,6.9],[-4.7,0,8],[-3.4,0,8.9]],T_B=[[-5.9,0,6.9],[-6.6,0,8.3],[-8,0,8.7]];
function tube(pts){var c=curve(pts),m=new THREE.Mesh(new THREE.TubeGeometry(c,24,1.05,18,false),new THREE.MeshLambertMaterial({color:"#8fd8ee",transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}));m.position.y=.72;scene.add(m);
 [0,.5,1].forEach(function(u){var p=c.getPointAt(u),d=c.getTangentAt(u),r=M("thin",u===.5?"#8fc3ff":"#ff8fc2",scene,p.x,.72,p.z,1.07,1.07,1.2);r.rotation.y=Math.atan2(d.x,d.z)})}
tube(T_IN);tube(T_A);tube(T_B);
var BR=[[7.1,0,-2.2],[7.7,1.1,-3.9],[8.2,2.2,-5.6],[8.4,2.2,-6.3]],SL=[[8.4,2.2,-6.3],[7.6,2.1,-7.5],[6.3,1,-8.3],[4.6,0,-8.6]];
var STAIRS=[];
(function(){var b=curve(BR),sl=curve(SL),k,p,d,o,woodM=lam({map:woodT});
 for(k=0;k<13;k++){p=b.getPointAt(k/13);d=b.getTangentAt(k/13);o=M("b","#f2c7a0",scene,p.x,p.y+.02,p.z,1.3,.1,.36);o.material=woodM;o.rotation.y=Math.atan2(d.x,d.z);STAIRS.push(o)}
 for(k=1;k<16;k++){p=sl.getPointAt(k/16);d=sl.getTangentAt(k/16);o=grp(p.x,p.y,p.z);o.rotation.y=Math.atan2(d.x,d.z);M("b","#ff9fd0",o,0,.02,0,1.2,.08,.42);M("b","#8fc3ff",o,-.64,.16,0,.1,.24,.42);M("b","#8fc3ff",o,.64,.16,0,.1,.24,.42)}
 o=M("c","#9a6f6a",scene,8.9,1,-6.8,.4,2,.4);o.material=barkM;STAIRS.push(o);o=M("c","#f2c7a0",scene,8.6,2.08,-6.5,1.35,.18,1.35);o.material=woodM;STAIRS.push(o);
 M("c","#9a6f6a",scene,9.6,2.9,-7.2,.14,1.6,.14).material=barkM;M("n","#ff8fc2",scene,9.6,4,-7.2,1.1,.9,1.1);
})();
