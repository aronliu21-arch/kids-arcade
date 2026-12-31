
const Fields=(()=>{
const TAU=Math.PI*2,{sin,cos,min,max,abs,floor}=Math;
const rnd=n=>{const v=sin(n*127.1)*43758.5453;return v-floor(v)};

const sprites=new Map();
function glow(color){
 if(!sprites.has(color)){const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,color);r.addColorStop(.35,color+'88');r.addColorStop(1,color+'00');g.fillStyle=r;g.fillRect(0,0,64,64);sprites.set(color,s)}
 return sprites.get(color)
}
const spot=(c,color,x,y,rx,ry,a)=>{if(a<=.004)return;c.globalAlpha=min(1,a);c.drawImage(glow(color),x-rx,y-ry,rx*2,ry*2)};
const add=c=>{c.globalCompositeOperation='lighter'},normal=c=>{c.globalCompositeOperation='source-over'};

const U=h=>h/540;
const rays=(x,y,lean,color,n=5,a=.13)=>(c,w,h,t)=>{add(c);for(let i=0;i<n;i++){
 const k=i/(n-1)-.5,sway=.03*sin(t*.23+i*1.7),dx=(lean+k*.55+sway)*h,wide=(.035+.05*rnd(i+3))*h,g=c.createLinearGradient(x*w,y*h,x*w+dx,h*.86);
 g.addColorStop(0,color+'ff');g.addColorStop(1,color+'00');c.globalAlpha=a*(.45+.55*sin(t*.5+i*2.1)**2);c.fillStyle=g;
 c.beginPath();c.moveTo(x*w-wide*.25,y*h);c.lineTo(x*w+wide*.25,y*h);c.lineTo(x*w+dx+wide,h*.86);c.lineTo(x*w+dx-wide,h*.86);c.fill()}normal(c)};
const drift=(n,colors,{size=2,fall=.05,wind=.02,sway=.02,shape='dot',light=false,top=0,bottom=1,a=.8}={})=>(c,w,h,t)=>{const u=U(h);if(light)add(c);for(let j=0;j<n;j++){
 const k=rnd(j+.5),f=fall*(.6+.8*rnd(j+9)),v=(((rnd(j+31)+t*f)%1)+1)%1,x=(((rnd(j+77)+t*wind*(.5+k)+sway*sin(t*.8+j))%1)+1)%1,r=size*u*(.5+k),edge=min(1,v*8,(1-v)*8),X=x*w,Y=(top+(bottom-top)*v)*h,color=colors[j%colors.length];
 if(shape==='glow'){spot(c,color,X,Y,r*3,r*3,a*edge*(.55+.45*sin(t*(1.5+k*2)+j)));continue}
 c.globalAlpha=a*edge;c.fillStyle=color;
 if(shape==='leaf'){const q=t*(1+k)+j;c.save();c.translate(X,Y);c.rotate(q*.7);c.scale(1,.35+.65*abs(sin(q)));c.beginPath();c.moveTo(-r*1.6,0);c.quadraticCurveTo(0,-r*1.3,r*1.6,0);c.quadraticCurveTo(0,r*1.3,-r*1.6,0);c.fill();c.restore()}
 else if(shape==='streak'){c.fillRect(X,Y,max(1,r*.35),r*9)}
 else if(shape==='bubble'){c.strokeStyle=color;c.lineWidth=max(1,r*.22);c.beginPath();c.arc(X,Y,r,0,TAU);c.stroke();c.globalAlpha*=.8;c.beginPath();c.arc(X-r*.35,Y-r*.35,r*.24,0,TAU);c.fill()}
 else{c.beginPath();c.arc(X,Y,r,0,TAU);c.fill()}}normal(c)};
const glints=([x,y,rw,rh],n,color,{flat=.18,size=9,a=.8}={})=>(c,w,h,t)=>{add(c);const u=U(h);for(let j=0;j<n;j++){const life=t*(.35+.3*rnd(j))+rnd(j+5),step=floor(life),p=life-step,s=j*13.7+step*3.1,v=rnd(s+2),r=size*u*(.4+.9*v);
 spot(c,color,(x+rw*rnd(s))*w,(y+rh*v)*h,r*(1+p),r*flat*(1+p),a*sin(p*Math.PI))}normal(c)};
const falls=(boxes,color,{speed=.55,n=9,a=.32}={})=>(c,w,h,t)=>{add(c);c.fillStyle=color;boxes.forEach(([x,y,rw,rh],b)=>{for(let j=0;j<n;j++){const v=(rnd(j+b*17)+t*speed*(.7+.6*rnd(j+3)))%1,len=rh*(.12+.2*rnd(j+8));
 c.globalAlpha=a*sin(v*Math.PI);c.fillRect((x+rw*rnd(j*2.3+b))*w,(y+(rh-len)*v)*h,max(1,rw*w*.05),len*h)}});normal(c)};
const mist=([x,y,rw,rh],color,n=6,{a=.22,speed=.012,size=.2}={})=>(c,w,h,t)=>{for(let j=0;j<n;j++){const p=(rnd(j+x*9)+t*speed*(.6+rnd(j+4)))%1,r=size*(.7+.7*rnd(j+6))*w;
 spot(c,color,(x+rw*p)*w,(y+rh*rnd(j+2))*h,r,r*.38,a*sin(p*Math.PI))}};
const lamps=(points,color,{speed=1.3,a=.4,flicker=0}={})=>(c,w,h,t)=>{add(c);points.forEach(([x,y,r],j)=>spot(c,color,x*w,y*h,r*w,r*w,a*(.6+.4*sin(t*speed+j*2.2)+flicker*(rnd(floor(t*11)+j)-.5))));normal(c)};
const aurora=(color,color2)=>(c,w,h,t)=>{add(c);for(let j=0;j<26;j++){const k=j/26,x=(.28+.74*k+.02*sin(t*.3+j*.5))*w,y=(.27-.2*k+.035*sin(t*.42+j*.42))*h,len=h*(.17+.07*sin(t*.5+j*.9));
 spot(c,j%5?color:color2,x,y-len*.35,w*.03,len,.17+.13*sin(t*.7+j*.63))}normal(c)};
function bolt(c,w,h,x,y0,y1,seed,a,wide=2.2,color='#e8f6ff'){
 const pts=[];for(let i=0;i<=9;i++)pts.push([(x+(i%9?(rnd(seed+i)-.5)*.06:0))*w,(y0+(y1-y0)*i/9)*h]);
 const line=(p,k)=>{c.beginPath();p.forEach(q=>c.lineTo(...q));c.lineWidth=wide*k*U(h);c.stroke()};
 add(c);c.lineJoin=c.lineCap='round';c.strokeStyle=color;for(const [k,b] of [[7,.12],[3,.3],[1,1]]){c.globalAlpha=a*b;line(pts,k);if(k<7){const m=pts[4];line([m,[m[0]+(rnd(seed+20)-.5)*w*.09,m[1]+h*.05],[m[0]+(rnd(seed+21)-.5)*w*.15,m[1]+h*.11]],k*.5)}}normal(c)}
const storm=(every=6.5)=>(c,w,h,t)=>{const n=floor(t/every),p=t-n*every-1.5*rnd(n);if(p<0||p>1.1)return;const a=(1-p/1.1)**2,x=.12+.76*rnd(n+4);
 add(c);spot(c,'#8fa8ff',x*w,.12*h,w*.5,h*.4,a*.3);normal(c);bolt(c,w,h,x,-.02,.32,n*7.1,a)};
const rain=n=>(c,w,h,t)=>{const u=U(h);c.strokeStyle='#cfe2ff';c.lineWidth=max(1,.8*u);c.globalAlpha=.34;c.beginPath();for(let j=0;j<n;j++){const v=(rnd(j)+t*(1.1+.7*rnd(j+2)))%1.1,x=((rnd(j+7)-v*.07)%1+1)%1,l=(14+16*rnd(j+3))*u;c.moveTo(x*w,v*h);c.lineTo(x*w-l*.12,v*h+l)}c.stroke();
 c.globalAlpha=.3;c.beginPath();for(let j=0;j<n*.4;j++){const k=t*1.7+rnd(j+40),s=floor(k),p=k-s,x=rnd(j+s*3.1)*w,y=(.62+.37*rnd(j*2+s))*h,r=7*u*p;c.moveTo(x+r,y);c.ellipse(x,y,r,r*.3,0,0,TAU)}c.stroke()};
const flock=(kind,n,[y0,y1],color,{size=7,speed=.03}={})=>(c,w,h,t)=>{const u=U(h);c.fillStyle=color;for(let j=0;j<n;j++){
 const g=floor(j/6),dir=rnd(g+50)>.5?1:-1,v=((rnd(g+3)+t*speed*(.7+.5*rnd(g+8))+(rnd(j)-.5)*.09)%1.2+1.2)%1.2-.1,x=(dir>0?v:1-v)*w,y=(y0+(y1-y0)*rnd(g+12)+(rnd(j+5)-.5)*.07+.008*sin(t*1.4+j))*h,s=size*u*(.7+.6*rnd(j+9)),q=sin(t*(kind==='fish'?7:9)+j*1.9);
 c.globalAlpha=.85;c.save();c.translate(x,y);c.scale(dir,1);c.beginPath();
 if(kind==='fish'){c.ellipse(0,0,s,s*.48,0,0,TAU);c.moveTo(-s*.8,0);c.lineTo(-s*1.7,-s*.55+q*s*.2);c.lineTo(-s*1.7,s*.55+q*s*.2)}
 else{c.moveTo(s*.4,0);c.quadraticCurveTo(-s*.2,-s*.7*q-s*.5,-s*1.5,-s*q);c.quadraticCurveTo(-s*.5,-s*.1*q,-s*.4,s*.18);c.quadraticCurveTo(s*.1,-s*.1*q,s*1.5,-s*q);c.quadraticCurveTo(s*.6,-s*.7*q-s*.5,s*.4,0)}
 c.fill();if(kind==='fish'){c.fillStyle='#ffffff';c.beginPath();c.arc(s*.5,-s*.1,s*.15,0,TAU);c.fill();c.fillStyle=color}c.restore()}};

const FIELDS=[
 {name:'翠瀑遺跡',key:'forest',theme:'forest',matter:['leaf',['#8fd84a','#c9ec5a','#ffb7dd']],flare:[[.77,.35,.2],[.15,.1,.25]],air:[
  falls([[.738,.23,.068,.29],[.858,.235,.036,.16],[.2,.335,.036,.17],[.528,.44,.032,.1]],'#ffffff'),mist([.68,.5,.2,.06],'#e8fbff',5,{a:.3,size:.06}),mist([.17,.5,.12,.04],'#e8fbff',3,{a:.24,size:.04}),glints([.2,.56,.58,.07],26,'#ffffff'),
  rays(.24,-.02,.35,'#fff3b0'),flock('bird',6,[.06,.2],'#35507a',{size:4.5,speed:.022}),drift(22,['#9be04e','#d7f06a','#ffd0e6'],{shape:'leaf',size:3.4,fall:.05,wind:.03}),drift(16,['#fff7a8'],{shape:'glow',size:2.6,fall:-.012,wind:.008,top:.5,light:true})],was:[
  falls([[.713,.28,.055,.24],[.575,.355,.026,.1],[.655,.49,.1,.09]],'#ffffff'),mist([.6,.52,.24,.08],'#e8fbff',5,{a:.3,size:.07}),glints([.48,.58,.24,.06],16,'#ffffff'),
  rays(.24,-.02,.35,'#fff3b0'),drift(22,['#9be04e','#d7f06a','#ffd0e6'],{shape:'leaf',size:3.4,fall:.05,wind:.03}),drift(16,['#fff7a8'],{shape:'glow',size:2.6,fall:-.012,wind:.008,top:.5,light:true})]},
 {name:'珊瑚海灣',key:'sea',theme:'sea',matter:['drop',['#d8fbff','#8feaff','#ffffff']],dim:.1,flare:[[.5,.55,.3]],air:[
  glints([.12,.49,.76,.17],60,'#ffffff',{size:11}),glints([.2,.64,.6,.035],12,'#ffffff',{size:30,flat:.08,a:.5}),rays(.62,-.05,-.2,'#fffbd8',4,.07),flock('bird',10,[.06,.3],'#ffffff',{size:5.5,speed:.026}),
  mist([-.1,.06,1.1,.12],'#ffffff',4,{a:.16,size:.14,speed:.008}),drift(20,['#ffffff','#c9f7ff'],{size:1.3,fall:-.03,wind:.05,top:.45,a:.7})],was:[
  glints([.18,.45,.62,.25],60,'#ffffff',{size:11}),glints([.1,.66,.8,.1],20,'#d9ffff',{size:26,flat:.1,a:.4}),rays(.62,-.05,-.2,'#fffbd8',4,.07),
  mist([-.1,.06,1.1,.12],'#ffffff',4,{a:.16,size:.14,speed:.008}),drift(20,['#ffffff','#c9f7ff'],{size:1.3,fall:-.03,wind:.05,top:.45,a:.7})]},
 {name:'熔岩火山',key:'lava',theme:'lava',matter:['ember',['#ffd45a','#ff8a2a','#ff5a1a']],flare:[[.69,.11,.18],[.5,.6,.4]],air:[
  lamps([[.692,.115,.1],[.1,.38,.08],[.185,.42,.08],[.58,.45,.08],[.85,.38,.1],[.5,.6,.26]],'#ff7a22',{a:.34,flicker:.25}),falls([[.084,.3,.04,.14],[.158,.32,.052,.2],[.537,.41,.046,.1],[.608,.41,.02,.1],[.815,.32,.022,.18],[.857,.32,.056,.12]],'#ffe27a',{speed:.22}),
  mist([.55,-.02,.3,.1],'#5a2434',5,{a:.32,size:.12}),mist([-.1,.58,1.2,.08],'#ff9a5a',5,{a:.12}),drift(46,['#ffd06a','#ff8a3a','#ff6a2a'],{shape:'glow',size:1.7,fall:-.09,wind:.025,sway:.03,light:true}),drift(14,['#6a5560'],{size:1.5,fall:.03,wind:-.02,a:.6})],was:[
  lamps([[.755,.165,.09],[.17,.62,.09],[.58,.62,.09],[.77,.6,.08],[.5,.7,.25]],'#ff7a22',{a:.34,flicker:.25}),falls([[.11,.43,.09,.17],[.55,.51,.045,.07],[.705,.43,.085,.15],[.945,.38,.02,.14]],'#ffe27a',{speed:.22}),
  mist([.45,.0,.6,.16],'#5a2434',6,{a:.32,size:.16}),mist([-.1,.6,1.2,.08],'#ff9a5a',5,{a:.12}),drift(46,['#ffd06a','#ff8a3a','#ff6a2a'],{shape:'glow',size:1.7,fall:-.09,wind:.025,sway:.03,light:true}),drift(14,['#6a5560'],{size:1.5,fall:.03,wind:-.02,a:.6})]},
 {name:'極光冰谷',key:'ice',theme:'ice',matter:['shard',['#e6fbff','#9be8ff','#c9c4ff']],flare:[[.07,.45,.14],[.5,.58,.2],[.93,.5,.14]],air:[
  aurora('#4dffa6','#8f8cff'),lamps([[.313,.1,.09],[.06,.42,.08],[.42,.53,.05],[.58,.51,.05],[.93,.46,.09],[.03,.95,.06]],'#8fdcff',{speed:.8,a:.3}),falls([[.12,.36,.09,.15],[.82,.36,.06,.16]],'#e6fdff',{speed:.3}),glints([.18,.52,.64,.1],24,'#ffffff'),
  glints([.02,.7,.96,.26],26,'#ffffff',{flat:1,size:3.2}),drift(70,['#ffffff','#dff3ff'],{size:1.7,fall:.06,wind:.018,sway:.02}),mist([-.1,.6,1.2,.08],'#cfe4ff',5,{a:.16})],was:[
  aurora('#4dffa6','#8f8cff'),lamps([[.213,.11,.08],[.09,.5,.07],[.52,.52,.06],[.76,.5,.07],[.03,.87,.07],[.98,.85,.07]],'#8fdcff',{speed:.8,a:.3}),falls([[.845,.35,.09,.14]],'#e6fdff',{speed:.3}),
  glints([.02,.7,.96,.26],26,'#ffffff',{flat:1,size:3.2}),drift(70,['#ffffff','#dff3ff'],{size:1.7,fall:.06,wind:.018,sway:.02}),mist([-.1,.6,1.2,.08],'#cfe4ff',5,{a:.16})]},
 {name:'水晶洞窟',key:'cave',theme:'crystal',matter:['shard',['#8fe9ff','#c79bff','#ffb3e2']],flare:[[.05,.35,.16],[.27,.4,.14],[.72,.45,.14],[.86,.4,.16]],air:[
  rays(.5,-.05,.05,'#d9d0ff',5,.1),lamps([[.04,.36,.13],[.16,.36,.1],[.26,.5,.09],[.42,.44,.08],[.5,.38,.08],[.72,.5,.09],[.83,.45,.12]],'#7fd8ff',{speed:.7,a:.24}),lamps([[.1,.42,.1],[.31,.36,.1],[.6,.45,.08],[.87,.55,.1]],'#d58aff',{speed:.9,a:.24}),
  glints([.33,.52,.36,.12],34,'#ffffff',{size:10}),drift(34,['#bfefff','#e3c2ff','#ffc8ea'],{shape:'glow',size:1.6,fall:-.02,wind:.006,light:true}),mist([-.1,.55,1.2,.08],'#8a90ff',5,{a:.16})]},
 {name:'海底競技場',key:'deep',dim:.1,theme:'underwater',matter:['bubble',['#ffffff','#c8fbff']],flare:[[.5,.2,.35]],air:[
  rays(.42,-.05,.1,'#e4ffff',7,.16),glints([0,.62,1,.36],30,'#fffde0',{size:34,flat:.16,a:.3}),flock('fish',12,[.12,.5],'#ffb03a'),flock('fish',12,[.1,.42],'#ff6f91',{size:6,speed:.024}),flock('fish',18,[.06,.36],'#2f7fc0',{size:4.5,speed:.018}),
  drift(34,['#ffffff'],{shape:'bubble',size:3.6,fall:-.07,wind:.004,a:.7}),mist([-.1,.3,1.2,.2],'#4fc4f0',5,{a:.14})]},
 {name:'雷雨競技場',key:'storm',theme:'thunder',strike:true,matter:['spark',['#ffe45e','#8fe3ff','#ffffff']],flare:[[.058,.21,.13],[.335,.26,.1],[.665,.26,.1],[.942,.21,.13]],air:[
  storm(),mist([-.1,.0,1.2,.16],'#1c2454',7,{a:.4,size:.2,speed:.02}),lamps([[.058,.21,.08],[.335,.26,.06]],'#ffe25a',{speed:2.1,a:.6,flicker:.12}),lamps([[.665,.26,.06],[.942,.21,.08]],'#7fd8ff',{speed:2.4,a:.6,flicker:.12}),lamps([[.235,.7,.2]],'#ffe25a',{a:.14}),lamps([[.765,.7,.2]],'#6fdcff',{a:.14}),rain(170)]},
 {name:'月夜幽森',key:'haunt',theme:'haunted',matter:['spark',['#7dffcf','#c79bff','#ffd27a']],flare:[[.396,.1,.16],[.447,.62,.08],[.28,.85,.1]],air:[
  lamps([[.396,.1,.16]],'#fff0b8',{speed:.4,a:.4}),lamps([[.59,.42,.1],[.447,.62,.05]],'#ffb84a',{speed:1.1,a:.38,flicker:.2}),lamps([[.02,.86,.06],[.2,.93,.05],[.448,.73,.04],[.88,.86,.07]],'#4affd8',{speed:.9,a:.34}),lamps([[.28,.86,.07],[.62,.79,.03],[.9,.62,.05]],'#c57aff',{speed:.8,a:.34}),
  mist([-.1,.5,1.2,.16],'#a7a0ff',8,{a:.26,speed:.014}),mist([-.1,.8,1.2,.14],'#7a9fd8',6,{a:.18}),flock('bat',9,[.05,.3],'#120d2c',{size:9,speed:.035}),drift(28,['#d6ff8a','#8affd0'],{shape:'glow',size:1.9,fall:-.015,wind:.01,sway:.04,top:.4,light:true})]},
 {name:'天空浮島',key:'sky',dim:.15,theme:'floating',matter:['leaf',['#9be04e','#ffb7dd','#ffffff']],flare:[[.5,.1,.4]],air:[
  falls([[.147,.28,.028,.2],[.526,.22,.022,.42],[.882,.2,.032,.36]],'#bfe9ff',{speed:.6,a:.5}),mist([-.15,.02,1.3,.2],'#ffffff',6,{a:.3,size:.13,speed:.012}),mist([-.15,.5,1.3,.1],'#ffffff',7,{a:.34,size:.16,speed:.016}),
  rays(.2,-.05,.4,'#fff6c8',5,.12),flock('bird',12,[.08,.42],'#35507a',{size:6,speed:.028}),drift(26,['#ffb7dd','#ffffff','#c8f06a'],{shape:'leaf',size:3,fall:.04,wind:.05})]},
 {name:'冠軍殿堂',key:'champ',dim:.17,theme:'stadium',matter:['paper',['#ffd84a','#ff6f8f','#5ac8ff','#7ae08a','#ffffff']],flare:[[.5,.33,.14],[.015,.1,.16],[.985,.1,.16]],air:[
  rays(.0,.06,.75,'#fff3c8',3,.16),rays(1,.06,-.75,'#fff3c8',3,.16),lamps([[.015,.1,.09],[.985,.1,.09]],'#fff6d8',{speed:.5,a:.5}),lamps([[.5,.33,.07]],'#ffe27a',{speed:1.2,a:.34}),glints([0,.25,1,.18],14,'#ffffff',{flat:1,size:7,a:.9}),
  drift(30,['#ffd84a','#ff6f8f','#5ac8ff','#ffffff'],{shape:'leaf',size:2.6,fall:.06,wind:.012,sway:.03})]},
 {name:'星光體育場',key:'stadium',at:[.187,.768],dim:.12,theme:'stadium',matter:['paper',['#ffd84a','#ff6f8f','#5ac8ff','#c79bff','#ffffff']],flare:[[.095,.07,.14],[.3,.17,.1],[.7,.17,.1],[.905,.07,.14]],air:[
  rays(.095,.08,.5,'#a8e4ff',3,.1),rays(.905,.08,-.5,'#a8e4ff',3,.1),lamps([[.095,.075,.08],[.905,.075,.08]],'#7fd8ff',{speed:.5,a:.4}),lamps([[.303,.172,.05],[.7,.172,.05]],'#ffc070',{speed:.6,a:.4}),
  glints([0,.31,.32,.25],16,'#ffffff',{flat:1,size:4,a:.8}),glints([.68,.31,.32,.25],16,'#ffffff',{flat:1,size:4,a:.8}),glints([.3,.46,.4,.1],10,'#ffffff',{flat:1,size:4,a:.8}),drift(22,['#ffd84a','#ff6f8f','#5ac8ff','#ffffff'],{shape:'leaf',size:2.4,fall:.05,wind:.01,sway:.03})]}
];

const atlas=new Image();atlas.src='data:,';
const pictures=new Map();
const small=FIELDS.map(f=>{const im=new Image();im.src='fields/small-'+f.key+'.webp';return im});
function picture(i){
 const key=FIELDS[i].key;
 if(!pictures.has(key)){const im=new Image();im.src='fields/'+key+'.webp';im.decode().then(()=>{im.ready=true}).catch(()=>{im.failed=true});pictures.set(key,im);if(pictures.size>2)pictures.delete(pictures.keys().next().value)}
 return pictures.get(key)
}

const $=x=>document.getElementById(x),pick=$('fieldPick'),mode=$('fieldMode'),deck=$('fieldDeck'),art=$('fieldArt');
let id=0,blow=null;
function choose(n){id=n;blow=null;if(art.value==='new')picture(n);Array.from(deck.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===id)));try{localStorage.setItem('fields25',JSON.stringify([pick.value,mode.value,id,art.value]))}catch{}}
const count=()=>art.value==='new'?FIELDS.length:4;
function random(){if(pick.value==='random')choose((id+1+floor(Math.random()*(count()-1)))%count())}
FIELDS.forEach((f,i)=>{const b=document.createElement('button');b.textContent=f.name;b.style.setProperty('--pic','url(fields/small-'+f.key+'.webp)');b.onclick=()=>{pick.value='fixed';if(i>=4)art.value='new';choose(i)};deck.append(b)});
try{const [p,m,n,a]=JSON.parse(localStorage.getItem('fields25'));if(['random','fixed'].includes(p)&&['auto','world','desk'].includes(m)&&FIELDS[n]){pick.value=p;mode.value=m;id=n;if(a==='old')art.value=a}}catch{}
choose(min(id,count()-1));pick.onchange=()=>pick.value==='random'?random():choose(id);mode.onchange=()=>choose(id);art.onchange=()=>choose(min(id,count()-1));
function world(source,selecting,attack){return !!(atlas.naturalWidth||picture(id).ready)&&!selecting&&(!source||mode.value==='world'||(mode.value==='auto'&&attack))}

function hit(color,x,y,power=50){blow={at:performance.now(),color:/^#[0-9a-f]{6}$/i.test(color)?color:'#ffffff',x,y,power:min(1.6,.6+power/160),seed:Math.random()*999}}
function react(c,f,w,h){
 if(!blow)return;const p=(performance.now()-blow.at)/1500;if(p>=1){blow=null;return}
 const {x,y,color,power,seed}=blow,fade=(1-p)**2,u=U(h);add(c);
 spot(c,color,x*w,y*h,w*.55*power,h*.6*power,.34*fade);for(const [a,b,r] of f.flare)spot(c,color,a*w,b*h,r*w*1.3,r*w*1.3,.55*fade);normal(c);
 if(f.strike)bolt(c,w,h,x,-.02,y-.12,seed,(1-p)**2,3);
 const [shape,colors]=f.matter,s=p*1.5,n=floor(34*power);
 for(let j=0;j<n;j++){const q=seed+j*1.7,side=rnd(q)-.5,up=.55+.75*rnd(q+1),drag=shape==='leaf'||shape==='bubble'?.35:1,X=(x+side*(.16+.6*s*power))*w,Y=(y+(shape==='bubble'?-up*s*.6:(-up*s+.95*drag*s*s)*.62))*h,r=(2+4*rnd(q+2))*u;
  c.globalAlpha=min(1,(1-p)*2.2);c.fillStyle=c.strokeStyle=colors[j%colors.length];
  if(shape==='ember'||shape==='spark'){add(c);spot(c,colors[j%colors.length],X,Y,r*2.6,r*2.6,(1-p)*1.4);normal(c);continue}
  if(shape==='bubble'){c.lineWidth=max(1,r*.25);c.beginPath();c.arc(X,Y,r,0,TAU);c.stroke();continue}
  c.save();c.translate(X,Y);c.rotate(q+s*(4+6*rnd(q+3))*(side>0?1:-1));c.beginPath();
  if(shape==='leaf'){c.moveTo(-r*1.7,0);c.quadraticCurveTo(0,-r*1.3,r*1.7,0);c.quadraticCurveTo(0,r*1.3,-r*1.7,0)}
  else if(shape==='shard'){c.moveTo(0,-r*1.9);c.lineTo(r*.75,0);c.lineTo(0,r*1.3);c.lineTo(-r*.75,0)}
  else if(shape==='paper')c.rect(-r,-r*.5,r*2,r);
  else c.ellipse(0,0,r*.7,r,0,0,TAU);
  c.fill();c.restore()}
}
function paint(c,w,h,t,i=id){
 const f=FIELDS[i],big=art.value==='new'?picture(i):null;c.save();
 if(big?.ready)c.drawImage(big,0,0,w,h);
 else if(big&&small[i].naturalWidth)c.drawImage(small[i],0,0,w,h);
 else if(i<4&&atlas.naturalWidth){const sw=atlas.naturalWidth/2,sh=atlas.naturalHeight/2;c.drawImage(atlas,i%2*sw+3,floor(i/2)*sh+3,sw-6,sh-6,0,0,w,h)}
 const alpha=c.globalAlpha;
 if(alpha===1){for(const a of !big&&f.was||f.air)a(c,w,h,t);react(c,f,w,h)}
 c.globalAlpha=alpha*(f.dim||0);c.fillStyle='#0a1c3c';c.fillRect(0,0,w,h);c.globalAlpha=alpha;const shade=c.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#03132955');shade.addColorStop(.3,'#03132900');shade.addColorStop(.8,'#05122b00');shade.addColorStop(1,'#05122b90');c.fillStyle=shade;c.fillRect(0,0,w,h);
 c.restore()}
return {paint,world,random,choose,hit,FIELDS,get name(){return FIELDS[id].name},get theme(){return FIELDS[id].theme},get at(){return FIELDS[id].at||[.18,.8]},get id(){return id},atlas}
})();
