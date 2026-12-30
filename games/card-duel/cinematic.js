function cinematic(c,a,b,t,kind,style,seed,R){
const pi=Math.PI,cl=x=>Math.min(1,Math.max(0,x)),sin=Math.sin,cos=Math.cos,r=i=>Math.abs(sin(i*73.18+seed)*43758.5453)%1;
let D=Math.hypot(b.x-a.x,b.y-a.y),u=cl((t-.28)/.29),L=D*u,fire=kind==='火',wind=kind==='風'||style==='vortex'&&!fire&&kind!=='水',water=kind==='水',electric=kind==='雷',color=fire?'#ff6219':wind?'#78ffcf':water?'#00baff':electric?'#ffda31':ArenaCore.palette[kind]||'#b9eeff';
function path(fn,col,w,alpha=1){c.globalAlpha=cl(alpha);c.strokeStyle=col;c.lineWidth=w;c.beginPath();fn();c.stroke()}
function ball(x,y,s,col,alpha){if(s<=0)return;c.globalAlpha=cl(alpha);let g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2)}
c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));c.globalCompositeOperation='lighter';c.lineCap='round';
if(t<.36){let q=cl(t/.28);ball(0,0,R*(.1+.7*q),color,.8);ball(0,0,R*q*.3,'#ffffff',.9);for(let i=0;i<35;i++){let h=i*2.4+t*8,d=R*((r(i)+1-t*3)%1);path(()=>{c.moveTo(cos(h)*d,sin(h)*d);c.lineTo(cos(h)*d*.72,sin(h)*d*.72)},color,2,q)}}
if(t>.28&&t<.78){let fade=cl((.78-t)*6),start=cl((t-.58)*5);
if(fire){for(let i=0;i<96;i++){let f=(r(i)+t*3)%1;if(f<start)continue;let x=f*L,y=(r(i+200)-.5)*R*(.22+f*.78)-R*f*.12+sin(t*37+i)*9,s=R*(.08+r(i+40)*.24);ball(x,y,s,'#ff3605',fade*.65);ball(x,y,s*.52,'#ffb00a',fade*.9);path(()=>{c.moveTo(x,y);c.quadraticCurveTo(x-s,y-s*.1,x-s*1.4,y-s*.7)},'#ff6812',2,fade*.6)}}
else if(wind){for(let i=0;i<16;i++){let x=L*(.4+.6*r(i)),y=(r(i+98)-.5)*R*.45;path(()=>c.ellipse(x,y,R*(.2+r(i)*.68),R*(.12+r(i)*.25),-.35,t*29+i,t*29+i+4.5),i%3?color:'#ffffff',1+i%4,fade*.72)}for(let i=0;i<32;i++){let f=(t*2+r(i))%1;c.save();c.translate(f*L,cos(f*8+t*20+i)*R*.65);c.rotate(t*21+i);c.fillStyle=i%2?'#92db39':'#c4ff89';c.globalAlpha=fade;c.beginPath();c.ellipse(0,0,8,2.3,0,0,pi*2);c.fill();c.restore()}}
else if(electric){for(let i=0;i<5;i++){let pts=Array.from({length:19},(_,j)=>[j*L/18,sin(pi*j/18)*(r(j+i*20+Math.floor(t*55))-.5)*R]);for(let w of [12,4,1.5])path(()=>pts.forEach(([x,y])=>c.lineTo(x,y)),w>2?color:'#ffffff',w,fade*(w>5?.13:.9))}}
else if(style==='slash'){for(let i=0;i<4;i++)path(()=>c.ellipse(L,0,R*.68,R*.23,-.8+i*.39,-2.4,1.6),'#fffacc',3+i,fade)}
else{for(let j=0;j<12;j++)path(()=>{for(let i=0;i<=50;i++){let f=start+(1-start)*i/50;c.lineTo(f*L,sin(f*12-t*38+j*.53)*R*(.04+.14*f))}},j%4?color:'#eefaff',j%4?6:2,fade*.5);
for(let j=0;j<55;j++){let f=(r(j)+t*4)%1;if(f<start)continue;let y=(r(j+87)-.5)*R*.62;ball(L*f,y,5+r(j)*12,color,fade*.78);if(water)path(()=>c.arc(L*f,y,r(j)*6+2,0,pi*2),'#c7ffff',1.3,fade*.85)}}
ball(L,0,R*.48,color,fade);ball(L,0,R*.22,'#ffffff',fade)}
if(t>.56){let q=cl((t-.56)/.43),f=1-q;ball(D,0,R*(1.3-q*.5),color,f);ball(D,0,R*.64,'#ffffff',f*f);for(let i=0;i<68;i++){let h=i*2.4,d=R*(.12+q*(.6+r(i)*1.25)),x=D+cos(h)*d,y=sin(h)*d+q*q*R*.38;path(()=>{c.moveTo(x,y);c.lineTo(x-cos(h)*R*.18*f,y-sin(h)*R*.18*f)},i%3?color:'#ffffff',1+r(i+2)*4,f);if(fire)ball(x,y,12,'#ff5006',f);if(water)ball(x,y,9,'#4ddfff',f)}for(let j=0;j<2;j++)path(()=>c.ellipse(D,0,R*(.15+q*1.24)*(1-j*.3),R*(.1+q*.85),-.5,0,pi*2),'#ffffff',2+4*f,f)}
c.restore()}

function typeStrike(c,a,b,t,k,style,seed,R){
if(['火','水','雷','風'].includes(k))return cinematic(c,a,b,t,k,style,seed,R);
const A=ArenaCore,pi=Math.PI,s=Math.sin,h=Math.cos,cl=v=>Math.min(1,Math.max(0,v)),u=cl((t-.24)/.33),D=Math.hypot(b.x-a.x,b.y-a.y),x=D*u,C=A.palette[k]||'#fff';
A.attackEffect(c,a,b,t,style,C,seed,R*.8);
if(t<.16||t>.96||style==='heal'||style==='shield')return;
c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));c.lineCap='round';c.globalAlpha=cl((t-.16)*9)*cl((.96-t)*4);c.shadowColor=C;c.shadowBlur=9;
function line(pts,w=3,col=C){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let p of pts)c.lineTo(...p);c.stroke()}
function shape(X,Y,r,n,rot,col=C,ratio=.48){c.fillStyle=col;c.beginPath();for(let i=0;i<n*2;i++){let d=i%2?r*ratio:r,z=rot+pi*i/n;c.lineTo(X+d*h(z),Y+d*s(z))}c.closePath();c.fill()}
function ring(X,Y,r,q,rot,col=C){c.strokeStyle=col;c.lineWidth=2.6;c.beginPath();c.ellipse(X,Y,r,q,rot,0,pi*2);c.stroke()}
for(let j=0;j<12;j++){
let f=(t*2+j/12)%1,X=x*f,z=f*11+t*24,Y=R*.25*s(z),v=j*2.4+t*3,r=R*(.2+.6*cl((t-.52)*3)),P=x+r*h(v),Q=r*s(v);
switch(k){
case '草':line([[X,Y],[X+16,Y-12],[X+25,Y-14]],5);shape(X,Y,14,2,z,'#aff96b',.4);break;
case '冰':shape(X,Y,21,2,-.32,'#9deaff',.32);line([[X-10,Y+3],[X+15,Y-5]],2,'#fff');break;
case '超':ring(X,0,10+f*R*.4,6+f*R*.24,z*.24);break;
case '鬥':line([[P,Q],[P-32*h(v),Q-32*s(v)]],7,'#ff8742');if(j===0)shape(x,0,R*.4,11,t,'#fff2b0');break;
case '毒':ring(X,Y+R*.13*h(j),6+j,6+j,z);shape(X,Y,5,6,z,'#d5ff81',.9);break;
case '地':{let y=R*.35,top=y-R*(.25+.55*Math.abs(s(j*8)));shape(X,y,16,5,z,'#9a6036',.9);line([[X-10,y],[X,top],[X+12,y]],7,'#f3ab61');break}
case '岩':shape(X,Y-45*s(f*pi),13+j%4*4,5,z,'#a08068',.83);line([[X-8,Y-45*s(f*pi)],[X,Y-45*s(f*pi)-8]],3,'#ffe2bf');break;
case '蟲':line([[0,0],[P,Q],[x+r*h(v+.52),r*s(v+.52)]],1.6,'#deff9b');if(j%3===0)ring(x,0,r*(j+1)/12,r*(j+1)/12,0);break;
case '幽靈':shape(X,Y,15,7,z,'#563882',.85);for(let d of [-4,4])shape(X+d,Y,3,2,1.6,'#fff');break;
case '龍':{let y=R*.33*s(z);shape(X,y,10+f*15,5,z,'#ffe16e',.7);shape(X,-y,10+f*10,4,z,'#9672ff');break}
case '惡':shape(x,0,R*.32,12,0,'#130f25',1);line([[P,Q],[x+r*.43*h(v+.8),r*.43*s(v+.8)]],4,'#925af4');break;
case '鋼':shape(X,Y,25,4,z,'#dffaff',.22);shape(X,Y,7,6,z,'#567b9a',1);break;
case '妖精':shape(P,Q,11+j%4*5,4,v,'#ffbcf0',.28);shape(P,Q,5,4,v,'#fff');break;
case '無色':line([[X-48,Y*.66],[X,Y*.66]],2,'#ffffff');if(j===0)ring(x,0,R*.32,R*.32,0);break;
}}
c.restore()}
