function handMenuFrame(raw,now){
  if(!S.camOK||handMenu.busy){handReset();return;}
  if(S.mode!==handMenu.screen){handReset();handMenu.screen=S.mode;}
  var people=menuPeople(raw),owner=handMenu.owner,person=null;
  if(owner){
    var best=.22;
    people.forEach(function(p){
      var d=Math.hypot(p.x-owner.x,p.y-owner.y)+Math.abs(p.sw-owner.sw);
      if(d<best){person=p;best=d;}
    });
    if(!person&&now-handMenu.last<=MENU_GRACE)return;
    if(!person)handReset();
  }
  if(!person)person=people.find(function(p){return p.hands.some(function(w){return w&&w.y<=p.y+p.torso*.12;});})||people[0];
  if(!person)return;
  if(handMenu.locked){
    var lower=person.hands.some(Boolean)&&person.hands.every(function(w){return !w||w.y>person.y+person.torso*.22;});
    if(!lower){handMenu.lowered=0;return;}
    if(!handMenu.lowered)handMenu.lowered=now;
    if(now-handMenu.lowered>=140){handMenu.locked=false;handMenu.lowered=0;}
    return;
  }
  var side=handMenu.side;
  if(side<0){
    side=person.hands[0]&&(!person.hands[1]||person.hands[0].y<=person.hands[1].y)?0:1;
  }
  var wrist=person.hands[side];
  if(!wrist||wrist.y>person.y+person.torso*.12){
    if(handMenu.last&&now-handMenu.last>MENU_GRACE)handReset();
    return;
  }
  var delta=handMenu.last?Math.min(75,now-handMenu.last):0;
  if(handMenu.last&&now-handMenu.last>120)delta=0;
  handMenu.owner=person;handMenu.side=side;handMenu.last=now;
  var x=Math.max(0,Math.min(W-1,(.5+(person.x-wrist.x)/Math.max(.18,person.sw*2.6))*W));
  var y=Math.max(0,Math.min(H-1,(.83+(wrist.y-person.y)/(person.torso*.94))*H));
  handMenu.x=handMenu.x===null?x:handMenu.x+(x-handMenu.x)*.33;
  handMenu.y=handMenu.y===null?y:handMenu.y+(y-handMenu.y)*.33;
  var b=menuButton(handMenu.x,handMenu.y),id=b?b.id:"",same=id===handMenu.id;
  setHandTarget(id);
  if(id&&same)handMenu.dwell+=delta;
  var pct=id?Math.min(1,handMenu.dwell/MENU_HOLD):0;
  var cur=$("handCursor");
  cur.hidden=false;cur.style.left=handMenu.x+"px";cur.style.top=handMenu.y+"px";
  cur.style.setProperty("--fill",pct*360+"deg");
  if(pct>=1){handReset();handMenu.locked=true;b.click();}
}
// ---------- camera + pose + body mask ----------
async function startCamera(generation){
  status("Loading camera… 載入攝影機…");
  var fresh=function(){return generation===handMenu.generation;};
  var stream=window.KACam?await KACam.open(vid,fresh):await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:640},height:{ideal:480}},audio:false});
  if(!stream)return false;
  if(generation!==handMenu.generation){stream.getTracks().forEach(function(t){t.stop();});return false;}
  if(vid.srcObject!==stream){vid.srcObject=stream;await vid.play();}T.camRes=vid.videoWidth+"x"+vid.videoHeight;try{var tk=stream.getVideoTracks()[0],cp=tk.getCapabilities?tk.getCapabilities():{},st=tk.getSettings?tk.getSettings():{};T.camInfo=(tk.label||"cam").slice(0,30)+" "+(st.width||"?")+"x"+(st.height||"?")+(cp.zoom?" zoom"+cp.zoom.min+"-"+cp.zoom.max+" now"+st.zoom:" nozoomctl");T.camRz=0;vid.onresize=function(){T.camRz++;};if(cp.zoom&&st.zoom>cp.zoom.min)tk.applyConstraints({advanced:[{zoom:cp.zoom.min}]}).catch(function(){});}catch(e){}var tm0=performance.now();
  status("Loading pose model… 載入動作偵測…");
  var mod=await import(MP_URL+"/vision_bundle.mjs");
  var fs=await mod.FilesetResolver.forVisionTasks(MP_URL+"/wasm");
  var opts={baseOptions:{modelAssetPath:MODEL,delegate:"GPU"},runningMode:"VIDEO",numPoses:2,minPoseDetectionConfidence:.4,minPosePresenceConfidence:.4,minTrackingConfidence:.4,outputSegmentationMasks:false};
  if(generation!==handMenu.generation)return false;
  var model;
  try{model=await mod.PoseLandmarker.createFromOptions(fs,opts);}
  catch(e){if(generation!==handMenu.generation)return false;opts.baseOptions.delegate="CPU";model=await mod.PoseLandmarker.createFromOptions(fs,opts);}
  if(generation!==handMenu.generation){model.close();return false;}
  landmarker=model;
  T.delegate=opts.baseOptions.delegate;T.modelS=((performance.now()-tm0)/1000).toFixed(1)+"s";S.camOK=true;return true;
}
function vdim(){var vw=vid.videoWidth||640,vh=vid.videoHeight||360,s=Math.min(W/vw,H/vh);return{vw:vw,vh:vh,s:s,dw:vw*s,dh:vh*s,ox:(W-vw*s)/2,oy:(H-vh*s)/2};}
function mapPt(l){var d=vdim();return{x:d.ox+(1-l.x)*d.dw,y:d.oy+l.y*d.dh,z:l.z*d.dw,v:l.visibility==null?1:l.visibility};}
function maskToCanvas(m,idx){
  var w=m.width,h=m.height,arr,f32=true;
  try{arr=m.getAsFloat32Array();}catch(e){arr=m.getAsUint8Array();f32=false;}
  var st=Math.max(1,Math.floor(Math.max(w,h)/256)),mw=Math.floor(w/st),mh=Math.floor(h/st),c=S.maskC[idx];
  if(!c||c.width!==mw||c.height!==mh){c=document.createElement("canvas");c.width=mw;c.height=mh;S.maskC[idx]=c;S.maskD[idx]=c.getContext("2d").createImageData(mw,mh);}
  var d=S.maskD[idx].data;
  for(var y=0;y<mh;y++){var row=y*st*w;for(var x=0;x<mw;x++){var v=arr[row+x*st],a;
    if(f32){a=(v-.3)*3.3;a=a<0?0:a>1?1:a;}else a=v>0?1:0;
    var o=(y*mw+x)*4;d[o]=22;d[o+1]=24;d[o+2]=29;d[o+3]=a*255;}}
  c.getContext("2d").putImageData(S.maskD[idx],0,0);
}
function detect(){
  if(S.mode!=="play"&&(!S.camOK||handMenu.busy))return;
  if(!landmarker||!S.camOK||vid.readyState<2||vid.currentTime===S.lastVT)return;
  S.lastVT=vid.currentTime;
  var t0=performance.now(),dtd=Math.max(.01,Math.min(.2,(t0-S.lastDetT)/1000));S.lastDetT=t0;
  try{landmarker.detectForVideo(window.KACam?KACam.input(vid):vid,t0,function(r){onResult(r,dtd);});}
  catch(e){if(T.errs.length<5)T.errs.push("detect:"+String(e.message||e).slice(0,50));return;}
  if(S.mode==="play"){var n=S.players.length;T.frames++;T.detMs+=performance.now()-t0;T.detN++;T.plSum+=n;if(n)T.withP++;if(n>T.maxPl)T.maxPl=n;
    var pp=S.players[0];if(pp){["hand","head","knee"].forEach(function(k){if(KINDS[k].lm.some(function(i){return pp[i]&&pp[i].v>.4;}))T.body[k]++;});}}
  fpsN++;var tn=performance.now();if(tn-fpsT>1000){fps=Math.round(fpsN*1000/(tn-fpsT));fpsN=0;fpsT=tn;if(S.mode==="play"){T.fpsSum+=fps;T.fpsN++;if(fps<T.fpsMin)T.fpsMin=fps;}}
  $("pl").innerHTML="👥 "+S.players.length+'<span class="fpsn"> · '+fps+"fps · "+vid.videoWidth+"x"+vid.videoHeight+"</span>";
}
function onResult(r,dtd){
  if(S.mode!=="play"){handMenuFrame(r.landmarks||[],performance.now());return;}
  S.players=(r.landmarks||[]).slice(0,S.bt?S.bt.sl.length:2).map(function(p){return p.map(mapPt);});
  var ms=r.segmentationMasks;
  if(S.seg&&!S.bt&&ms&&ms.length){var t1=performance.now();
    try{for(var i=0;i<ms.length;i++)maskToCanvas(ms[i],i);S.maskC.length=ms.length;T.segMs+=performance.now()-t1;T.segN++;}
    catch(e){S.seg=false;S.maskC.length=0;if(T.errs.length<5)T.errs.push("mask:"+String(e.message||e).slice(0,50));}
  }else S.maskC.length=0;
  if(S.bt){mapSlots();}
  if(S.mode==="play")S.players.forEach(function(p,pi){if(S.bt)spells(pi,p,dtd);else actions(pi,p,dtd);});
}

// ---------- action recognition (jump, kick, slash, hands up, duck) ----------
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function actions(pi,p,dt){
  var B=S.base[pi]||(S.base[pi]={hip:null,nose:null,pw:null,cd:{}}),now=performance.now()/1000;
  var ok=function(i){return p[i]&&p[i].v>.5;};
  if(!ok(11)||!ok(12)||!ok(23)||!ok(24))return;
  var sw=Math.max(20,dist(p[11],p[12])),hipY=(p[23].y+p[24].y)/2,shY=(p[11].y+p[12].y)/2,torso=Math.max(20,hipY-shY),noseY=ok(0)?p[0].y:null;
  if(B.hip==null){B.hip=hipY;B.nose=noseY;}
  var fire=function(n){if(!B.cd[n]||now>B.cd[n]){B.cd[n]=now+.9;onAction(pi,n,ok(0)?{x:p[0].x,y:p[0].y-torso*.5}:{x:p[11].x,y:p[11].y-40});}};
  var a=Math.min(1,dt/2.5),inBand=Math.abs(hipY-B.hip)<.15*torso;
  if(hipY<B.hip-.30*torso)fire("jump");
  else if(noseY!=null&&B.nose!=null&&noseY>B.nose+.40*torso)fire("duck");
  B.hip+=(hipY-B.hip)*(inBand?a:a*.1);if(noseY!=null)B.nose+=(noseY-(B.nose==null?noseY:B.nose))*(inBand?a:a*.1);
  [[27,25],[28,26]].forEach(function(k){if(ok(k[0])&&ok(k[1])&&p[k[0]].y<p[k[1]].y-.05*torso)fire("kick");});
  if(ok(15)&&ok(16)&&noseY!=null&&p[15].y<noseY-.15*torso&&p[16].y<noseY-.15*torso)fire("up");
  var sp=0;if(B.pw){[15,16].forEach(function(n,j){if(ok(n)&&B.pw[j]){var v=dist(p[n],B.pw[j])/dt/sw;if(v>sp)sp=v;}});}
  B.pw=[ok(15)?{x:p[15].x,y:p[15].y}:null,ok(16)?{x:p[16].x,y:p[16].y}:null];
  if(sp>5)fire("slash");
}
function burst(x,y,c,n){for(var i=0;i<n;i++)S.parts.push({x:x,y:y,vx:(Math.random()-.5)*600,vy:(Math.random()-.5)*600,t:.8,c:c});}
function onAction(pi,n,pos){
  var a=ACTS[n],c=COLORS[pi%COLORS.length];T.act[n]++;
  S.calls.push({txt:a.icon+" "+a.en+"!",x:pos.x,y:pos.y,t:1,c:c});sfx("tap");
  var Y=S.says;
  if(Y.state==="on"&&Y.act===n&&!Y.done[pi]){Y.done[pi]=1;S.score+=5;$("sc").textContent=S.score;T.says.hit++;
    S.calls.push({txt:"+5 NINJA! 🥷",x:pos.x,y:pos.y-56,t:1.4,c:"#ffd43b"});sfx("win");burst(pos.x,pos.y,"#ffd43b",24);S.flash=1;}
}
function updSays(dt){
  var Y=S.says;if(!S.camOK&&!S.test)return;
  if(Y.state==="idle"){Y.next-=dt;if(Y.next<=0){var k=Object.keys(ACTS).filter(function(x){return x!==Y.last;});Y.act=k[Math.random()*k.length|0];Y.last=Y.act;Y.state="on";Y.t=6;Y.done={};T.says.asked++;
    var a=ACTS[Y.act],el=$("says");el.style.display="block";
    el.innerHTML=zhHTML([["忍","ㄖㄣˇ"],["者","ㄓㄜˇ"],["說","ㄕㄨㄛ"]])+"："+zhHTML(a.zh)+" "+a.icon+"<br>NINJA SAYS: "+a.en+'<div class="bar" id="sbar"></div>';
    tabVoice("ns_"+Y.act);}}
  else if(Y.state==="on"){Y.t-=dt;var b=$("sbar");if(b)b.style.width=Math.max(0,Y.t/6*100)+"%";
    if(Y.t<=0){var h=Object.keys(Y.done).length;Y.state="res";Y.t=1.6;$("says").innerHTML=h?"👏 +"+(h*5)+" 太棒了 Great!":"😅 Next time! 下次加油";}}
  else{Y.t-=dt;if(Y.t<=0){Y.state="idle";Y.next=10+Math.random()*4;$("says").style.display="none";}}
}

// ---------- environment (night ninja world, 3 scenes) ----------
function envInit(){var r=rng(7),i,n;
  ENV.stars=[];for(i=0;i<70;i++)ENV.stars.push({x:r()*W,y:r()*H*.55,r:r()*1.6+.4,p:r()*6});
  ENV.bamb=[];n=Math.max(8,Math.round(W/90));for(i=0;i<n;i++)ENV.bamb.push({x:(i+.3+r()*.4)/n*W,w:10+r()*10,top:H*(.12+r()*.3),p:r()*6});
  ENV.pet=[];for(i=0;i<40;i++)ENV.pet.push({x:r()*W,y:r()*H,v:20+r()*40,p:r()*6,s:2+r()*3});
  ENV.lan=[];for(i=0;i<5;i++)ENV.lan.push({x:W*(i+1)/6,l:H*(.08+r()*.1),p:r()*6});
}
function pagoda(x,gy,h){var w=h*.5;
  for(var i=0;i<3;i++){var tw=w*(1-i*.25),ty=gy-(i+1)*h*.28;cx.fillStyle="#0e1030";cx.fillRect(x-tw*.35,ty,tw*.7,h*.28);
    cx.beginPath();cx.moveTo(x-tw*.65,ty);cx.quadraticCurveTo(x,ty-h*.09,x+tw*.65,ty);cx.lineTo(x+tw*.45,ty-h*.04);cx.lineTo(x-tw*.45,ty-h*.04);cx.fill();
    cx.fillStyle="rgba(255,212,59,.7)";cx.fillRect(x-tw*.08,ty+h*.07,tw*.16,h*.1);}}
function bamboo(t){var gy=H*.86;ENV.bamb.forEach(function(b){var sw=Math.sin(t*.8+b.p)*8;cx.strokeStyle="rgba(47,158,68,.55)";cx.lineWidth=b.w;cx.beginPath();cx.moveTo(b.x,gy);cx.lineTo(b.x+sw,b.top);cx.stroke();
  cx.strokeStyle="rgba(0,0,0,.35)";cx.lineWidth=2;for(var y=gy;y>b.top;y-=H*.1){var k=(gy-y)/(gy-b.top);cx.beginPath();cx.moveTo(b.x+sw*k-b.w/2,y);cx.lineTo(b.x+sw*k+b.w/2,y);cx.stroke();}
  cx.fillStyle="rgba(81,207,102,.5)";cx.beginPath();cx.ellipse(b.x+sw+18,b.top+10,22,6,.5,0,6.283);cx.fill();});}
function torch(x,gy,t){cx.fillStyle="#5c3d1e";cx.fillRect(x-4,gy-H*.12,8,H*.12);var f=1+.15*Math.sin(t*18+x);cx.shadowColor="#ff922b";cx.shadowBlur=30;cx.fillStyle="#ff922b";cx.beginPath();cx.ellipse(x,gy-H*.135,9*f,16*f,0,0,6.283);cx.fill();cx.fillStyle="#ffe066";cx.beginPath();cx.ellipse(x,gy-H*.13,4*f,9*f,0,0,6.283);cx.fill();cx.shadowBlur=0;}
function drawEnv(t,dt,sc){
  var P=PAL[sc],g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,P.top);g.addColorStop(1,P.bot);cx.fillStyle=g;cx.fillRect(0,0,W,H);
  cx.fillStyle="#fff";ENV.stars.forEach(function(s){cx.globalAlpha=.3+.6*Math.abs(Math.sin(t*1.4+s.p));cx.fillRect(s.x,s.y,s.r,s.r);});cx.globalAlpha=1;
  var m=Math.min(W,H),mx=W*.84+Math.sin(t*.05)*6,my=H*.2;cx.shadowColor=P.moon;cx.shadowBlur=40;cx.fillStyle=P.moon;cx.beginPath();cx.arc(mx,my,m*.09,0,6.283);cx.fill();cx.shadowBlur=0;
  cx.fillStyle=P.far;cx.beginPath();cx.moveTo(0,H);for(var x=0;x<=W+24;x+=24)cx.lineTo(x,H*.66-m*.09*(Math.sin(x*.004+sc)+.6*Math.sin(x*.011+1)));cx.lineTo(W,H);cx.fill();
  if(sc===0)pagoda(W*.2,H*.84,m*.5);
  if(sc===1)bamboo(t);
  var gy=H*.84;cx.fillStyle=P.gnd;cx.fillRect(0,gy,W,H-gy);cx.strokeStyle="rgba(255,255,255,.08)";cx.lineWidth=2;
  for(var i=1;i<6;i++){cx.beginPath();cx.moveTo(0,gy+(H-gy)*i/6);cx.lineTo(W,gy+(H-gy)*i/6);cx.stroke();}
  if(sc<2){torch(W*.04,gy,t);torch(W*.96,gy,t);}
  ENV.lan.forEach(function(l){var sx=Math.sin(t*1.3+l.p)*8+(S.shake||0)*18*Math.sin(t*22+l.p);cx.strokeStyle="#aaa";cx.lineWidth=2;cx.beginPath();cx.moveTo(l.x,0);cx.lineTo(l.x+sx,l.l);cx.stroke();
    cx.shadowColor="#ff6b6b";cx.shadowBlur=14+S.flash*40+(S.shake||0)*20;cx.fillStyle="rgba(240,60,60,"+(.75+S.flash*.25)+")";cx.beginPath();cx.ellipse(l.x+sx,l.l+22,16,22,0,0,6.283);cx.fill();cx.shadowBlur=0;});
  ENV.pet.forEach(function(p){
    if(sc===1){p.y-=p.v*dt*.15;p.x+=Math.sin(t*.7+p.p)*25*dt;if(p.y<0)p.y=H;cx.fillStyle="rgba(255,236,102,"+(.2+.8*Math.abs(Math.sin(t*2+p.p)))+")";cx.beginPath();cx.arc(p.x,p.y,2.5,0,6.283);cx.fill();}
    else{p.y+=p.v*dt;p.x+=Math.sin(t+p.p)*20*dt;if(p.y>H)p.y=-5;cx.fillStyle=sc===0?"rgba(255,170,200,.85)":"rgba(255,255,255,.85)";cx.beginPath();cx.ellipse(p.x,p.y,p.s,sc===0?p.s*.6:p.s,p.p,0,6.283);cx.fill();}});
}

