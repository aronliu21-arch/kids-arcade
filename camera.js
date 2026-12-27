/* camera.js - sharp webcam picture for the TV games (Spell Battle, TV Party). Shared: window.KACam
   Why: 640x480 shows the full view but is soft on a TV; some Mac camera modes are sharper but crop the view (kids' knees vanish).
   open(vid, alive): opens 640x480 as the reference, then tries sharper 4:3 modes and keeps one only if it shows the same full view.
   input(vid): a small copy (480 px high) for body tracking, so a sharper picture does not slow tracking.
   tick(vid): call once per drawn frame; steps the resolution down if the page stays slow. */
(function(){
  var KEY="ka.camera.v1",BASE=[640,480],SHARP=[[1440,1080],[1280,960]];
  var info={size:"-",why:"-",drops:0},busy=false,small=null,cur=null;
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return{};}}
  function save(o){try{localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}}
  function stop(s){if(s)s.getTracks().forEach(function(t){t.stop();});}
  function name(m){return m[0]+"x"+m[1];}
  async function start(vid,m,alive){
    var s=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:m[0]},height:{ideal:m[1]},frameRate:{ideal:30}},audio:false});
    if(!alive()){stop(s);return null;}
    vid.srcObject=s;await vid.play();
    if(!alive()){stop(s);return null;}
    info.size=vid.videoWidth+"x"+vid.videoHeight;return s;
  }
  function grey(vid,w,h){
    var c=document.createElement("canvas");c.width=w;c.height=h;var x=c.getContext("2d",{willReadFrequently:true});
    x.drawImage(vid,0,0,w,h);var d=x.getImageData(0,0,w,h).data,g=new Float32Array(w*h);
    for(var i=0;i<g.length;i++)g[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];return g;
  }
  /* How well does picture b (80x60) match the middle part (fx by fy) of picture a (160x120)? 1 = the same */
  function match(a,b,fx,fy,oy){
    var n=0,sa=0,sb=0,aa=0,bb=0,ab=0;
    for(var y=1;y<60;y+=2)for(var x=1;x<80;x+=2){
      var ax=Math.round(((x/80-.5)*fx+.5)*160),ay=Math.round(((y/60-.5)*fy+.5+oy)*120);
      if(ax<0||ay<0||ax>159||ay>119)continue;
      var p=b[y*80+x],q=a[ay*160+ax];n++;sa+=p;sb+=q;aa+=p*p;bb+=q*q;ab+=p*q;}
    return (ab-sa*sb/n)/Math.sqrt((aa-sa*sa/n)*(bb-sb*sb/n)+1e-6);
  }
  /* "full" = same view, "crop" = part of the view is missing, "unsure" = the picture moved too much or is too dark to tell */
  function view(a,b){
    var full=-1,crop=-1;
    for(var fx=.6;fx<1.001;fx+=.04)for(var fy=.6;fy<1.001;fy+=.04)for(var oy=-.08;oy<.081;oy+=.04){
      var c=match(a,b,fx,fy,oy);if(fx>.95&&fy>.95){if(c>full)full=c;}else if(fx<.93||fy<.93){if(c>crop)crop=c;}}
    if(Math.max(full,crop)<.6)return "unsure";
    return full>=crop?"full":"crop";
  }
  async function open(vid,alive){
    alive=alive||function(){return true;};cur=null;slow=0;
    var mem=load(),s;
    if(mem.pick){
      s=await start(vid,mem.pick,alive);if(!s)return null;
      if(vid.videoWidth===mem.pick[0]&&vid.videoHeight===mem.pick[1]){cur=mem.pick;info.why="saved";return s;}
      stop(s);save({});mem={};
    }
    s=await start(vid,BASE,alive);if(!s)return null;
    cur=BASE;info.why="base";
    if(vid.videoWidth!==640||vid.videoHeight!==480)return s; /* phone or iPad held upright, or an unusual camera: leave as it is */
    await sleep(700);if(!alive()){stop(s);return null;}
    var ref=grey(vid,160,120),notes=[];
    for(var i=0;i<SHARP.length;i++){
      var m=SHARP[i],r;stop(s);
      try{
        s=await start(vid,m,alive);if(!s)return null;
        await sleep(700);if(!alive()){stop(s);return null;}
        r=vid.videoWidth===m[0]&&vid.videoHeight===m[1]?view(ref,grey(vid,80,60)):"no mode";
      }catch(e){if(!alive())return null;r="error";}
      notes.push(name(m)+" "+r);
      if(r==="full"){cur=m;info.why=notes.join(", ");save({pick:m});return s;}
    }
    stop(s);s=await start(vid,BASE,alive);cur=BASE;info.why=notes.join(", ");
    if(s&&!/unsure|error/.test(info.why))save({pick:BASE});
    return s;
  }
  function input(vid){
    var w=vid.videoWidth,h=vid.videoHeight;if(!(h>600&&w>600))return vid;
    var sw=Math.round(w*480/h);
    if(!small){small=document.createElement("canvas");small.x=small.getContext("2d");}
    if(small.width!==sw||small.height!==480){small.width=sw;small.height=480;}
    small.x.drawImage(vid,0,0,sw,480);return small;
  }
  var last=0,slow=0,n=0,t0=0;
  function tick(vid){
    var now=performance.now();
    if(now-last>1000){t0=now;n=0;}   /* tab was hidden or just started */
    last=now;n++;
    if(now-t0<1000)return;
    var fps=n*1000/(now-t0);t0=now;n=0;
    if(busy||!cur||cur[0]<=640||!vid.srcObject)return;
    slow=fps<22?slow+1:0;
    if(slow>=5){slow=0;lower(vid);}
  }
  async function lower(vid){
    busy=true;var next=cur[0]>1280?SHARP[1]:BASE,old=vid.srcObject,mine=old;
    var alive=function(){return vid.srcObject===mine||(vid.srcObject&&vid.srcObject!==old);};
    stop(old);
    try{var s=await start(vid,next,alive);
      if(s){if(vid.videoWidth!==next[0]){stop(s);next=BASE;mine=s;s=await start(vid,next,function(){return !!vid.srcObject;});}
        cur=next;info.drops++;info.why="slow, now "+name(next);save({pick:next});}
    }catch(e){info.why="step down failed";}
    busy=false;
  }
  window.KACam={open:open,input:input,tick:tick,info:info,forget:function(){save({});},_view:view};
})();
