'use strict';

window.Entrance=(()=>{
const FIRST=2200,AGAIN=550,GAP=1100,HOLD=7000,A=window.ArenaCore,seen=new Set();let on=[null,null],was=[null,null];
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function sync(ids,opening,wait=0){
 if(opening){seen.clear();was=[null,null];on=[null,null]}
 ids.forEach((id,i)=>{if(id===was[i])return;was[i]=id;if(!id)return void(on[i]=null);
  const first=!seen.has(id)&&!calm(),now=performance.now();seen.add(id);on[i]={id,first,made:now,start:opening?now+wait+i*GAP:0,call:!!opening,ms:first?FIRST:AGAIN,rang:false}})
}
const clear=()=>{on=[null,null]};
addEventListener('narrator-line',e=>{const x=e.detail==='summon'&&on.find(x=>x?.call);if(x){x.call=false;x.start=Math.max(performance.now(),x.start-(x===on[1]?GAP:0))}});
function at(i,id){const e=on[i];if(!e||e.id!==id)return null;const now=performance.now();if(!e.start)e.start=now;if(e.call&&now>=e.start){if(window.Clips?.on&&now-e.made<HOLD)return {q:-1,first:e.first};e.call=false;e.start=now}const q=(now-e.start)/e.ms;if(q>=1){on[i]=null;return null}
 if(q>=0&&!e.rang){e.rang=true;window.Sfx?.play(e.first?'summon':'switch',e.first?FIRST*.55/1000:0,e.first?.8:.5)}
 return {q,first:e.first}}
const busy=()=>on.some(e=>e&&performance.now()-e.made<HOLD+2*FIRST); // never holds the battle up for good
const span=(q,a,b)=>A.clamp((q-a)/(b-a),0,1);
function back(ctx,w,h,color){ // our own card back
 ctx.fillStyle='#14315a';ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,w*.06);ctx.fill();ctx.lineWidth=w*.05;ctx.strokeStyle='#ffd65e';ctx.stroke();
 ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?w*.13:w*.3,a=i*Math.PI/5-Math.PI/2;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill()}
function glow(ctx,x,y,r,color,a){if(a<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,a);const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.25,color);g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
function sparkles(ctx,x,y,size,color,q,n){if(q<=0||q>=1)return;ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const a=i*2.399,far=size*(.25+.75*Math.abs(Math.sin(i*12.9)))*A.ease(q)*1.25,r=size*.05*(1-q)*(.5+(i%3)*.4),X=x+Math.cos(a)*far,Y=y+Math.sin(a)*far*.9+size*.25*q*q;ctx.globalAlpha=1-q;ctx.fillStyle=i%3?color:'#ffffff';ctx.beginPath();for(let k=0;k<8;k++){const R=k%2?r*.3:r,b=k*Math.PI/4+q*3;ctx.lineTo(X+Math.cos(b)*R,Y+Math.sin(b)*R)}ctx.closePath();ctx.fill()}ctx.restore()}

function draw(ctx,e,c,photo,cut,pos,left,W,body){
 const q=e.q;if(q<0)return;const color=A.palette[c.type]||'#9df6ff',{x,y,size}=pos,ok=!!photo?.naturalWidth,h=size*1.3,w=ok?h*photo.naturalWidth/photo.naturalHeight:h*.716,cy=y-size*.68;
 if(!e.first||!ok){const k=A.ease(q);glow(ctx,x,cy,size*.9,color,.9*(1-q));body(x,y,size*(.55+.45*k),.3+.7*k,1-q);sparkles(ctx,x,cy,size*.9,color,q,14);return}
 const fly=1-(1-span(q,0,.3))**3,turns=(1-fly)*Math.PI*3,face=Math.cos(turns),X=x+(left?-1:1)*(1-fly)*W*.42,Y=cy-(1-fly)*size*.9,shine=span(q,.28,.5),out=span(q,.46,.82),gone=span(q,.52,.95);
 const stay=!cut; // the card itself is what fights
 if(stay&&q>.6){const k=span(q,.6,1);body(x,y,size,k,1-k);if(k>=1)return}
 glow(ctx,X,Y,size*(.8+.4*shine),color,.75*shine*(1-span(q,.7,1)));
 ctx.save();ctx.translate(X,Y);
 if(!gone||stay){ctx.globalAlpha=stay?1-span(q,.6,.9):1;ctx.rotate((left?-1:1)*(1-fly)*.7);const z=1+.07*Math.sin(shine*Math.PI);ctx.scale((Math.abs(face)<.04?.04:Math.abs(face))*z,z);
  if(face<0)back(ctx,w,h,color);else ctx.drawImage(photo,-w/2,-h/2,w,h);
  if(shine){ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.55*shine;ctx.fillStyle=color;ctx.fillRect(-w/2,-h/2,w,h)}}
 else{const nx=5,ny=7,iw=photo.naturalWidth/nx,ih=photo.naturalHeight/ny,k=A.ease(gone);
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const u=(i+.5)/nx-.5,v=(j+.5)/ny-.5,r=Math.abs(Math.sin((i*7+j)*91.7));ctx.save();ctx.globalAlpha=(1-gone)*.95;ctx.translate(u*w*(1+k*(1+r)),v*h*(1+k*(.6+r))+size*.3*k*k);ctx.rotate(k*(r-.5)*5);const z=(1-k*.8);ctx.scale(z,z);ctx.drawImage(photo,i*iw,j*ih,iw,ih,-w/nx/2,-h/ny/2,w/nx+.5,h/ny+.5);ctx.restore()}}
 ctx.restore();
 if(cut&&out){const k=A.ease(out),s=size*(.3+.7*k),fromY=Y-h*.17+size*.3*.6;body(A.lerp(X,x,k),A.lerp(fromY,y,k),s,Math.min(1,out*4),1-out)}
 sparkles(ctx,x,cy,size*1.1,color,stay?span(q,.45,1):span(q,.5,1),34)
}

const held=new Map();
const coin=(k,W1,H)=>Math.min(64*k,W1*.4,H*.12);
function energy(ctx,id,n,x,y,k,W1,W,H){
 const now=performance.now();let h=held.get(id);if(!h){if(held.size>40)held.clear();held.set(id,h={n,from:n,t:-1e9})}if(h.n!==n){h.from=h.n;h.n=n;h.t=now}
 const p=Math.min(1,(now-h.t)/420),many=Math.max(n,p<1?h.from:0),show=Math.min(6,many),d=coin(k,W1,H),more=n>6?d*.9:0,room=W1-d-more,gap=Math.min(d*1.08,room/Math.max(1,show-1)),wide=(Math.max(1,show)-1)*gap,x0=Math.max(d/2+4,Math.min(W-wide-d/2-more-4,x-(wide+more)/2)); // many of them overlap like coins, and never leave the picture
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 const disc=(X,z,full)=>{ctx.save();ctx.translate(X,y+d/2);ctx.scale(z,z);ctx.beginPath();ctx.arc(0,0,d/2,0,7);ctx.fillStyle=full?'#ffd23c':'rgba(5,19,36,.7)';ctx.fill();ctx.lineWidth=Math.max(2.2*k,d*.05);ctx.strokeStyle=full?'#7a4a00':'#9db4c9';if(!full)ctx.setLineDash([4*k,3*k]);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();for(const [a,b] of [[.1,-.36],[-.24,.06],[-.03,.06],[-.1,.36],[.24,-.08],[.03,-.08]])ctx.lineTo(a*d,b*d);ctx.closePath();ctx.fillStyle=full?'#3b2300':'#9db4c9';ctx.fill();ctx.restore()};
 if(!show)disc(x,1,false);
 for(let i=0;i<show;i++){const fresh=i>=h.from&&i<n,used=i>=n;const z=fresh?(p<.6?p/.6*1.45:1.45-.45*(p-.6)/.4):used?1-p:1;if(z>.02)disc(x0+i*gap,z,true)}
 if(n>6){ctx.font='bold '+d*.55+'px sans-serif';ctx.lineWidth=d*.12;ctx.strokeStyle='#071222';ctx.fillStyle='#fff';ctx.textAlign='left';ctx.strokeText('×'+n,x0+wide+d*.55,y+d/2);ctx.fillText('×'+n,x0+wide+d*.55,y+d/2)}
 ctx.restore()
}
return {sync,clear,at,busy,draw,energy,coin,FIRST}
})();
