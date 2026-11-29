/* ---- v2.1: 20 more backgrounds (fantasy, battle, sports, everyday) ---- */
function rr(x,a,b,w,h,r,c){x.fillStyle=c;x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);x.fill()}
function line(x,pts,c,w){x.strokeStyle=c;x.lineWidth=w;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()}
function flag(x,a,b,c){x.fillStyle='#868e96';x.fillRect(a,b,4,60);poly(x,[[a+4,b],[a+40,b+12],[a+4,b+24]],c)}
function seats(x,y0,y1,cols){for(let y=y0;y<y1;y+=16)for(let i=0;i<W;i+=14)circ(x,i+((y/16)%2)*7,y,5,cols[(i*7+y)%cols.length])}
Object.assign(BG,{
 fairy:x=>{x.fillStyle=grad(x,'#e5dbff','#fff0f6');x.fillRect(0,0,W,H);hills(x,440,'#b2f2bb',18);hills(x,480,'#8ce99a',14,2);
   [[120,470,'#f783ac'],[300,500,'#da77f2'],[520,480,'#ff8787'],[700,495,'#f783ac']].forEach(([a,b,c])=>{x.fillStyle='#fff';x.fillRect(a-6,b-50,12,50);circ(x,a,b-60,38,c);[[-20,-70],[10,-80],[25,-55]].forEach(([dx,dy])=>circ(x,a+dx,b+dy,6,'#fff'))});
   for(let i=0;i<40;i++){x.globalAlpha=.5+.5*((i*37)%10)/10;circ(x,(i*97)%W,(i*53)%380,2+(i%3),'#fcc419')}x.globalAlpha=1;tree(x,40,450,90,'#63e6be');tree(x,770,440,100,'#63e6be')},
 wizard:x=>{x.fillStyle=grad(x,'#364fc7','#9775fa');x.fillRect(0,0,W,H);stars(x,60,350);circ(x,140,110,45,'#fff3bf');hills(x,460,'#5f3dc4',20);
   x.fillStyle='#868e96';x.fillRect(480,180,120,300);poly(x,[[460,185],[540,40],[620,185]],'#7048e8');[[520,240],[560,320],[520,400]].forEach(([a,b])=>rr(x,a,b,26,36,13,'#ffd43b'));
   circ(x,540,40,10,'#ffd43b');x.fillStyle='#3b2f7a';x.fillRect(0,480,W,120);for(let i=0;i<12;i++)circ(x,40+i*68,520+(i%2)*25,5,'#e599f7')},
 volcano:x=>{x.fillStyle=grad(x,'#ff8787','#ffd8a8');x.fillRect(0,0,W,H);poly(x,[[200,460],[380,140],[460,140],[640,460]],'#495057');poly(x,[[380,140],[420,200],[460,140]],'#ff6b00');
   line(x,[[410,170],[390,260],[420,330],[400,430]],'#fa5252',14);[[420,90,40],[460,50,32],[390,30,26]].forEach(([a,b,r])=>circ(x,a,b,r,'rgba(73,80,87,.55)'));
   x.fillStyle='#343a40';x.fillRect(0,460,W,140);for(let i=0;i<10;i++)circ(x,(i*83)%W,500+(i*29)%80,4,'#ff922b')},
 crystal:x=>{x.fillStyle=grad(x,'#c5f6fa','#e7f5ff');x.fillRect(0,0,W,H);[[150,460,80,'#74c0fc'],[400,440,140,'#b197fc'],[640,460,90,'#63e6be'],[280,470,60,'#f783ac'],[540,470,55,'#74c0fc']].forEach(([a,b,h,c])=>{poly(x,[[a-h*.35,b],[a,b-h*2],[a+h*.35,b]],c);poly(x,[[a,b-h*2],[a+h*.35,b],[a+h*.1,b]],'rgba(255,255,255,.35)')});
   x.fillStyle='#d0bfff';x.fillRect(0,460,W,140);for(let i=0;i<30;i++)circ(x,(i*61)%W,480+(i*17)%110,3,'#fff')},
 cloudcastle:x=>{x.fillStyle=grad(x,'#4dabf7','#fff9db');x.fillRect(0,0,W,H);x.fillStyle='#fff';x.fillRect(320,200,160,180);x.fillRect(290,150,50,230);x.fillRect(460,150,50,230);
   [[290,150,50],[460,150,50]].forEach(([a,b,w])=>poly(x,[[a-6,b],[a+w/2,b-60],[a+w+6,b]],'#fcc419'));rr(x,380,300,40,80,20,'#74c0fc');
   [[100,470,90],[300,500,120],[520,490,110],[720,470,90],[400,560,160],[150,570,120],[680,570,120]].forEach(([a,b,s])=>cloud(x,a,b,s*.55))},
 arena:x=>{x.fillStyle=grad(x,'#ffd8a8','#fff4e6');x.fillRect(0,0,W,H);x.fillStyle='#d9480f';x.fillRect(0,170,W,190);seats(x,185,350,['#ffa94d','#ff8787','#fff','#ffe066']);
   for(let i=0;i<9;i++){x.fillStyle='#e8590c';x.fillRect(i*100-10,140,20,230)}[[60,110,'#e03131'],[380,110,'#1c7ed6'],[700,110,'#e03131']].forEach(([a,b,c])=>flag(x,a,b,c));x.fillStyle='#e9c46a';x.fillRect(0,370,W,230);x.strokeStyle='#d4a373';x.lineWidth=4;x.beginPath();x.ellipse(400,490,330,90,0,0,7);x.stroke()},
 battlefield:x=>{x.fillStyle=grad(x,'#a5d8ff','#e7f5ff');x.fillRect(0,0,W,H);cloud(x,200,100,40);hills(x,400,'#74b816',25);hills(x,450,'#94d82d',18,2);
   [[90,330,'#1c7ed6'],[170,345,'#1c7ed6'],[620,330,'#e03131'],[700,345,'#e03131']].forEach(([a,b,c])=>{poly(x,[[a-40,b+40],[a,b-20],[a+40,b+40]],c);poly(x,[[a-40,b+40],[a,b-20],[a-10,b+40]],'rgba(255,255,255,.25)');flag(x,a-2,b-75,c)});
   x.fillStyle='#8d5524';for(let i=0;i<W;i+=40)x.fillRect(i,445,8,30);x.fillRect(0,455,W,6)},
 pirate:x=>{x.fillStyle=grad(x,'#74c0fc','#d0ebff');x.fillRect(0,0,W,H);cloud(x,620,90,36);x.fillStyle='#1971c2';x.fillRect(0,330,W,40);
   x.fillStyle='#fff';poly(x,[[300,60],[300,300],[150,300]],'#fff');poly(x,[[320,40],[320,300],[520,300]],'#f1f3f5');x.fillStyle='#5c3d2e';x.fillRect(306,30,14,330);
   x.fillStyle='#212529';x.fillRect(300,10,60,32);circ(x,330,26,8,'#fff');x.fillStyle='#8d5524';x.fillRect(0,360,W,240);x.fillStyle='#6e4a2f';for(let y=380;y<H;y+=36)x.fillRect(0,y,W,4);for(let i=20;i<W;i+=70){x.fillStyle='#5c3d2e';x.fillRect(i,330,10,40)}x.fillRect(0,330,W,8)},
 spacebattle:x=>{x.fillStyle=grad(x,'#05051a','#1b1f5c');x.fillRect(0,0,W,H);stars(x,120,H);circ(x,120,120,60,'#fa5252');circ(x,105,105,18,'rgba(255,255,255,.25)');
   [[560,140,'#e03131',1],[660,230,'#e03131',1],[250,260,'#1c7ed6',-1]].forEach(([a,b,c,d])=>{poly(x,[[a,b],[a-60*d,b-18],[a-60*d,b+18]],c);circ(x,a-30*d,b,8,'#fff3bf')});
   line(x,[[310,255],[520,150]],'#69db7c',4);line(x,[[600,225],[420,250]],'#ff6b6b',4);x.fillStyle='#868e96';x.beginPath();x.moveTo(0,H);x.lineTo(0,470);x.quadraticCurveTo(400,430,800,480);x.lineTo(W,H);x.fill();[[200,520,30],[560,540,40]].forEach(([a,b,r])=>circ(x,a,b,r,'#6c757d'))},
 soccer:x=>{x.fillStyle=grad(x,'#74c0fc','#d0ebff');x.fillRect(0,0,W,H);x.fillStyle='#495057';x.fillRect(0,150,W,140);seats(x,160,285,['#1c7ed6','#fff','#e03131','#ffd43b']);
   x.fillStyle='#40c057';x.fillRect(0,290,W,310);for(let i=0;i<8;i++){x.fillStyle=i%2?'#40c057':'#51cf66';x.fillRect(i*100,290,100,310)}x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(20,310,760,270);line(x,[[400,310],[400,580]],'#fff',5);x.beginPath();x.arc(400,445,60,0,7);x.stroke();
   x.fillStyle='rgba(255,255,255,.8)';x.fillRect(10,390,14,110);x.fillRect(776,390,14,110)},
 basketball:x=>{x.fillStyle=grad(x,'#ffe8cc','#fff4e6');x.fillRect(0,0,W,H);x.fillStyle='#fff';x.fillRect(330,110,140,95);x.strokeStyle='#e03131';x.lineWidth=4;x.strokeRect(370,150,60,45);x.fillStyle='#868e96';x.fillRect(395,205,10,140);
   x.strokeStyle='#ff922b';x.lineWidth=5;x.beginPath();x.ellipse(400,212,30,7,0,0,7);x.stroke();for(let i=0;i<6;i++)line(x,[[372+i*11,214],[380+i*8,250]],'#fff',2);
   x.fillStyle='#e8a15b';x.fillRect(0,360,W,240);x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.ellipse(400,360,190,90,0,0,Math.PI);x.stroke();x.strokeRect(330,360,140,110)},
 baseball:x=>{x.fillStyle=grad(x,'#a5d8ff','#e7f5ff');x.fillRect(0,0,W,H);x.fillStyle='#2b8a3e';x.fillRect(0,250,W,40);x.fillStyle='#fff';x.font='bold 22px sans-serif';x.fillText('HOME 1 2 0  ·  GUEST 0 1 0',230,280);
   x.fillStyle='#51cf66';x.fillRect(0,290,W,310);poly(x,[[400,330],[620,470],[400,600],[180,470]],'#e9c46a');poly(x,[[400,370],[560,470],[400,560],[240,470]],'#51cf66');[[400,340],[600,470],[400,590],[200,470]].forEach(([a,b])=>{x.fillStyle='#fff';x.fillRect(a-10,b-10,20,20)});circ(x,400,470,24,'#e9c46a')},
 pool:x=>{x.fillStyle=grad(x,'#e7f5ff','#fff');x.fillRect(0,0,W,H);x.fillStyle='#dee2e6';x.fillRect(0,0,W,250);[[100,60],[600,60]].forEach(([a,b])=>{x.fillStyle='#a5d8ff';x.fillRect(a,b,120,90)});
   x.fillStyle='#e9ecef';x.fillRect(0,250,W,60);x.fillStyle='#22b8cf';x.fillRect(0,310,W,290);for(let k=0;k<5;k++){for(let i=0;i<W;i+=24)circ(x,i,360+k*55,5,k%2?'#e03131':'#fff')}x.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<8;i++)x.fillRect(i*110,330+(i%3)*80,70,6)},
 track:x=>{x.fillStyle=grad(x,'#a5d8ff','#e7f5ff');x.fillRect(0,0,W,H);hills(x,330,'#8ce99a',15);x.fillStyle='#495057';x.fillRect(0,360,W,240);for(let i=0;i<W;i+=80){x.fillStyle='#fff';x.fillRect(i,470,40,8)}
   for(let i=0;i<W;i+=40){x.fillStyle=(i/40)%2?'#e03131':'#fff';x.fillRect(i,350,40,12)}for(let r=0;r<4;r++)for(let c=0;c<4;c++){x.fillStyle=(r+c)%2?'#212529':'#fff';x.fillRect(640+c*18,362+r*60,18,60)}flag(x,700,280,'#212529')},
 tennis:x=>{x.fillStyle=grad(x,'#d0ebff','#f8f9fa');x.fillRect(0,0,W,H);x.fillStyle='#37b24d';x.fillRect(0,200,W,140);x.fillStyle='#4263eb';poly(x,[[160,340],[640,340],[780,600],[20,600]],'#4263eb');
   x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(160,340);x.lineTo(640,340);x.lineTo(780,600);x.lineTo(20,600);x.closePath();x.stroke();line(x,[[400,340],[400,600]],'#fff',4);
   x.fillStyle='rgba(255,255,255,.85)';for(let i=60;i<740;i+=12)x.fillRect(i,420,2,50);x.fillRect(60,420,680,5);circ(x,600,250,10,'#d8f5a2')},
 classroom:x=>{x.fillStyle='#fff4e6';x.fillRect(0,0,W,H);x.fillStyle='#2b8a3e';x.fillRect(180,60,440,200);x.strokeStyle='#8d5524';x.lineWidth=12;x.strokeRect(180,60,440,200);x.fillStyle='#fff';x.font='bold 40px sans-serif';x.fillText('A B C  1 2 3',260,170);
   x.fillStyle='#fff';x.fillRect(660,80,100,80);circ(x,710,120,30,'#fff');x.strokeStyle='#495057';x.lineWidth=4;x.beginPath();x.arc(710,120,30,0,7);x.stroke();line(x,[[710,120],[710,100]],'#495057',4);line(x,[[710,120],[725,128]],'#495057',4);
   x.fillStyle='#e9c46a';x.fillRect(0,400,W,200);[[60,420],[300,430],[540,420]].forEach(([a,b])=>{rr(x,a,b,180,26,6,'#d9480f');x.fillStyle='#8d5524';x.fillRect(a+10,b+26,10,60);x.fillRect(a+160,b+26,10,60)})},
 playground:x=>{x.fillStyle=grad(x,'#99e9f2','#e3fafc');x.fillRect(0,0,W,H);circ(x,700,90,45,'#ffd43b');cloud(x,200,100,38);x.fillStyle='#8ce99a';x.fillRect(0,420,W,180);
   x.fillStyle='#e03131';x.fillRect(80,250,14,200);x.fillRect(250,250,14,200);x.fillRect(80,250,184,14);line(x,[[130,264],[130,380]],'#495057',3);line(x,[[200,264],[200,380]],'#495057',3);rr(x,118,378,30,10,4,'#1c7ed6');rr(x,188,378,30,10,4,'#1c7ed6');
   x.fillStyle='#fab005';x.fillRect(470,240,14,210);rr(x,450,230,90,18,6,'#fab005');poly(x,[[540,240],[700,440],[680,450],[530,262]],'#4dabf7');x.fillStyle='#e9c46a';x.beginPath();x.ellipse(400,500,90,25,0,0,7);x.fill()},
 farm:x=>{x.fillStyle=grad(x,'#a5d8ff','#e7f5ff');x.fillRect(0,0,W,H);circ(x,120,100,45,'#ffd43b');hills(x,360,'#94d82d',18);
   x.fillStyle='#c92a2a';x.fillRect(470,210,200,170);poly(x,[[450,215],[570,130],[690,215]],'#862e2e');x.fillStyle='#fff';x.fillRect(540,290,60,90);line(x,[[540,290],[600,380]],'#c92a2a',4);line(x,[[600,290],[540,380]],'#c92a2a',4);
   x.fillStyle='#8ce99a';x.fillRect(0,380,W,220);x.fillStyle='#8d5524';for(let i=0;i<W;i+=50)x.fillRect(i,370,8,60);x.fillRect(0,385,W,6);x.fillRect(0,410,W,6);for(let i=0;i<5;i++){x.fillStyle='#e9c46a';x.fillRect(60+i*70,440,50,30)}},
 desert:x=>{x.fillStyle=grad(x,'#ffa94d','#fff3bf');x.fillRect(0,0,W,H);circ(x,620,120,55,'#fff');poly(x,[[300,380],[420,200],[540,380]],'#e8590c');poly(x,[[420,200],[470,380],[540,380]],'#c2410c');
   x.fillStyle='#ffd8a8';x.beginPath();x.moveTo(0,H);x.lineTo(0,400);x.quadraticCurveTo(250,350,500,410);x.quadraticCurveTo(650,440,800,400);x.lineTo(W,H);x.fill();
   [[120,460],[680,470]].forEach(([a,b])=>{x.fillStyle='#2f9e44';rr(x,a-12,b-110,24,110,12,'#2f9e44');rr(x,a-40,b-80,16,40,8,'#2f9e44');rr(x,a+24,b-95,16,45,8,'#2f9e44');x.fillRect(a-30,b-50,20,10);x.fillRect(a+10,b-60,20,10)})},
 bedroom:x=>{x.fillStyle='#e5dbff';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.fillRect(80,80,160,140);x.fillStyle='#1b1f5c';x.fillRect(90,90,140,120);circ(x,200,130,18,'#fff3bf');stars(x,0,0);[[110,110],[140,170],[180,180]].forEach(([a,b])=>circ(x,a,b,2,'#fff'));
   x.fillStyle='#ffd43b';x.fillRect(330,80,140,100);circ(x,400,130,30,'#ff922b');x.fillStyle='#c0eb75';x.fillRect(0,420,W,180);
   rr(x,480,300,280,140,16,'#8d5524');rr(x,490,290,260,80,14,'#74c0fc');rr(x,690,270,60,50,14,'#fff');x.fillStyle='#ffa8a8';x.beginPath();x.ellipse(250,500,120,30,0,0,7);x.fill()}
});
BGS.push(['fairy','Fairy garden','仙子花園'],['wizard','Wizard tower','巫師塔'],['crystal','Crystal kingdom','水晶王國'],['cloudcastle','Cloud castle','雲上城堡'],['volcano','Volcano','火山'],
  ['arena','Battle arena','競技場'],['battlefield','Knights’ battle','騎士戰場'],['pirate','Pirate ship','海盜船'],['spacebattle','Space battle','太空大戰'],
  ['soccer','Soccer field','足球場'],['basketball','Basketball court','籃球場'],['baseball','Baseball field','棒球場'],['pool','Swimming pool','游泳池'],['track','Race track','賽車場'],['tennis','Tennis court','網球場'],
  ['classroom','Classroom','教室'],['playground','Playground','遊樂場'],['farm','Farm','農場'],['desert','Desert','沙漠'],['bedroom','Bedroom','臥室']);
