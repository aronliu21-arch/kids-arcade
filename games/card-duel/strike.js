'use strict';

window.Strike=(()=>{
const HIT=.56,RELEASE=-.55,FALL=.9;
const KIND={火:0,水:1,雷:2,冰:3,草:4,超:5,鬥:6,地:7,岩:8,毒:9,龍:10,惡:11,鋼:12,妖精:13,風:14,蟲:15,幽靈:16,無色:17,無:17,療:18};
const SHAPE={beam:0,projectile:1,shock:2,slash:3,lightning:4,wave:5,ice:6,meteor:7,vortex:8,cloud:9,heal:10,shield:11};
const COLOR=[['#8c0d02','#ff5a0a','#ffe27a'],['#04308f','#119df5','#d3fbff'],['#7a4a00','#ffc814','#fffbe0'],['#1c5fa8','#7fdcff','#ffffff'],['#0c5a1c','#4fd24a','#eaffa0'],['#4a1190','#c04cff','#ffd8ff'],['#7d2606','#ff7a2a','#fff0c0'],['#4d2b10','#c98a4a','#ffe3ae'],['#3e3630','#a89684','#f4e6d2'],['#4a1466','#a9cf2a','#f2ffa8'],['#33129c','#8f5bff','#ffd76a'],['#12061f','#6a35c8','#e0b8ff'],['#33465c','#a9c4dc','#ffffff'],['#a32673','#ff8fd0','#fff4fb'],['#12706c','#7ff0dc','#ffffff'],['#3c5e06','#a8e02a','#fbffc0'],['#1b0b40','#7a4fe0','#a8fff0'],['#6b7787','#dfe9f2','#ffffff'],['#0a7a58','#5cffc0','#f4fff8']];
const DEBRIS=['ember','drop','spark','shard','leaf','mote','spark','rock','rock','drop','ember','mote','shard','star','streak','mote','mote','streak','star'];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)};
const FRAG=`precision highp float;
uniform vec2 res,A,B;uniform float R,tau,tm,seed,pw,dmg;uniform int kind,shape;uniform vec3 c0,c1,c2;
#define S smoothstep
float h1(float n){return fract(sin(n*91.345+seed*.37)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h22(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
vec3 voro(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=h22(n+g);float d=length(g+o-f);if(d<a){b=a;a=d;id=h2(n+g);}else if(d<b)b=d;}return vec3(a,b-a,id);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float star(vec2 p,float r,float n){float a=atan(p.y,p.x),d=length(p);return S(r,r*.2,d*(1.+.9*abs(sin(a*n*.5))));}

float mat(vec2 q,float t){
 if(kind==0){q.x-=t*2.6;vec2 w=vec2(fbm(q*1.7),fbm(q*1.7+7.3));return S(.22,.78,fbm(q*2.3+w*1.9));}
 if(kind==1){float f=fbm(q*vec2(1.6,3.2)-vec2(t*4.,0.));float r=1.-abs(2.*fbm(q*vec2(2.2,5.)-vec2(t*5.5,f*2.))-1.);return .35+.35*f+.75*pow(r,6.);}
 if(kind==2){float k=floor(tm*26.);float r=1.-abs(2.*vn(q*2.6+vec2(k*1.7,k))-1.),r2=1.-abs(2.*vn(q*5.5-vec2(k,k*2.3))-1.);return .22+pow(r,14.)*1.1+pow(r2,18.)*.7;}
 if(kind==3){vec3 v=voro(q*3.2-vec2(t*2.,0.));return .3+.4*v.z+.8*S(.09,.0,v.y);}
 if(kind==4){vec2 p=q*3.6-vec2(t*3.4,0.),g=floor(p),f=fract(p)-.5-(h22(g)-.5)*.42;f=rot(h2(g)*6.28+t*3.)*f;float leaf=S(1.,.75,length(f*vec2(2.7,6.6)*(.8+.6*h2(g+9.))))*step(.18,h2(g+4.));float vine=pow(1.-abs(sin(q.x*3.-t*4.+fbm(q*2.)*4.+q.y*5.)),7.);return .18+leaf*.95+vine*.65;}
 if(kind==5){float w=fbm(q*1.4+t*.4);return .28+.6*pow(.5+.5*sin(length(q*vec2(1.,1.4)+w*.7)*17.-t*15.),3.)+.2*w;}
 if(kind==6){float s1=vn(vec2(q.x*1.1-t*9.,q.y*13.)),s2=vn(vec2(q.x*.6-t*14.,q.y*27.));return .15+pow(s1,2.)*.8+pow(s2,4.)*.8;}
 if(kind==7){vec3 v=voro(q*3.4-vec2(t*2.2,0.));return .16+.45*fbm(q*3.-vec2(t*2.,0.))+.35*v.z*S(.02,.14,v.y)+.25*fbm(q*9.);}
 if(kind==8){vec3 v=voro(q*2.5-vec2(t*2.2,0.));return (.2+.65*v.z)*S(.0,.12,v.y)+.18*fbm(q*8.);}
 if(kind==9){vec2 p=q*3.4-vec2(t*2.4,-t*.8),g=floor(p),f=fract(p)-.5-(h22(g)-.5)*.5;float r=.13+.22*h2(g+3.),d=length(f);return .22+.35*fbm(q*2.4-t)+S(.05,.0,abs(d-r))*.7+S(r,.0,d)*.2;}
 if(kind==10){vec2 p=q-vec2(t*3.,0.);float w=fbm(p*2.);return .2+.4*w+.75*pow(.5+.5*sin(q.x*7.-t*20.+w*5.+q.y*4.),6.)+.35*pow(.5+.5*sin(q.x*7.-t*20.-w*5.-q.y*9.+3.1),8.);}
 if(kind==11){vec2 p=q-vec2(t*1.6,0.),w=vec2(fbm(p*1.4),fbm(p*1.4+4.));float n=fbm(p*2.+w*2.2);return .3+S(.2,.8,n)*.7+.35*pow(1.-abs(2.*n-1.),10.);}
 if(kind==12){float s=vn(vec2(q.x*.9-t*8.,q.y*22.));vec3 v=voro(q*vec2(2.,5.)-vec2(t*5.,0.));return .2+pow(s,5.)*1.1+S(.05,.0,v.y)*.55;}
 if(kind==13){vec2 p=q*3.-vec2(t*2.2,0.),g=floor(p),f=fract(p)-.5;f=rot(h2(g)*3.+t)*f;return .22+.25*fbm(q*2.-t)+star(f,.62,4.)*(.4+.8*abs(sin(t*6.+h2(g)*20.)));}
 if(kind==14){float w=fbm(q*1.8-vec2(t*2.,0.));return .1+.85*pow(.5+.5*sin(q.y*13.+q.x*4.+w*5.-t*18.),4.)+.15*w;}
 if(kind==15){vec2 p=q*6.-vec2(t*7.,sin(q.x*4.+t*9.)*.8),g=floor(p),f=fract(p)-.5-(h22(g)-.5)*.6*sin(t*11.+h2(g)*20.);vec3 v=voro(q*4.5);return .1+S(.24,.05,length(f*vec2(1.,1.5)))+S(.06,.0,v.y)*.45;}
 if(kind==16){vec2 p=q*vec2(1.1,.8)-vec2(t*1.4,t*.9),w=vec2(fbm(p*2.),fbm(p*2.+9.));float n=fbm(p*1.7+w*2.6);return .2+S(.25,.75,n)*.75+.4*pow(1.-abs(2.*n-1.),8.);}
 if(kind==18){vec2 p=q*3.4+vec2(0.,-t*2.4),g=floor(p),f=abs(fract(p)-.5);float c=max(S(.1,.06,f.x)*S(.3,.26,f.y),S(.1,.06,f.y)*S(.3,.26,f.x));return .2+c*step(.45,h2(g))*.95+.2*fbm(q*2.);}
 return .3+.7*pow(vn(vec2(q.x*1.3-t*8.,q.y*7.)),2.);
}
float smoky(){return kind==11||kind==16?1.:kind==7||kind==8?.8:kind==9?.55:0.;}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float boltAt(vec2 p,vec2 a,vec2 b,float s){vec2 d=b-a;float L=length(d);d/=L;vec2 n=vec2(-d.y,d.x);float x=dot(p-a,d),k=floor(tm*22.)+s*7.;if(x<0.||x>L)return 0.;float o=((vn(vec2(x*3.2,k))-.5)*.62+(vn(vec2(x*11.,k+3.))-.5)*.2)*S(0.,.35,x)*S(0.,.25,L-x),y=abs(dot(p-a,n)-o);return .02/(y+.012)+.05*S(.35,0.,y);}

float body(float d,float r,vec2 q,float t){float m=mat(q,t);return S(r,r*.25,d-(m-.5)*r*.7)*(.45+.95*m);}
void main(){
 vec2 px=gl_FragCoord.xy;vec2 dir=normalize(B-A);vec2 up=vec2(-dir.y,dir.x);if(up.y<0.)up=-up;
 vec2 p=vec2(dot(px-A,dir),dot(px-A,up))/R;float D=length(B-A)/R;vec2 b=p-vec2(D,0.);
 float t=tau,i=max(t,0.),before=step(t,0.),u=clamp((t+.55)/.55,0.,1.);u=u*u*(1.6-.6*u);
 float c=S(-1.75,-.6,t)*(1.-S(-.55,-.3,t)),P=D*u,e=0.,mark=0.,W=.17+.13*pw,g=-.72;
 float ground=S(.0,.05,.0);
 
 if(c>0.){float d=length(p),r=(.12+.52*c)*(1.+.05*sin(tm*40.));
  e+=body(d,r,p*1.6,tm*.6)*c*1.15+S(r*.55,0.,d)*c;
  float rays=pow(vn(p/(d+.001)*4.3+vec2(seed,d*2.2+tm*7.)),5.)*S(1.75,.35,d)*S(.1,.4,d);e+=rays*2.2*c;
  float rr=1.5*(1.-fract(tm*1.6+.2));e+=S(.05,0.,abs(d-rr))*c*.55*S(1.5,.4,rr);
  e+=S(.07,0.,abs(length(vec2(p.x,(p.y-g)*3.2))-.85*c))*.6*c;}
 
 float fly=S(-.57,-.5,t);
 if(shape==0){float gone=S(.42,.62,i),w=W*(1.+.12*sin(tm*47.))*(1.-gone)*mix(.55,1.,S(0.,D*.8,p.x));float y=p.y;
  if(kind==10)y+=.1*sin(p.x*5.-tm*22.);if(kind==14)y+=.16*sin(p.x*3.-tm*14.);
  if(p.x>-.1&&p.x<P+.3&&fly>0.&&gone<1.){float d=abs(y);float m=mat(vec2(p.x,y*1.5),tm);e+=(S(w*1.9,w*.2,d-(m-.5)*w)*(.35+.9*m)+S(w*.5,0.,d)*1.15)*S(-.1,.12,p.x)*S(.3,-.05,p.x-P+d*.9);
   if(kind==10)e+=S(.06,0.,abs(abs(p.y)-abs(w*2.1*sin(p.x*4.-tm*18.))))*.8;
   if(kind==2)e+=boltAt(p,vec2(0.),vec2(P,0.),1.)+boltAt(p,vec2(0.),vec2(P,0.),2.);}
  e+=body(length(p-vec2(P,0.)),W*2.1,p-vec2(P,0.),tm)*fly*(1.-gone)*.9;}
 else if(shape==1){float arc=.42*sin(3.1416*u)*(.6+.6*h1(3.));for(int j=0;j<3;j++){float k=float(j),uu=clamp(u*(1.+.16*k)-.16*k,0.,1.);vec2 o=vec2(D*uu,sin(3.1416*uu)*(arc+(k-1.)*.3*h1(k+5.)));vec2 q=p-o;float r=(k<.5?1.:.55)*W*2.;
   e+=(body(length(q),r,q*2.,tm)+S(r*.5,0.,length(q)))*fly*before;
   float tr=S(-1.5,0.,q.x)*S(.05,-.05,q.x);if(tr>0.)e+=tr*S(r*.95*(1.+q.x*.5),0.,abs(q.y+q.x*.12))*mat(q*1.5,tm)*fly*before;}}
 else if(shape==2){float d=length(vec2(p.x,(p.y-g)*2.3)),a=S(D+1.9,D+.6,p.x);for(int j=0;j<3;j++){float rr=(D+.5)*clamp((t+.55)/.6-float(j)*.17,0.,1.6);if(rr>.05)e+=S(.2,0.,abs(d-rr))*(.4+mat(vec2(d,p.y),tm))*a*S(.75,.3,i)*(1.-.22*float(j));}
  float wall=S(.42,0.,abs(p.x-P))*S(1.1,-.6,p.y+.2)*step(g,p.y);e+=wall*mat(vec2(p.y*1.4,p.x*2.),tm)*1.1*fly*S(.35,.0,i);}
 else if(shape==3){for(int j=0;j<3;j++){float k=float(j),s=t+.12-k*.1;if(s>0.&&s<.62){vec2 q=rot(-.75+k*.72+h1(1.)*.4)*b;q.y+=.75;float d=length(q),an=atan(q.x,q.y),f=S(0.,.13,s);float edge=S(-1.25,-1.,an)*S(-1.2+2.7*f,-1.5+2.7*f,an);float th=.17*cos(clamp(an,-1.5,1.5));e+=S(th,0.,abs(d-.82))*edge*(.75+mat(q*2.,tm)*.8)*S(.62,.2,s)*1.5;}}
  float w=S(.5,0.,abs(p.y+.12))*S(P-1.7,P,p.x)*S(P+.08,P,p.x);e+=w*mat(vec2(p.x*.6,p.y*2.),tm*1.6)*fly*before*.9;}
 else if(shape==4){float on=S(-.3,-.24,t)*S(.5,.3,i);for(int j=0;j<3;j++){float k=float(j);float hot=step(.25,h1(floor(tm*15.)+k*9.));e+=boltAt(b,vec2((k-1.)*.9+h1(k)*.4,3.2),vec2((k-1.)*.1,-.3),k)*on*mix(.35,1.,hot);}
  e+=(boltAt(p,vec2(0.),vec2(max(P,.05),0.),5.)+boltAt(p,vec2(0.),vec2(max(P,.05),0.),6.)*.7)*fly*S(.25,.1,i);
  if(kind!=2)e+=S(.42,0.,abs(b.x))*mat(b.yx,tm)*on*.7;}
 else if(shape==5){float hgt=(.95+.5*pw)*S(-.6,-.3,t)*S(.75,.15,i),x=p.x-P-i*1.1;float prof=hgt*exp(-x*x*(x>0.?5.:.85))+.09*sin(p.x*9.-tm*13.);float y=p.y-g;float m=mat(vec2(p.x*1.1-y*.5,y*1.7),tm);
  float in_=S(prof,prof-.3,y)*S(-.16,.06,y)*S(-.4,.2,p.x)*S(.03,.25,hgt);e+=in_*(.3+.85*m)+S(.1,0.,abs(y-prof))*S(.1,.3,prof)*S(-.4,.2,p.x)*(.7+m);}
 else if(shape==6){for(int j=0;j<9;j++){float k=float(j),uu=clamp((t+.55-k*.035)/.5,0.,1.);if(uu>0.&&uu<1.){vec2 q=p-vec2(D*uu,(h1(k)-.5)*1.1*(1.-.5*uu)+.15*sin(3.14*uu));float d=abs(q.x)*.42+abs(q.y)*1.9;e+=S(.15,.03,d)*1.2+S(.09,0.,abs(q.y))*S(-1.1,0.,q.x)*step(q.x,0.)*.5*mat(q*2.,tm);}}
  if(t>0.)for(int j=0;j<7;j++){float k=float(j),gr=S(0.,.16,i-k*.018)*S(1.25,.75,i);vec2 q=rot((k-3.)*.27)*(b-vec2((k-3.)*.17,g));float l=(.75+.6*h1(k+2.))*gr;float d=abs(q.x)/(.13*max(1.-q.y/max(l,.01),0.)+.001);e+=S(1.,.7,d)*step(0.,q.y)*step(q.y,l)*(.45+.6*mat(q*1.5,0.));}}
 else if(shape==7){for(int j=0;j<6;j++){float k=float(j),at=k<.5?0.:-.34+k*.11,s=(t-at)/.5+1.;if(s>0.&&s<1.){vec2 to=vec2(D+(k<.5?0.:(h1(k)-.5)*1.7),k<.5?0.:g),fr=to+vec2(-1.7,3.3);vec2 q=p-mix(fr,to,s*s);float r=(k<.5?.42:.22)*(1.+.4*pw);e+=body(length(q),r,q*2.4,tm)+S(r*.55,0.,length(q));vec2 dr=normalize(fr-to);float along=dot(q,dr),ac=abs(dot(q,vec2(-dr.y,dr.x)));e+=S(1.7,0.,along)*step(0.,along)*S(r*.9,0.,ac)*mat(vec2(-along,ac)*1.7,tm)*1.1;}
   else if(k>.5&&s>=1.){float z=(s-1.)*.5;e+=S(.5*z+.25,0.,length((p-vec2(D+(h1(k)-.5)*1.7,g))*vec2(1.,1.8)))*exp(-z*7.);}}}
 else if(shape==8){float y=p.y-g,cx=P+.13*sin(y*3.-tm*8.),wd=(.2+.42*max(y,0.))*S(-.6,-.35,t)*S(1.,.55,i)+.001,x=(p.x-cx)/wd;if(abs(x)<1.3&&y>-.1){float an=asin(clamp(x,-1.,1.));float m=mat(vec2(an*.7+tm*4.,y*1.3),tm*.4),st=pow(.5+.5*sin(y*15.+an*2.6-tm*21.),3.);e+=S(1.25,.7,abs(x))*(.2+.7*m+.65*st)*S(2.9,1.7,y)*S(1.05,.6,i);}}
 else if(shape==9){float rr=(.5+.75*u+.35*i)*fly;vec2 q=p-vec2(P,.02);float m=mat(q*1.15,tm*.55);e+=S(rr,rr*.15,length(q*vec2(1.,1.25))-(m-.5)*.6)*(.25+.95*m)*S(1.25,.5,i);
  e+=S(.3,0.,abs(p.y))*step(0.,p.x)*step(p.x,P)*mat(p*1.4,tm)*.7*fly*S(.3,0.,i);}
 else if(shape==10){float on=S(-.7,-.2,t)*S(1.1,.6,i),y=p.y-g;e+=S(.72,.2,abs(p.x))*step(0.,y)*S(2.5,.4,y)*(.2+.9*mat(vec2(p.x*1.6,p.y),tm))*on*.8;e+=S(.06,0.,abs(length(vec2(p.x,y*3.2))-.8))*on;
  if(dmg>0.){float x=p.x/D,m=mat(vec2(-p.x,p.y*2.),tm);e+=S(.3,0.,abs(p.y-.3*sin(x*3.14)))*step(0.,x)*step(x,1.)*(.2+m)*fly*S(.8,.4,i);}}
 else{float on=S(-.6,-.15,t)*S(1.1,.6,i),d=length(p*vec2(1.,.86)+vec2(0.,-.05));vec3 v=voro(p*3.);e+=(S(.09,0.,abs(d-1.05))+S(1.05,.6,d)*(.1+.5*S(.07,0.,v.y))+S(1.05,1.,d)*S(.6,1.05,d)*.5*mat(p,tm))*on;}
 
 if(t>0.&&dmg>0.){float d=length(b),k=.62+.85*pw,r=k*1.15*(1.-exp(-i*8.)),m=mat(b*1.5+normalize(b+.001)*(-i*1.4),tm*.35);
  e+=S(r,r*.25,d-(m-.5)*.6)*S(i*1.7-.35,i*1.7+.2,m+.25*exp(-i*4.))*(.5+m)*exp(-i*1.9)*(1.25+.3*exp(-i*9.));
  float sr=k*2.6*(1.-exp(-i*3.6));e+=S(.13+.1*i,0.,abs(d-sr))*exp(-i*3.6)*1.3;
  float s2=k*3.*(1.-exp(-i*2.6));e+=S(.1,0.,abs(length(vec2(b.x,(b.y-g)*3.1))-s2))*exp(-i*2.7)*.9;
  e+=pow(vn(b/(d+.001)*6.+seed),6.)*S(k*2.6,0.,d)*exp(-i*6.)*2.4;
  e+=exp(-i*17.)*S(k*1.25,0.,d)*1.5;
  float gd=length(vec2(b.x,(b.y-g)*3.));mark=S(1.25*k,.1,gd)*pow(S(.2,.9,mat(vec2(b.x,(b.y-g)*3.)*2.,tm*.12)),2.)*S(.0,.2,i)*S(1.2,.4,i)*.55;}
 float veil=smoky();e=max(e,0.);
 vec3 col=c0*S(.06,.5,e);col=mix(col,c1,S(.35,.85,e));col=mix(col,c2,S(.85,1.35,e));col=mix(col,vec3(1.),S(1.6,2.6,e));
 float al=max(max(col.r,max(col.g,col.b))*S(.02,.4,e),veil*S(.12,.6,e)*.92);
 
 vec3 lit=mix(c1,c2,.45)*mark*(1.-al);
 gl_FragColor=vec4(lit+min(col*S(.02,.3,e),vec3(al)),max(al,max(lit.r,max(lit.g,lit.b))*.6));
}`;
let gl,prog,loc,glass,lost=false;
function init(){
 if(gl!==undefined)return !!gl&&!lost;
 glass=document.createElement('canvas');gl=glass.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'});
 if(!gl)return false;
 glass.addEventListener('webglcontextlost',()=>{lost=true});
 const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error('strike shader',gl.getShaderInfoLog(s));return s};
 prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){gl=null;return false}
 gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const v=gl.getAttribLocation(prog,'v');gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0);
 loc={};for(const n of ['res','A','B','R','tau','tm','seed','pw','dmg','kind','shape','c0','c1','c2'])loc[n]=gl.getUniformLocation(prog,n);
 return true
}
const seconds=a=>(performance.now()-a.start-a.duration*HIT)/1000;

const stop=a=>a.damage?.07+.09*cl(a.damage/200)+(a.knockout?.06:0):0;
const shown=(a,t=seconds(a))=>t<=0?t:Math.max(.001,t-stop(a));
const power=a=>cl(a.damage/220);

function camera(a,p,from,to,W,H){
 const t=seconds(a),i=Math.max(0,t),charge=ease((t+1.9)/.7),go=ease((t+.62)/.5),back=1-ease((t-(a.knockout?1.2:.55))/.6),pw=power(a);
 const zoom=1+(.42*charge*(1-go)+(.24+.16*pw)*go)*back+(t>0&&a.damage?.1*Math.exp(-t*9):0);
 const x=p[from].x+(p[to].x-p[from].x)*go,y=p[from].y+(p[to].y-p[from].y)*go-p[from].size*.6;
 const quake=(a.damage&&t>0?(.35+.65*pw)*Math.exp(-i*5):0)+(a.knockout&&t>FALL?.6*Math.exp(-(t-FALL)*8):0)+(t<-.5?.1*charge*(1-go):0),k=Math.min(W,H)*.03*quake*Math.min(1,(zoom-1)*8);
 const pan=cl(x+(W/2-x)*.6*Math.min(1,(zoom-1)*4)-zoom*x,(1-zoom)*W,0);
 return {zoom,x:pan+k*Math.sin(t*83),y:(1-zoom)*y+k*Math.sin(t*97+1)}
}

function pose(a,p,from,to){
 const t=seconds(a),v=shown(a,t),dir=Math.sign(p[to].x-p[from].x)||1,size=p[from].size,pull=ease((t+1.5)/.7)*(1-ease((t+.62)/.14)),leap=ease((t+.6)/.5)*(1-ease((t-.3)/.45)),slash=a.family==='slash';
 p[from].x+=dir*size*(-.16*pull+(slash?0:.2*leap));p[from].y+=size*.05*pull-size*.12*Math.sin(Math.PI*cl((t+.6)/.75));
 if(slash){p[from].x+=(p[to].x-p[from].x-dir*size*.75)*leap}
 if(a.damage&&t>0){const hurt=Math.exp(-v*3.2)*(.25+.35*power(a));p[to].x+=dir*size*hurt+Math.sin(t*90)*size*.03*Math.exp(-t*7);
  if(a.knockout){const f=cl((v-.3)/(FALL-.3));p[to].x+=dir*size*.35*f;p[to].tilt=dir*1.35*f*f;p[to].y+=size*.1*f*f;p[to].fade=1-ease((t-1.25)/.6)}
  else p[to].tilt=dir*.22*hurt/.4;
  p[to].flash=Math.exp(-t*11)}
 p[from].tilt=dir*(-.12*pull+.16*leap)
}
function debris(c,a,A,B,R,t,k,col){
 if(!a.damage||t<=0||t>1.9)return;
 const kind=DEBRIS[k],n=Math.round(34+60*power(a)),fr=x=>Math.abs(Math.sin(x*73.18+a.seed*3.1)*43758.5453)%1,dir=Math.sign(B.x-A.x)||1,floor=B.y+R*.74;
 c.save();c.lineCap='round';
 for(let j=0;j<n;j++){
  const life=.7+fr(j)*1.1,age=t/life;if(age>1)continue;
  const an=fr(j+.3)*Math.PI*2,sp=R*(1.1+3.4*fr(j+.7))*(.7+.6*power(a)),light=kind==='mote'||kind==='ember'||kind==='star',gr=light?.25:2.6,drag=(1-Math.exp(-t*2.6))/2.6;
  let x=B.x+Math.cos(an)*sp*drag+dir*R*.7*drag,y=B.y+Math.sin(an)*sp*drag*.8-R*1.1*drag+R*gr*t*t;if(!light&&y>floor)y=floor-Math.abs(Math.sin(t*9+j))*R*.06*(1-age);
  if(light)y-=R*.35*t*t;
  const s=R*(.02+.045*fr(j+.9))*(1-age*.5);c.globalAlpha=(1-age)*(1-age)*.95;c.fillStyle=c.strokeStyle=col[j%3===0?2:1];
  c.save();c.translate(x,y);c.rotate(an+t*(fr(j)*12-6));c.beginPath();
  if(kind==='rock'||kind==='shard'){const q=kind==='shard'?[[0,-2],[.6,0],[0,1.4],[-.6,0]]:[[-1,-.6],[.2,-1],[1,-.1],[.5,.9],[-.7,.8]];if(kind==='rock')c.fillStyle=col[j%2];for(const [u,v] of q)c.lineTo(u*s*1.5,v*s*1.5);c.fill()}
  else if(kind==='leaf'){c.ellipse(0,0,s*1.8,s*.65,0,0,7);c.fill()}
  else if(kind==='star'){for(let z=0;z<8;z++){const r=z%2?s*.5:s*1.9,w=z*Math.PI/4;c.lineTo(Math.cos(w)*r,Math.sin(w)*r)}c.fill()}
  else if(kind==='spark'||kind==='streak'){c.lineWidth=s*.45;c.moveTo(-s*2.6,0);c.lineTo(s*2.6,0);c.stroke()}
  else{c.arc(0,0,s*(kind==='drop'?.85:.7),0,7);c.fill()}
  c.restore()
 }
 c.restore()
}
function draw(c,a,A,B,R,W,H){
 if(!init())return false;
 const k=KIND[a.kind]??17,col=COLOR[k],t=seconds(a),v=shown(a,t),scale=Math.min(1,960/W),w=Math.round(W*scale),h=Math.round(H*scale);
 const dark=.6*ease((t+1.8)/.6)*(1-ease((t-.1)/.7));if(dark>0){c.fillStyle='rgba(3,6,18,'+dark+')';c.fillRect(-W,-H,W*3,H*3)}
 if(a.damage&&t>0&&t<.5){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.25*Math.exp(-t*9);c.fillStyle=col[1];c.fillRect(-W,-H,W*3,H*3);c.restore()}
 return {top(){
  if(glass.width!==w||glass.height!==h){glass.width=w;glass.height=h}
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(loc.res,w,h);gl.uniform2f(loc.A,A.x*scale,h-A.y*scale);gl.uniform2f(loc.B,B.x*scale,h-B.y*scale);
  gl.uniform1f(loc.R,R*scale);gl.uniform1f(loc.tau,v);gl.uniform1f(loc.tm,v+3+a.seed%7);gl.uniform1f(loc.seed,a.seed%97);gl.uniform1f(loc.pw,power(a));gl.uniform1f(loc.dmg,a.damage?1:0);
  gl.uniform1i(loc.kind,k);gl.uniform1i(loc.shape,SHAPE[a.family]??1);['c0','c1','c2'].forEach((n,j)=>gl.uniform3fv(loc[n],rgb(col[j])));
  gl.drawArrays(gl.TRIANGLES,0,3);c.drawImage(glass,0,0,W,H);debris(c,a,A,B,R,v,k,col)
 }}
}

function words(c,a,W,H,at){
 const t=seconds(a),k=KIND[a.kind]??17,col=COLOR[k],F='"PingFang TC","Noto Sans CJK TC",sans-serif';
 c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 const inn=ease((t+1.95)/.25),out=ease((t+.35)/.25);
 if(inn>0&&out<1){const y=H*.16,h=H*.13,slide=(1-inn)*W-out*W;c.save();c.transform(1,0,-.35,1,slide+y*.35,0);const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,col[0]+'00');g.addColorStop(.25,col[0]);g.addColorStop(.75,col[0]);g.addColorStop(1,col[0]+'00');c.globalAlpha=.88;c.fillStyle=g;c.fillRect(-W*.1,y-h/2,W*1.2,h);c.fillStyle=col[1];c.fillRect(W*.12,y-h/2-4,W*.76,4);c.fillRect(W*.12,y+h/2,W*.76,4);c.restore();
  c.font='900 '+Math.min(H*.085,W*.8/Math.max(4,a.move.name.length))+'px '+F;c.lineWidth=H*.012;c.strokeStyle='#07121c';c.fillStyle='#fff';c.strokeText(a.move.name,W/2+slide,y,W*.86);c.fillText(a.move.name,W/2+slide,y,W*.86)}
 if(t>0){const life=a.duration*(1-HIT)/1000,fade=1-ease((t-life+.35)/.3),pop=1+.9*Math.exp(-t*13),size=H*(a.damage?.1+.07*power(a):.065)*pop,x=cl(at.x,W*.16,W*.84),y=Math.max(H*.3,at.y-H*.05*(1-Math.exp(-t*4)));
  c.globalAlpha=fade;c.font='900 '+size+'px '+F;c.lineWidth=size*.16;c.strokeStyle='#170b06';c.fillStyle=a.damage?col[2]:'#a9ffcf';const msg=a.damage?'−'+a.damage:'招式發動！';c.strokeText(msg,x,y);c.fillText(msg,x,y);
  const sub=(s,o,f,k=.06)=>{c.font='900 '+H*k+'px '+F;c.lineWidth=H*.012;c.fillStyle=f;c.strokeText(s,x,y+o);c.fillText(s,x,y+o)};
  if(a.damage){const up=-size*.5-H*.065;if(a.weak)sub('弱點 '+a.weak,up,'#ff7b5c',.095);if(a.cheer)sub('加油 '+a.cheer,up-(a.weak?H*.1:0),'#ffe066',.075)}if(a.knockout&&t>FALL)sub('擊倒！',H*.12,'#ff9c73')}
 c.restore()
}
function warm(){if(!init()||warm.done)return;warm.done=true;const c=document.createElement('canvas');c.width=c.height=64;draw(c.getContext('2d'),{kind:'火',family:'beam',seed:1,damage:50,start:performance.now()-2500,duration:3900,move:{name:''}},{x:10,y:30},{x:50,y:30},18,64,64)?.top()}
return {warm,draw,camera,pose,words,seconds,KIND,SHAPE,DEBRIS};
})();
