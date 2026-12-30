function puppet(g,img,duck,x,y,size,t,charge,hit,low,win){
const s=size*(duck?1.12:1.2)/img.height,w=img.width,h=img.height;
g.save();g.translate(x,y);g.scale(s,s);g.translate(-w/2,-h);
const swing=Math.sin(t*(low?5:3)),flap=Math.sin(t*(win?14:5)),nod=swing*.048+charge*.14-hit*.19;
function point(X,Y){
let u=X/w,v=Y/h,head=Math.max(0,Math.min(1,(.68-v)*4)),dx=X-w*.5,dy=Y-h*.46;
let a=nod*head,xx=X+dx*(Math.cos(a)-1)-dy*Math.sin(a),yy=Y+dx*Math.sin(a)+dy*(Math.cos(a)-1);
let arm=Math.max(0,1-Math.abs(v-.45)*4)*Math.max(0,Math.abs(u-.5)-.17)*3;
yy+=arm*(duck?6:22)*(flap-charge);xx+=arm*(duck?8:4)*swing*Math.sign(u-.5);
yy+=head*(low?13:3)*(.7+.3*swing)+Math.sin(t*4)*3*(1-v);
if(!duck&&v>.74)yy+=Math.sin(t*7)*Math.sign(u-.5)*(v-.74)*28;
return [xx,yy]}
const n=10,m=14;
function tri(a,b,d){
let [X,Y]=point(...a),[B,E]=point(...b),[D,F]=point(...d),i=(B-X)/(b[0]-a[0]),j=(E-Y)/(b[0]-a[0]),k=(D-X)/(d[1]-a[1]),l=(F-Y)/(d[1]-a[1]);
g.save();g.beginPath();let cx=(X+B+D)/3,cy=(Y+E+F)/3;for(let [u,v] of [[X,Y],[B,E],[D,F]])g.lineTo(cx+(u-cx)*1.045,cy+(v-cy)*1.045);g.closePath();g.clip();g.transform(i,j,k,l,X-i*a[0]-k*a[1],Y-j*a[0]-l*a[1]);let sx=Math.max(0,Math.min(a[0],b[0])-2),sy=Math.max(0,Math.min(a[1],d[1])-2);g.drawImage(img,sx,sy,w/n+4,h/m+4,sx,sy,w/n+4,h/m+4);g.restore()}
for(let i=0;i<n;i++)for(let j=0;j<m;j++){let u=i*w/n,v=j*h/m,U=(i+1)*w/n,V=(j+1)*h/m;tri([u,v],[U,v],[u,V]);tri([U,V],[u,V],[U,v])}
if(hit>.45||(t+(duck?.7:0))%3.3<.13){for(let [u,v,r,h] of duck?[[62,99,20,17],[132,99,25,19]]:[[157,68,15,30],[255,90,14,28]]){let [a,b]=point(u,v);g.fillStyle=duck?'#ffe490':'#fffcf5';g.beginPath();g.ellipse(a,b,r,h,0,0,7);g.fill();g.strokeStyle='#193450';g.lineWidth=4;g.beginPath();g.moveTo(a-r*.8,b);g.quadraticCurveTo(a,b+8,a+r*.8,b);g.stroke()}}
g.restore()}
