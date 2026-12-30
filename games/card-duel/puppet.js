const Puppet=(()=>{
const N=90,PAD=.2,rad=Math.PI/180,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const VS=`attribute vec2 pos,uv;varying vec2 v;uniform vec2 out_;void main(){v=uv;gl_Position=vec4(pos/out_*2.-1.,0,1);gl_Position.y*=-1.;}`;
const FS=`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 size;uniform vec4 eye[2];uniform vec2 rot[2];uniform float shut;uniform vec3 skin[4];
void main(){vec2 p=v*size;vec4 c=texture2D(t,v);for(int i=0;i<2;i++){vec4 e=eye[i];if(e.z<=0.||shut<=0.)continue;vec2 r=rot[i],q=p-e.xy;q=vec2(q.x*r.x+q.y*r.y,q.y*r.x-q.x*r.y)/e.zw;
if(abs(q.x)<1.){float h=sqrt(1.-q.x*q.x),lid=mix(-h,h*.82,shut),f=2.5/e.w;float a=smoothstep(-h-f,-h+f,q.y)*(1.-smoothstep(lid-f,lid+f,q.y))*step(-h,lid-f);
vec3 k=(i==0?mix(skin[0],skin[1],q.x*.5+.5):mix(skin[2],skin[3],q.x*.5+.5))*(1.-.1*smoothstep(lid-.5,lid,q.y));c.rgb=mix(c.rgb,k*c.a,a);}}
gl_FragColor=c;}`;
const REST={speed:1,amp:1,droop:0,strike:0,breath:1,lid:0,lean:0,squash:0};
const MOODS={idle:()=>({}),tired:()=>({speed:.55,amp:.5,droop:1,lid:.5,breath:1.8,lean:1}),ready:()=>({speed:1.6,amp:1.1,strike:-.3,lean:-2,squash:.02}),
 win:(q,t)=>({speed:1.8,amp:1.5,strike:-.4,lean:3*Math.sin(t*5),squash:-.05*Math.sin(t*10)}),
 windup:q=>{const e=1-(1-q)**3;return{speed:1.4,strike:-.7*e,lean:-9*e,squash:.08*e}},
 lunge:q=>{const e=q<.3?q/.3:1-smooth(.45,1,q);return{strike:q<.3?-.7+1.7*e:e,lean:q<.3?-9+21*e:12*e,squash:q<.3?.08-.15*e:-.07*e}},
 hit:q=>{const e=Math.exp(-4*q);return{amp:.5,strike:.8*e,lean:-13*e*Math.cos(q*9),squash:.08*e,lid:1-smooth(.5,.8,q)}},
 ko:q=>{const e=smooth(0,.8,q);return{speed:1-.6*e,amp:1-.9*e,breath:1-.8*e,droop:1.3*e,lid:smooth(0,.3,q),lean:-7*e,squash:.16*e}}};
let gl,prog,cv,buf,ub,ib,loc={};
function setup(){cv=document.createElement('canvas');gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true,preserveDrawingBuffer:true});
 prog=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(prog,o)}
 gl.linkProgram(prog);gl.useProgram(prog);for(const n of['out_','size','eye','rot','shut','skin'])loc[n]=gl.getUniformLocation(prog,n);
 const uv=[],ix=[];for(let y=0;y<=N;y++)for(let x=0;x<=N;x++){uv.push(x/N,y/N);if(x<N&&y<N){const a=y*(N+1)+x;ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}}
 buf=gl.createBuffer();ub=gl.createBuffer();ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ub);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uv),gl.STATIC_DRAW);const u=gl.getAttribLocation(prog,'uv');gl.enableVertexAttribArray(u);gl.vertexAttribPointer(u,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
function outside(px,py,poly){let inside=false,best=1e9;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[ax,ay]=poly[i],[bx,by]=poly[j];if((ay>py)!==(by>py)&&px<(bx-ax)*(py-ay)/(by-ay)+ax)inside=!inside;const dx=bx-ax,dy=by-ay,s=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy));best=Math.min(best,Math.hypot(px-ax-s*dx,py-ay-s*dy))}return inside?0:best}
function region(img,p){const w=250,k=w/img.width,h=Math.max(2,Math.round(img.height*k)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,w,h);const d=g.getImageData(0,0,w,h).data,n=w*h,solid=new Uint8Array(n),part=new Uint8Array(n);let count=0;
 for(let i=0;i<n;i++)if(d[i*4+3]>100){solid[i]=1;count++}
 let[[ax,ay],[bx,by]]=p.cut.map(([x,y])=>[x*k,y*k]);const ln=Math.hypot(bx-ax,by-ay),gx=(bx-ax)/ln,gy=(by-ay)/ln,hard=(x,y)=>{x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<w&&y<h&&solid[y*w+x]};
 for(let i=0;i<w*.14&&hard(ax,ay);i++){ax-=gx;ay-=gy}for(let i=0;i<w*.14&&hard(bx,by);i++){bx+=gx;by+=gy}
 const wall=new Uint8Array(n),steps=Math.ceil(Math.hypot(bx-ax,by-ay)*3);for(let i=0;i<=steps;i++){const x=Math.round(ax+(bx-ax)*i/steps),y=Math.round(ay+(by-ay)*i/steps);for(const[u,v]of[[x,y],[x+1,y]])if(u>=0&&v>=0&&u<w&&v<h)wall[v*w+u]=1}
 let best=-1,near=1e9;for(let i=0;i<n;i++)if(solid[i]&&!wall[i]){const e=Math.hypot(i%w-p.tip[0]*k,Math.floor(i/w)-p.tip[1]*k);if(e<near){near=e;best=i}}
 const spread=(queue,ok)=>{for(let q=0;q<queue.length;q++){const i=queue[q],x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&ok(i,j))queue.push(j)}return queue};
 part[best]=1;const share=spread([best],(i,j)=>solid[j]&&!wall[j]&&!part[j]&&(part[j]=1)).length/count;
 const seen=solid.slice();spread([...Array(n).keys()].filter(i=>solid[i]),(i,j)=>!seen[j]&&(seen[j]=1,part[j]=part[i],1));
 return{share,at:(x,y)=>part[Math.min(h-1,Math.round(y*k))*w+Math.min(w-1,Math.round(x*k))]}}
function texture(src){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t}
function load(img,rig){if(!gl)setup();const W=img.width,H=img.height,V=(N+1)**2,face=rig.face||1,parts=rig.parts.map(p=>{
  const R=p.cut&&region(img,p);if(p.cut&&!p.pivot)p={...p,pivot:[(p.cut[0][0]+p.cut[1][0])/2,(p.cut[0][1]+p.cut[1][1])/2]};
  const[ax,ay]=p.pivot,[bx,by]=p.tip,L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L,w=new Float32Array(V),s=new Float32Array(V);
  for(let i=0;i<V;i++){const x=(i%(N+1))/N*W,y=Math.floor(i/(N+1))/N*H;s[i]=((x-ax)*ux+(y-ay)*uy)/L;w[i]=R?R.at(x,y):1-smooth(0,p.soft||30,outside(x,y,p.poly))}
  const flap=p.kind==='flap';return{droop:flap?.2:p.amp*1.6*ux,strike:flap?0:p.amp*(1.6*face*uy-ux),...p,ux,uy,L,w,s,share:R?.share}});
 const tex=texture(img);
 const pos=new Float32Array(V*2),px=Math.round(Math.max(W,H)*PAD),py=Math.round(H*PAD);
 function mesh(turn,m){const lean=m.lean*face*rad,feet=W/2;for(let i=0;i<V;i++){const x0=(i%(N+1))/N*W,y0=Math.floor(i/(N+1))/N*H;let x=x0,y=y0;
   for(const p of parts){const w=p.w[i],s=p.s[i];if(!w||s<=0)continue;
    if(p.kind==='flap'){const open=.5+.5*Math.sin(turn*p.hz*6.283+(p.phase||0)),d=s*p.L*w*Math.min(.6,p.amp*open*m.amp+p.droop*m.droop);x-=p.ux*d;y-=p.uy*d;continue}
    const a=w*smooth(0,p.root||.35,s)*rad*(p.amp*m.amp*Math.sin(turn*p.hz*6.283+(p.phase||0)-(p.lag||0)*clamp(s,0,1.2))+p.droop*m.droop+p.strike*m.strike),c=Math.cos(a),q=Math.sin(a),dx=x-p.pivot[0],dy=y-p.pivot[1];x=p.pivot[0]+dx*c-dy*q;y=p.pivot[1]+dx*q+dy*c}
   const b=rig.breath,br=Math.sin(turn*(b.hz||.45)*6.283)*m.breath,g=Math.exp(-(((x0-b.c[0])/b.r[0])**2+((y0-b.c[1])/b.r[1])**2));x+=(x0-b.c[0])*b.amp*br*g;y+=(y0-b.c[1])*b.amp*br*g-(H-y0)*.008*br;
   x=feet+(x-feet)*(1+m.squash*.6);y=H-(H-y)*(1-m.squash);
   const up=clamp((H-y0)/H),a=lean*(rig.flat?up:.35+.65*up),c=Math.cos(a),q=Math.sin(a),dx=x-feet,dy=y-H;x=feet+dx*c-dy*q;y=H+dx*q+dy*c;
   pos[i*2]=x+px;pos[i*2+1]=y+py}}
 const eyes=(rig.eyes||[]).slice(0,2),E=new Float32Array(8),R=new Float32Array(4);eyes.forEach((e,i)=>{E.set([...e.c,...e.r],i*4);R.set([Math.cos((e.a||0)*rad),Math.sin((e.a||0)*rad)],i*2)});
 const K=new Float32Array(12);if(eyes.length){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);eyes.forEach((e,i)=>e.skin.forEach(([x,y],j)=>{const d=g.getImageData(x-5,y-5,11,11).data;for(let k=0;k<3;k++){let sum=0;for(let n=k;n<d.length;n+=4)sum+=d[n];K[i*6+j*3+k]=sum/121/255}}))}
 const every=rig.blinkEvery||3.4;
 let turn=0,last=null,m=null;
 return{padX:px,padY:py,mesh:pos,shares:parts.map(p=>p.share),width:W+2*px,height:H+2*py,free(){gl.deleteTexture(tex)},draw(ctx,x,y,w,h,t,mood='idle',q=0){if(gl.isContextLost())return ctx.drawImage(img,x,y,w,h);const fw=W+2*px,fh=H+2*py;const dt=last==null?0:clamp(t-last,0,.1),want={...REST,...(MOODS[mood]||MOODS.idle)(clamp(q),t)},ease=m?1-Math.exp(-dt/.05):1;last=t;
  m=m||{...want};for(const k in want)m[k]+=(want[k]-m[k])*ease;turn+=dt*m.speed;
  if(cv.width<fw||cv.height<fh){cv.width=Math.max(cv.width,fw);cv.height=Math.max(cv.height,fh)} // only ever grows: resizing is slow
  gl.viewport(0,cv.height-fh,fw,fh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(loc.out_,fw,fh);gl.uniform2f(loc.size,W,H);gl.uniform4fv(loc.eye,E);gl.uniform2fv(loc.rot,R);gl.uniform3fv(loc.skin,K);
  const b=(t+1.2)%every,blink=b<.2?Math.sin(b/.2*Math.PI):0;gl.uniform1f(loc.shut,Math.max(m.lid,Math.min(1,blink*1.25)));
  const a=gl.getAttribLocation(prog,'pos');
  mesh(turn,m);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.drawElements(gl.TRIANGLES,N*N*6,gl.UNSIGNED_SHORT,0);
  ctx.drawImage(cv,0,0,fw,fh,x-px*w/W,y-py*h/H,w*fw/W,h*fh/H)}}}
return{load,moods:Object.keys(MOODS)}})();
