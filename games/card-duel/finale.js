'use strict';

window.Finale=(()=>{
const UP=700,STEP=320,TURN=720,LAST=1050,A=window.ArenaCore,small=new Map();let plan=null,rang=new Set();
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,span=(q,a,b)=>A.clamp((q-a)/(b-a),0,1);

function make(teams,win,hero){
 const at=Math.max(0,teams[win].findIndex(c=>c.id===hero)),mine=teams[win].map((c,n)=>({c,n,side:win,hero:n===at})),his=teams[1-win].map((c,n)=>({c,n,side:1-win,hero:false}));
 const rest=mine.filter(x=>!x.hero),order=[];while(his.length||rest.length){if(his.length)order.push(his.shift());if(rest.length)order.push(rest.shift())}
 order.forEach((x,i)=>{x.t=UP+i*STEP;x.ms=TURN});const star=mine[at];star.t=UP+order.length*STEP+250;star.ms=LAST;order.push(star);
 return {order,win,over:star.t+star.ms}
}
const start=(teams,win,hero)=>{plan=make(teams,win,hero);rang=new Set();small.clear();if(calm()){plan.over=0;for(const x of plan.order)rang.add(x)}return plan.over+900};

const R=1.397;
function pack(n,x,y,w,h){let best=null;for(let c=1;c<=n;c++){const r=Math.ceil(n/c),cw=Math.min(w/c,h/r/R)*.93;if(!best||cw>best.cw)best={c,r,cw}}
 const {c,r,cw}=best,gx=Math.min(w/c,cw*1.12),gy=Math.min(h/r,cw*R*1.09),out=[];
 for(let i=0;i<n;i++){const row=i/c|0,k=Math.min(c,n-row*c);out.push({x:x+w/2+(i%c-(k-1)/2)*gx,y:y+h/2+(row-(r-1)/2)*gy,w:cw,h:cw*R})}return out}
function places(W,H,o){
 const x0=o.side*W/2,pad=W*.012,w=W/2-pad*2,y=o.top,h=o.bottom-o.top;if(!o.hero)return pack(o.n,x0+pad,y,w,h);
 let best=null;for(const wide of [true,false])for(const f of [.4,.46,.52,.58]){const hw=wide?w*f:w,hh=wide?h:h*f,big=Math.min(hw*.9,hh*.95/R),rest=o.n>1?pack(o.n-1,wide?(o.side?x0+pad+hw:x0+pad):x0+pad,wide?y:y+hh,wide?w-hw:w,wide?h:h-hh):[],s=rest[0]?.w||big/1.4;
  if(big<s*1.25)continue;const score=Math.min(big,s*1.75)+s*1.6;if(!best||score>best.score)best={score,rest,hero:{x:wide?(o.side?x0+pad+hw/2:x0+pad+w-hw/2):x0+pad+w/2,y:wide?y+h/2:y+hh/2,w:big,h:big*R}}}
 return best||{rest:pack(o.n-1,x0+pad,y,w*.6,h),hero:{x:x0+pad+w*.8,y:y+h/2,w:w*.36,h:w*.36*R}}
}

function copy(id,im,w,h,dpr){const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(!iw)return null;const s=Math.min(1,Math.min(w*dpr/iw,h*dpr/ih)),k=[id,Math.round(iw*s)].join('|');if(small.has(k))return small.get(k);if(small.size>44)small.clear();
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(iw*s));c.height=Math.max(1,Math.round(ih*s));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);small.set(k,c);return c}
function spot(ctx,x,y,r,color,a){if(a<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,a);const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.3,color);g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
function back(ctx,w,h,color){ctx.fillStyle='#14315a';ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,w*.06);ctx.fill();ctx.lineWidth=w*.05;ctx.strokeStyle='#ffd65e';ctx.stroke();ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?w*.13:w*.3,a=i*Math.PI/5-Math.PI/2;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill()}
function words(ctx,t,x,y,px,wide,fill,q){if(q<=0)return;const z=q<.6?q/.6*1.18:1.18-.18*(q-.6)/.4;ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.font='900 '+px+'px "PingFang TC","Noto Sans CJK TC",sans-serif';const m=ctx.measureText(t).width;if(m>wide)ctx.font='900 '+px*wide/m+'px "PingFang TC","Noto Sans CJK TC",sans-serif';ctx.lineWidth=px*.24;ctx.strokeStyle='#071222';ctx.strokeText(t,0,0);ctx.fillStyle=fill;ctx.fillText(t,0,0);ctx.restore()}

function draw(ctx,W,H,e,t,dpr,o){
 if(!plan)return;const {order,win,over}=plan,px=Math.min(W*.05,H*.085),top=o.top+px*1.35,n=[0,1].map(s=>order.filter(x=>x.side===s).length),lay=[0,1].map(side=>places(W,H,{side,n:n[side],hero:side===win,top,bottom:o.bottom}));
 const seat=x=>x.side!==win?lay[x.side][x.n]:x.hero?lay[win].hero:lay[win].rest[order.filter(z=>z.side===win&&!z.hero&&z.n<x.n).length];
 ctx.save();ctx.globalAlpha=.34*span(e,0,500);ctx.fillStyle='#04101f';ctx.fillRect(0,0,W,H);ctx.restore();
 const done=span(e,over-150,over+350),star=order.at(-1),h=seat(star);
 if(done){ctx.save();ctx.translate(h.x,h.y);ctx.globalCompositeOperation='lighter';ctx.rotate(t*.25);const r=h.h*.95;for(let i=0;i<14;i++){ctx.rotate(Math.PI/7);const g=ctx.createLinearGradient(0,0,0,-r);g.addColorStop(0,'#ffd65e');g.addColorStop(1,'#ffd65e00');ctx.globalAlpha=done*(i%2?.2:.34);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-r*.12,-r);ctx.lineTo(r*.12,-r);ctx.fill()}ctx.restore();spot(ctx,h.x,h.y,h.h*(.86+.05*Math.sin(t*3)),'#ffc21f',.75*done)}
 for(const x of order){
  const c=x.c,s=seat(x),q=over?span(e,x.t,x.t+x.ms):1,color=A.palette[c.type]||'#9df6ff',photo=o.photo(c),raw=q<1&&o.cut(c),up=over?A.ease(span(e,x.n*45,x.n*45+480)):1,right=x.side===0;
  if(q>0&&!rang.has(x)){rang.add(x);if(q<1)window.Sfx?.play(x.hero?'finale-glow':'card-flip',x.hero?x.ms*.5/1000:x.ms*.45/1000,x.hero?.8:.5)}
  const born=raw?span(q,.12,.42):up,spin=span(q,.46,.94),face=raw&&q<1?Math.cos((1-A.ease(spin))*Math.PI*2):1,flash=raw?Math.sin(Math.PI*span(q,.14,.62)):0,z=raw?(.86+.14*A.ease(spin))*(1+.08*Math.sin(Math.PI*span(q,.8,1))):.7+.3*up;
  if(flash)spot(ctx,s.x,s.y,s.h*.85,color,flash*.8);
  if(born>0){ctx.save();ctx.globalAlpha=born;ctx.translate(s.x,s.y);ctx.scale((Math.abs(face)<.04?.04:Math.abs(face))*z,z);
   if(x.hero&&done){ctx.fillStyle='#ffd23c';const b=s.w*.03*done;ctx.beginPath();ctx.roundRect(-s.w/2-b,-s.h/2-b,s.w+b*2,s.h+b*2,s.w*.06);ctx.fill()}
   const pic=photo&&copy('p'+c.id,photo,s.w,s.h,dpr);if(face<0||!pic)back(ctx,s.w,s.h,color);else ctx.drawImage(pic,-s.w/2,-s.h/2,s.w,s.h);
   if(flash){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=born*.5*flash;ctx.fillStyle=color;ctx.fillRect(-s.w/2,-s.h/2,s.w,s.h)}ctx.restore()}
  if(raw&&q<.55){ // the character, on its feet, then into the picture on its card
   const k=A.ease(span(q,.04,.5)),w0=s.w*1.12,h0=s.h*.9,im=copy('c'+c.id,raw,w0,h0,dpr);if(!im)continue;const f=Math.min(w0/im.width,h0/im.height)*(1-.66*k),iw=im.width*f,ih=im.height*f,foot=s.y+s.h*.46,cy=A.lerp(foot-ih/2,s.y-s.h*.17,k),fall=o.alive(c)?0:(1-up)*1.35*(right?-1:1);
   ctx.save();ctx.globalAlpha=(o.alive(c)?up:.35+.65*up)*Math.min(1,up*3)*(1-span(q,.4,.55));
   if(!k){ctx.save();ctx.globalAlpha*=.5;ctx.fillStyle='#040914';ctx.beginPath();ctx.ellipse(s.x,foot,s.w*.4,s.h*.045,0,0,7);ctx.fill();ctx.restore()}
   ctx.translate(s.x,cy+ih/2);ctx.rotate(fall);ctx.scale(o.turned(c,right)?-1:1,1);ctx.drawImage(im,-iw/2,-ih,iw,ih);if(flash>.05){ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=flash;ctx.drawImage(im,-iw/2,-ih,iw,ih)}ctx.restore()}
  if(q>.35&&q<1){const p=span(q,.35,1);ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<(x.hero?26:9);i++){const a=i*2.399,d=s.h*(.2+.6*A.ease(p)*(.5+.5*Math.abs(Math.sin(i*12.9)))),r=s.w*.05*(1-p);ctx.globalAlpha=1-p;ctx.fillStyle=i%3?color:'#ffffff';ctx.beginPath();for(let k=0;k<8;k++){const m=k%2?r*.3:r,b=k*Math.PI/4+p*3;ctx.lineTo(s.x+Math.cos(a)*d+Math.cos(b)*m,s.y+Math.sin(a)*d+Math.sin(b)*m)}ctx.closePath();ctx.fill()}ctx.restore()}
 }
 if(done){const x0=win*W/2;ctx.save();ctx.beginPath();ctx.rect(x0,0,W/2,H);ctx.clip();ctx.globalAlpha=done;for(let i=0;i<46;i++){const v=.07+(i%7)*.012,x=x0+((Math.sin(i*73.123)*.5+.5)+.02*Math.sin(t*1.3+i))*W/2,y=((t*v+i*.173)%1)*H*1.06-H*.03;ctx.save();ctx.translate(x,y);ctx.rotate(i*1.9+t*2.4);ctx.fillStyle=['#fff1b4','#ffd23c','#75f4e1','#ff8fb0'][i%4];ctx.fillRect(-W*.0035,-W*.006,W*.007,W*.012);ctx.restore()}ctx.restore()}
 const said=over?span(e,over-100,over+350):1,mid=s=>W*(s?.75:.25);words(ctx,'冠軍誕生！',mid(win),o.top+px*.65,px*1.12,W*.44,'#ffe14d',said);words(ctx,'打得好！精彩的對戰！',mid(1-win),o.top+px*.65,px,W*.46,'#ffffff',said);
 return {seats:order.map(x=>({...seat(x),id:x.c.id,hero:x.hero,side:x.side}))}
}
return {start,draw,get plan(){return plan}}
})();
