/* ---------- the mood of each place, and small surprises ---------- */
var mood={z:ZONES[0],fv:1},C1=new THREE.Color(),prints=[],pn=0,lastP=[0,0],owl=6;
for(i=0;i<26;i++){var pr=new THREE.Mesh(new THREE.CircleGeometry(.13,12),new THREE.MeshBasicMaterial({color:"#a9c2ee",transparent:true,opacity:0,depthWrite:false}));pr.rotation.x=-1.5708;scene.add(pr);prints.push(pr)}
function print1(){var s=mood.z.id,p;if(s!=="snow"&&s!=="grove"||landY(st.x,st.z)<0)return;[-.3,.3].forEach(function(d){p=prints[pn++%26];p.position.set(st.x+Math.cos(st.h)*d,landY(st.x,st.z)+.045,st.z-Math.sin(st.h)*d);p.material.color.set(s==="snow"?"#a9c2ee":["#7ff0e0","#ff9df0","#b79cff"][pn%3]);p.material.opacity=s==="snow"?.7:.95})}
function enter(z){mood.z=z;if(st.started&&!st.ride&&!st.act&&!hs)say(z.zh,z.en);if((z.x||z.z)&&z!==room){mem.vis[z.id]=1;save();if(Object.keys(mem.vis).length>=4)mark("places")}}
function giggle(){[0,.09,.18,.27].forEach(function(q,k){setTimeout(function(){note(900+(k%2)*220,.1,.04)},q*1000)})}
function worldStep(dt,now){var z=where(st.x,st.z),k=Math.min(1,dt*1.6),q,d;if(z!==mood.z)enter(z);z=mood.z;
 scene.background.lerp(C1.set(z.sky),k);scene.fog.color.lerp(C1.set(z.fog),k);sun.color.lerp(C1.set(z.sun),k);hemi.color.lerp(C1.set(z.hemi),k);hemi.groundColor.lerp(C1.set(z.low),k);sun.intensity+=((z.id==="grove"?1.1:1.9)*realSun[0]-sun.intensity)*k;hemi.intensity+=((z.id==="snow"?1.45:1.75)*realSun[1]-hemi.intensity)*k;mood.fv+=(z.fv-mood.fv)*k;fallM[0].color.lerp(C1.set(z.fall[0]),k);fallM[1].color.lerp(C1.set(z.fall[1]),k);
 fallM.forEach(function(m){m.emissive.lerp(C1.set(z.id==="grove"?"#6fd8c8":"#000000"),k)});
 farG.position.set(st.x,0,st.z);farM.color.lerp(C1.set({meadow:"#ffffff",pond:"#a8ffe8",snow:"#dbe8ff",grove:"#7a6bd0",orchard:"#ffd08a"}[z.id]||z.fog),k);farG.visible=z!==room;
 ZONES.forEach(function(q){ZG[q.id].visible=z!==room&&q.id==="meadow"||Math.hypot(q.x-cam.position.x,q.z-cam.position.z)<48});
 pals.forEach(function(P){d=Math.hypot(P.x-cam.position.x,P.z-cam.position.z);P.b.visible=d<36;if(P.fur)P.fur.forEach(function(f){f.visible=d<15})});
 prints.forEach(function(p){p.material.opacity=Math.max(0,p.material.opacity-dt*.13)});if(st.started&&!st.ride&&!st.act&&Math.hypot(st.x-lastP[0],st.z-lastP[1])>.55){lastP=[st.x,st.z];print1()}
 if(ZG.pond.visible)flies.forEach(function(g,i){var a=now*(.35+i*.06)+i*1.7;g.position.set(22+Math.cos(a)*(3+i*.7),1.1+Math.sin(now*1.3+i)*.35,2+Math.sin(a*1.3)*(3+i*.5));g.rotation.y=-a+(i%2);g.w.forEach(function(w,n){w.rotation.z=Math.sin(now*40+n)*.5})});
 if(ZG.snow.visible){flame.children[0].scale.set(1+Math.sin(now*11)*.08,1+Math.sin(now*17)*.14,1);if(Math.random()<dt*4&&z.id==="snow")puff(Math.random()<.5?"#ffb86a":"#d9d5e6",FIRE[0]+rnd(-.2,.2),.7,FIRE[1],rnd(-.1,.1),rnd(.6,1.1),0,.05,1.3,0)}
 if(!st.started)return;
 var free1=!st.act&&!st.ride&&!st.fork&&!st.top;
 finds.forEach(function(f,i){if(!f.g.visible)return;f.g.rotation.y+=dt*1.8;f.g.position.y=landY(f.x,f.z)+.5+Math.sin(now*2+i)*.07;d=Math.hypot(st.x-f.x,st.z-f.z);if(d<9&&Math.random()<dt*5)puff("#fff3a8",f.x+rnd(-.4,.4),f.g.position.y+rnd(-.2,.4),f.z+rnd(-.4,.4),0,.5,0,.045,.9,0);
  if(d<1.05&&free1){take(i);tell("find",i)}});
 if(z.id==="grove"||ZG.grove.visible){
  stones.forEach(function(s,i){d=Math.hypot(st.x-s.x,st.z-s.z)<.62&&free1;if(d&&!s.in){ring(i);tell("tone",i)}s.in=d;s.hot=Math.max(0,s.hot-dt*1.2);s.m.material.emissiveIntensity=.12+s.hot*.9;s.m.position.y=.05-(s.in?.03:0)});
  LAMPS.forEach(function(q,i){var L=lampM[i];if(!L.on&&Math.hypot(st.x-q[0],st.z-q[1])<1.7){lampOn(i);tell("lamp",i)}L.h.material.opacity+=((L.on?.9+Math.sin(now*3+i)*.1:0)-L.h.material.opacity)*Math.min(1,dt*4)});
  ghosts.forEach(function(g,i){d=Math.hypot(st.x-g.g.position.x,st.z-g.g.position.z);if(!g.found){g.g.position.y=.85+Math.sin(now*1.6+i*2)*.12;g.g.rotation.y=Math.atan2(st.x-g.x,st.z-g.z);if(d<2.4&&free1){boo(i);tell("boo",i)}}
   else{g.t+=dt;g.g.position.y=.85+Math.min(3,g.t*.8)+Math.sin(g.t*8)*.15;g.g.rotation.y+=dt*7;g.g.scale.setScalar(1+Math.sin(Math.min(1,g.t*3)*3.14)*.4);g.m.opacity=Math.max(0,.82-Math.max(0,g.t-1.8)*.6);g.g.visible=g.t<4;if(g.t>40&&d>8&&ghosts.every(function(x){return x.found&&x.t>40})){ghosts.forEach(function(x){x.found=false;x.g.visible=true;x.m.opacity=.82;x.g.position.set(x.x,.85,x.z)})}}});
  eyesD.forEach(function(g,i){d=Math.hypot(st.x-g.position.x,st.z-g.position.z);g.rotation.y=Math.atan2(st.x-g.position.x,st.z-g.position.z);g.scale.y=d<4?Math.max(.01,g.scale.y-dt*6):((now*.5+i*.37)%2<.06?.1:1)})}
 if(z.id==="grove"){owl-=dt;if(owl<0){owl=rnd(9,17);if(!st.act){slide(370,330,.35,.03);setTimeout(function(){slide(370,300,.6,.03)},450)}}}
 if(ZG.orchard.visible)silly.forEach(function(s,i){d=Math.hypot(st.x-s.x,st.z-s.z);s.t-=dt;if(d<.95&&s.air<=0&&free1){s.vy=5.4;s.air=.01;var a=Math.atan2(s.x-st.x,s.z-st.z);s.vx=Math.sin(a)*2.4;s.vz=Math.cos(a)*2.4;boing(1.2+i*.12)}
  else if(s.t<0&&s.air<=0){s.t=rnd(.7,2.4);if(d<7||Math.random()<.4){s.vy=2.6;s.air=.01;var b=Math.hypot(s.x+1,s.z-23)>5?Math.atan2(-1-s.x,23-s.z):rnd(0,6.28);s.vx=Math.sin(b)*.9;s.vz=Math.cos(b)*.9}}
  if(s.air>0){s.air+=s.vy*dt;s.vy-=11*dt;s.x+=s.vx*dt;s.z+=s.vz*dt;SOLID.forEach(function(o){var X=s.x-o[0],Z=s.z-o[1],e=Math.hypot(X,Z)||1;if(e<o[2]+.3){s.x=o[0]+X/e*(o[2]+.3);s.z=o[1]+Z/e*(o[2]+.3)}});s.g.rotation.x+=dt*s.vy*1.4;if(s.air<=0){s.air=0;s.g.rotation.x=0}}
  s.g.position.set(s.x,.28+Math.max(0,s.air),s.z);s.g.scale.y=s.air>0?1.08:1+Math.sin(now*5+i)*.05;s.g.rotation.y=Math.atan2(st.x-s.x,st.z-s.z)})}
function ring(i){var s=stones[i];note(s.f,.9,.09);s.hot=1;s.hit=true;for(var n=0;n<5;n++)puff("#ffffff",s.x,.3,s.z,rnd(-.4,.4),rnd(.6,1.2),rnd(-.4,.4),.05,.8,0);if(stones.every(function(x){return x.hit})){mark("z_song");stones.forEach(function(x,j){x.hit=false;setTimeout(function(){note(x.f,.5,.05);x.hot=1},300+j*110)})}}
function lampOn(i){var L=lampM[i];if(L.on)return;L.on=true;L.m.material.color.set("#ffd98a");note(SCALE[i],.7,.06);if(lampM.every(function(x){return x.on})){mark("z_lamp");say("好亮喔","So bright!");KAKit.sfx("win")}}
function boo(i){var g=ghosts[i];g.found=true;g.t=0;slide(300,900,.35,.06,"triangle");setTimeout(giggle,350);say("嚇","Boo! You found me!");if(ghosts.every(function(x){return x.found}))mark("z_boo")}
function take(i,his){var f=finds[i],nm=FINDS[i];f.g.visible=false;mem.fd[f.id]=1;mem.finds[f.id]=(mem.finds[f.id]||0)+1;save();KAKit.sfx("win");for(var n=0;n<16;n++)puff(n%2?"#ffd34d":"#ff8fc2",f.x,1,f.z,rnd(-1.4,1.4),rnd(1,2.6),rnd(-1.4,1.4),.09,1.1,4);say((his?"朋友找到":"找到")+nm[1],(his?"Your friend found it for you both: ":"You found it: ")+nm[2]+"!");mark("find")}
/* the tune changes with the place */
var tuneN=0;function band(){var z=mood.z;if(st.started&&!document.hidden&&!playing()&&(!st.act||st.act.id!=="sleep")){note(z.tune[tuneN%8]*(tuneN%16<8?1:.8909),z.id==="grove"?1.7:1.1,z.wave==="sine"?.018:.013,z.wave);if(z.id==="orchard"&&tuneN%2===0)note(z.tune[tuneN%8]/4,.18,.035,"triangle");if(z.id==="snow"&&tuneN%4===0)note(z.tune[0]/2,1.6,.012)}tuneN++;setTimeout(band,z.beat)}

/* ---------- map ---------- */
var MAPTO={meadow:[0,1.5],pond:[16,4],snow:[0,-17],grove:[-16.6,0],orchard:[0,17.4]};
function mapOpen(){var b=$("mapbox"),h="";ZONES.forEach(function(z){h+="<button data-z='"+z.id+"' class='mz"+(mood.z===z?" here":"")+"' style='left:"+(50+z.x*1.5)+"%;top:"+(50+z.z*1.5)+"%'>"+pic(z.id)+zy(z.zh)+"<small>"+z.en+"</small></button>"});
 PLACES.forEach(function(P,i){h+="<button data-p='"+i+"' class='mz mp"+(P.row?" mrow":"")+"' style='left:"+(P.mx||50+P.x*1.5)+"%;top:"+(P.my||50+P.z*1.5)+"%'><i class='em'>"+P.emoji+"</i>"+zy(P.zh)+"<small>"+P.en+"</small></button>"});
 function dot(x,z,c,s,t){x=Math.max(-33,Math.min(33,x));z=Math.max(-33,Math.min(33,z));h+="<i class='dot' style='left:"+(50+x*1.45)+"%;top:"+(50+z*1.45)+"%;background:"+c+";width:"+s+"px;height:"+s+"px"+(s===18?";z-index:2":"")+"'>"+(t||"")+"</i>"}
 gAll().forEach(function(g){if(!g.o&&!g.mine)dot(Math.round(g.x/4)*4,Math.round(g.z/4)*4,"#ff6f91",24,"🎁")});finds.forEach(function(f){if(f.g.visible)dot(Math.round(f.x/3)*3,Math.round(f.z/3)*3,"#ffd34d",17,"?")});pals.forEach(function(P){if(P.g.visible)dot(P.x,P.z,"#ff8fc2",9)});dot(st.x,st.z,"#8a5a3a",18);if(!hs)mates.forEach(function(m){var i=mateIn(m)&&!room,n=mateName(m);dot(i?-14:m.x,i?-14:m.z,n[1],18,n[0][0])});$("mfind").classList.toggle("hide",!mate);$("mfind").querySelector("small").textContent="Together"+(NET.live?" · "+NET.code:"");
 b.innerHTML=h;[].forEach.call(b.querySelectorAll("button"),function(q){q.onclick=function(){$("map").classList.add("hide");var P=PLACES[q.dataset.p];if(P)hopTo(P.hop[0],P.hop[1],[P.x,P.z],P.then);else goPlace(q.dataset.z)}});$("map").classList.remove("hide")}
/* a tap on the map takes you straight there behind a quick curtain; friends who follow come too */
var hopping=false;
function hopTo(x,z,look,then){if(hopping||hs)return;hopping=true;$("fade").classList.add("on");KAKit.sfx("pop");slide(300,900,.4,.04);setTimeout(function(){clearTimeout(forkT);st.fork=false;st.ride=null;stop();st.top=false;st.lock=true;jy=jv=jn=0;st.x=x;st.z=z;st.y=landY(x,z);st.h=Math.atan2(look[0]-x,look[1]-z);st.yaw=st.h+Math.PI;mark2.visible=false;reset();camT.set(x,st.y+.8,z);
  line.forEach(function(P,i){P.x=x-Math.sin(st.h)*1.8*(i+1);P.z=z-Math.cos(st.h)*1.8*(i+1)});hopping=false;hintKey=null;$("fade").classList.remove("on");for(var i=0;i<14;i++)puff(i%2?"#ffd34d":"#ff8fc2",x,.8+st.y,z,rnd(-1.6,1.6),rnd(1,2.6),rnd(-1.6,1.6),.1,1,4);if(then)then()},280)}
function goPlace(id){var m=MAPTO[id],z=ZONES.filter(function(q){return q.id===id})[0];if(m&&z)hopTo(m[0],m[1],id==="meadow"?[0,-4]:[z.x,z.z],function(){if(mood.z===z)say(z.zh,z.en)})}

function goMate(m){m=m||mate;if(!m)return;$("map").classList.add("hide");if(!room&&mateIn(m)){hopTo(-11,-11,[-14,-14]);return}var d=gap(m)||1;hopTo(m.x+(st.x-m.x)/d*2.4,m.z+(st.z-m.z)/d*2.4,[m.x,m.z])}

/* ---------- books: friends met, treasures found ---------- */
var shots={},stage=null;
function portrait(key,obj,y,dist,dark){key+=dark?"?":"";if(shots[key])return shots[key];if(!stage){stage=new THREE.Scene();stage.add(new THREE.HemisphereLight("#ffffff","#e6cfe0",2.4));var L=new THREE.DirectionalLight("#fff2df",1.8);L.position.set(2,3,4);stage.add(L);stage.background=new THREE.Color("#fff1f7")}
 var c2=new THREE.PerspectiveCamera(30,1,.1,30),par=obj.parent,p=obj.position.clone(),r=obj.rotation.clone(),v=obj.visible,s=obj.scale.clone();stage.add(obj);obj.position.set(0,0,0);obj.rotation.set(0,.35,0);obj.scale.setScalar(1);obj.visible=true;obj.traverse(function(o){if(o.isInstancedMesh)o.visible=!dark});if(obj.children[0]&&obj.children[0].isGroup)obj.children[0].visible=true;
 c2.position.set(0,y+.15,dist);c2.lookAt(0,y,0);var pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(112,112,false);stage.overrideMaterial=dark?new THREE.MeshBasicMaterial({color:"#cdb9d0"}):null;R.render(stage,c2);var u=$("c").toDataURL("image/png");R.setPixelRatio(pr);
 par.add(obj);obj.traverse(function(o){if(o.isInstancedMesh)o.visible=true});obj.position.copy(p);obj.rotation.copy(r);obj.scale.copy(s);obj.visible=v;size();R.render(scene,cam);return shots[key]=u}
var page=0;
function book(){var I=$("items"),h="";I.className="p"+page;
 if(page<2)h=TASKS.slice(page?NEWTASK:0,page?TASKS.length:NEWTASK).map(function(t){return "<div class='"+(mem.done[t[0]]?"ok":"")+"'>"+(mem.done[t[0]]?"✓ ":"○ ")+t[1]+(page?"<small>"+t[2]+"</small>":" "+t[2])+"</div>"}).join("");
 else if(page===2)h=pals.map(function(P){var n=PALS[P.key],m=mem.met[P.key];return "<div class='pic"+(m?"":" no")+"'><img alt='' src='"+portrait("p"+P.key,P.g,P.hy*.72,P.hy*2.2+1.7,!m)+"'>"+(m?zy(n[0])+"<small>"+n[1]+"</small>":"<b>?</b><small>Say hi</small>")+"</div>"}).join("");
 else h=finds.map(function(f,k){var n=FINDS[k],m=mem.finds[f.id];return "<div class='pic"+(m?"":" no")+"'><img alt='' src='"+portrait("t"+f.id,f.g,0,1.7,!m)+"'>"+(m?zy(n[1])+"<small>"+n[2]+(m>1?" ×"+m:"")+"</small>":"<b>?</b><small>Not found yet</small>")+"</div>"}).join("");
 I.innerHTML=h;$("ltitle").innerHTML=[zy("今天")+" Today",zy("新地方")+" New places",zy("朋友")+" Friends "+Object.keys(mem.met).length+"/"+pals.length,zy("寶物")+" Treasures "+Object.keys(mem.finds).length+"/"+FINDS.length][page]+" · "+(page+1)+"/4"}

/* ---------- input ---------- */
var keys={},joy={x:0,y:0},ptr={},pinch=0,down=null,ray=new THREE.Raycaster(),mark2=M("t","#ff8fc2",scene,0,.08,0,.35);mark2.rotation.x=1.5708;mark2.visible=false;
var cv=$("c"),NEAR=4.2,FAR0=5.6,pinOn=false;
/* e.isPrimary = no other finger is down, so anything still listed is a touch whose end never reached us.
   Left there, it turned every one-finger drag into a pinch: zoomed in and stuck. */
cv.addEventListener("pointerdown",function(e){if(e.isPrimary){ptr={};pinch=0}try{cv.setPointerCapture(e.pointerId)}catch(x){}ptr[e.pointerId]={x:e.clientX,y:e.clientY};down=Object.keys(ptr).length===1?{x:e.clientX,y:e.clientY,t:Date.now(),moved:false}:null});
cv.addEventListener("pointermove",function(e){var p=ptr[e.pointerId];if(!p)return;var dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;var ids=Object.keys(ptr);
 if(ids.length>1){var A=ptr[ids[0]],B=ptr[ids[1]],d=Math.max(20,Math.hypot(A.x-B.x,A.y-B.y));if(!pinch){pinch=d;pinOn=false}if(!pinOn&&Math.abs(d/pinch-1)<.2)return; /* a resting palm is not a pinch */
  if(pinOn)st.dist=Math.max(NEAR,Math.min(14,st.dist*pinch/d));pinOn=true;pinch=d;return}
 if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)down.moved=true;
 if(down&&down.moved){st.yaw-=dx*.007;st.pitch=Math.max(.2,Math.min(1.15,st.pitch+dy*.004))}});
function up(e){delete ptr[e.pointerId];pinch=0;
 if(e.type==="pointerup"&&down&&!down.moved&&Date.now()-down.t<500&&st.started){
  ray.setFromCamera({x:(e.clientX-(fit?vv.offsetLeft:0))*(fit?vv.scale:1)/innerWidth*2-1,y:-(e.clientY-(fit?vv.offsetTop:0))*(fit?vv.scale:1)/innerHeight*2+1},cam);
  if(ray.intersectObject(capy,true).length){say("嘿嘿，好癢！","Hee hee, that tickles!");body.scale.y=.8;setTimeout(function(){if(!st.act)body.scale.y=1},200)}
  else if(st.top)doHint("down");
  else if(!st.ride&&!st.fork&&pals.some(function(P){return P.g.visible&&ray.intersectObject(P.g,true).length&&(stop(),P.mode="chill",P.t=12,P.hold=6,st.go={x:P.x-Math.sin(Math.atan2(P.x-st.x,P.z-st.z))*1.7,z:P.z-Math.cos(Math.atan2(P.x-st.x,P.z-st.z))*1.7},true)})){}
  else if(!st.ride&&!st.fork&&STAIRS.some(function(o){return ray.intersectObject(o).length})){stop();st.go={x:7.1,z:-2.2,up:true};mark2.position.set(7.1,.08,-2.2);mark2.visible=true}
  else if(!st.ride&&!st.fork){var h=ray.intersectObjects(room?[room.floor]:[ground,hillM])[0];if(h){stop();var q=h.point,l=Math.hypot(q.x,q.z),m=!room&&l>LIMIT?LIMIT/l:1,rc=room&&room.clamp?room.clamp(q.x,q.z):[q.x*m,q.z*m];st.go={x:rc[0],z:rc[1]};mark2.position.set(st.go.x,.08,st.go.z);mark2.visible=true}}}
 down=null}
cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
cv.addEventListener("wheel",function(e){e.preventDefault();st.dist=Math.max(NEAR,Math.min(14,st.dist+e.deltaY*.01))},{passive:false});
/* Two kinds of zoom: the game's camera (pinch on the forest, or the View button) and Safari's page zoom (pinch or double tap anywhere).
   Page zoom is blocked while the page is at normal size. If it gets zoomed anyway, pinching is allowed again so it can be undone.
   The button shows for either kind, and stays inside the part of the page that is still visible. */
var vv=window.visualViewport,zb=$("bOut");zb.innerHTML="<i class='em'>🔍</i><span>"+zy("縮小")+"<small>Zoom out</small></span>";
function pageZ(){return vv&&vv.scale>1.04?vv.scale:1}
function noZoom(e){if(pageZ()===1&&e.cancelable)e.preventDefault()}
["gesturestart","gesturechange","dblclick"].forEach(function(n){document.addEventListener(n,noZoom,{passive:false})});
document.addEventListener("touchmove",function(e){if(e.touches.length>1)noZoom(e)},{passive:false});
/* a page can't always undo Safari's zoom from code; then shrink everything by the same amount, so the game fills the visible part again */
var fit=false;
function fitPage(z){if(z===1)fit=false;var b=document.body.style;if(fit){b.transformOrigin="0 0";b.transform="translate("+vv.offsetLeft+"px,"+vv.offsetTop+"px) scale("+1/z+")"}else if(b.transform)b.transform=""}
function zoomBtn(){var z=pageZ();fitPage(z);if(fit)z=1;var on=z>1||st.started&&(st.first||st.dist<5)&&!playing();document.documentElement.classList.toggle("zoomed",z>1);zb.classList.toggle("hide",!on);if(!on)return;
 var s=zb.style;if(z>1){s.right=s.bottom="auto";s.left=(vv.offsetLeft+vv.width-(zb.offsetWidth+10)/z)+"px";s.top=(vv.offsetTop+70/z)+"px";s.transform="scale("+1/z+")"}
 else{s.left=s.top="auto";s.right="6px";s.bottom=outB+"px";s.transform="none"}}
var outB=0;if(vv)["resize","scroll"].forEach(function(n){vv.addEventListener(n,zoomBtn)});setInterval(zoomBtn,250);
zb.onclick=function(){st.first=false;head.visible=true;st.dist=Math.max(st.dist,FAR0);ptr={};pinch=0;KAKit.sfx("pop");
 if(pageZ()>1){var m=document.querySelector("meta[name=viewport]"),c=m.content;m.content="width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,viewport-fit=cover,user-scalable=no";
  setTimeout(function(){m.content=c;if(pageZ()>1)fit=true;zoomBtn()},350)}
 zoomBtn()};
