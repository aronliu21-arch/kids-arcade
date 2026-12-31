(function(){
'use strict';
const A=window.ArenaCore, $=id=>document.getElementById(id),canvas=$('arena'),ctx=canvas.getContext('2d',{alpha:true}),video=$('video'),frame=document.createElement('canvas'),fctx=frame.getContext('2d',{willReadFrequently:true});
const anchors=[null,null],images=new Map(),summons=new Map();let source='',state=window.refereeState(),cinema=null,pendingFinale=false,priorSetup=state.setup,priorWinner=state.winner,selection=null,drag=null,pending=null,animation=null,lastTrack=0,lastFrame=null,mode=$('avatarMode').value,lastStatus='',previewIndex=0,lastDim='',ready=true;
const identity=c=>c?.id||[c?.name,c?.hp,c?.photo?.slice(-25)].join('|');
const playerName=i=>state.players[i]?.name||('玩家 '+(i+1));
const tell=(t)=>{$('arenaNotice').textContent=t};
const rectOfVideo=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!video.videoWidth||!video.videoHeight)return{x:0,y:0,w,h};const scale=Math.min(w/video.videoWidth,h/video.videoHeight),vw=video.videoWidth*scale,vh=video.videoHeight*scale;return{x:(w-vw)/2,y:(h-vh)/2,w:vw,h:vh}};
function normalizedPoint(e){let b=canvas.getBoundingClientRect(),r=rectOfVideo();return{x:A.clamp((e.clientX-b.left-r.x)/r.w,0,1),y:A.clamp((e.clientY-b.top-r.y)/r.h,0,1)}}
function rectFromPoints(a,b){return{x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)}}
function normalToPixels(r,W,H){return{x:r.x*W,y:r.y*H,w:r.w*W,h:r.h*H}}
function readFrame(){if(!source||video.readyState<2||!video.videoWidth)return null;let w=Math.min(384,video.videoWidth),h=Math.max(1,Math.round(w*video.videoHeight/video.videoWidth)),dim=w+'x'+h;if(dim!==lastDim){frame.width=w;frame.height=h;lastDim=dim;anchors[0]=anchors[1]=null}try{fctx.drawImage(video,0,0,w,h);const g=A.gray(fctx.getImageData(0,0,w,h).data);return{g,w,h}}catch{return null}}
function sample(rect){const f=readFrame();if(!f)return null;let px=normalToPixels(rect,f.w,f.h);if(px.w<13||px.h<13)return null;const template=A.signature(f.g,f.w,f.h,px);if(!template)return null;return{rect:px,template,w:f.w,h:f.h,confidence:1,miss:0,visible:true}}
function anchorCard(i,c,sample){if(!sample)return false;anchors[i]={...sample,id:identity(c),label:c.name};return true}
function cancelSelection(msg=''){selection=null;drag=null;canvas.classList.remove('selecting');if(msg)tell(msg)}
function select(kind,i=null){
 if(!source||video.readyState<2){if(kind==='scan')return false;tell('請先連接桌面視圖');return false}
 if(window.refereeReading?.()) {tell('拍照進行中，請稍候');return true}
 if(kind==='anchor'&&!state.players[i]?.active){tell('請先讀取並確認 '+playerName(i)+' 的戰鬥區卡片');return true}
 selection={kind,i};drag=null;canvas.classList.add('selecting');tell(kind==='scan'&&staging()?cue():kind==='scan'?'在畫面拖曳方框，完整圈住一張卡片。按 Esc 取消。':'請完整圈住 '+playerName(i)+' 的戰鬥區卡片。按 Esc 取消。');return true
}
canvas.addEventListener('pointerdown',e=>{if(!selection)return;drag={a:normalizedPoint(e),b:normalizedPoint(e)};canvas.setPointerCapture?.(e.pointerId);e.preventDefault()});
canvas.addEventListener('pointermove',e=>{if(drag)drag.b=normalizedPoint(e)});
canvas.addEventListener('pointercancel',()=>cancelSelection('已取消框選'));
canvas.addEventListener('pointerup',e=>{
 if(!selection||!drag)return;drag.b=normalizedPoint(e);const r=rectFromPoints(drag.a,drag.b),sel=selection;cancelSelection();
 if(r.w*video.videoWidth<45||r.h*video.videoHeight<50){tell('框選範圍太小，請重新框選完整的卡片。');return}
 const snap=sample(r);if(sel.kind==='anchor'){if(anchorCard(sel.i,state.players[sel.i].active,snap)){tell(playerName(sel.i)+' 的戰鬥卡已定位！')}else tell('無法建立追蹤，請增加光線、減少反光或重新框選。');return}
 pending=snap;window.refereeCapture(false,r,state.turn);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(selection)cancelSelection('已取消框選');if(document.querySelector('.camera').classList.contains('fullFallback'))document.querySelector('.camera').classList.remove('fullFallback')}});
function sourceChanged(kind){source=kind;anchors[0]=anchors[1]=null;lastDim='';pending=null;cancelSelection();lastFrame=null;tell(kind?'框選拍照，確認戰鬥卡後即可追蹤。':'開啟 Mac 俯視相機，或使用「試播招式」。')}
function sync(next){
 if(selection?.kind==='scan'&&next.family&&(next.setup!==1||scanner()==null))cancelSelection();if(next.family&&next.setup>0&&next.setup<6){
 const all=next.players.flatMap(p=>[p.active,...p.bench]).concat((next.scans||[]).flat()).filter(c=>c?.photo)
 const keep=new Set(all.map(c=>c.photo))
 for(const key of images.keys())if(!keep.has(key))images.delete(key)
 for(const c of all)portrait(c,true)
 }else if(!next.setup)images.clear()
 if(next.setup===0&&priorSetup!==0){animation=null;cinema=null;pendingFinale=false;pending=null;}state=next;next.players.forEach((p,i)=>{if(p.active)fielded[i]=p.active.id});if(priorSetup<6&&next.setup>=6&&!next.winner){document.querySelector('.camera').classList.add('stageLive');startCinema('opening')}if(next.winner&&next.winner!==priorWinner){if(animation)pendingFinale=true;else startCinema('victory')}if(!next.winner&&priorWinner){cinema=null;pendingFinale=false;}if(window.Entrance&&next.setup>=6&&!next.winner)Entrance.sync(next.players.map(p=>p.active&&identity(p.active)),priorSetup<6,cinema?.kind==='opening'?cinema.duration-350:0);priorSetup=next.setup;priorWinner=next.winner;for(let i=0;i<2;i++){let c=state.players[i]?.active;if(anchors[i]&&(!c||anchors[i].id!==identity(c)))anchors[i]=null}if(!$('editor').open&&pending&& !window.refereeReading?.())pending=null}
function registered(i,c,slot){if(slot==='active'||slot==='evolve'){summons.set(identity(c),performance.now());if(pending&&anchorCard(i,c,pending))tell(c.name+' 已召喚！定位完成。');else{anchors[i]=null;tell('請框選 '+playerName(i)+' 的戰鬥區卡片來定位。')}}pending=null}
function updateTracking(now){if(now-lastTrack<245||selection||window.refereeReading?.())return;lastTrack=now;if(!anchors.some(Boolean))return;let f=readFrame();if(!f)return;lastFrame=f;for(let i=0;i<2;i++){let an=anchors[i];if(!an||an.w!==f.w||an.h!==f.h)continue;let result=A.locate(f.g,f.w,f.h,an,an.miss>2);an.confidence=result.score;if(result.matched){an.rect={x:A.lerp(an.rect.x,result.rect.x,.75),y:A.lerp(an.rect.y,result.rect.y,.75),w:A.lerp(an.rect.w,result.rect.w,.60),h:A.lerp(an.rect.h,result.rect.h,.60)};an.visible=true;an.miss=0}else{an.miss++;if(an.miss>=2)an.visible=false}}}
function tracked(i){const a=anchors[i];return a?.visible&&a.miss<2&&a.id===identity(state.players[i]?.active)}
function position(i,W,H,forceVirtual=false){const a=anchors[i],rv=rectOfVideo();if(!forceVirtual&&source&&tracked(i)){let r=a.rect,x=rv.x+(r.x+r.w/2)/a.w*rv.w,y=rv.y+(r.y+r.h*.9)/a.h*rv.h,w=r.w/a.w*rv.w,h=r.h/a.h*rv.h;const size=A.clamp(h*.78,48,Math.min(145,H*.36));return{x,y:A.clamp(y,size*1.15+20,H-35),size,anchored:true,box:{x:rv.x+r.x/a.w*rv.w,y:rv.y+r.y/a.h*rv.h,w,h}}}const [ax,ay]=Fields.at;return{x:W*(i===0?ax:1-ax),y:H*ay,size:A.clamp(Math.min(W*.185,H*.4),65,920),anchored:false}}
const sprites=(window.TABLET?[]:['pip','duck']).map(n=>{let im=new Image();im.src=n+'.png';return im});
function facing(c,opponentRight){
const base=c.facing||1;
return (base===1)!==opponentRight}

let fielded=[null,null];
const ending=()=>!!window.Finale?.plan&&!!state.winner&&!animation&&!pendingFinale&&(!cinema||cinema.kind==='victory');
function endingDraw(now,W,H,dpr){
 const e=cinema?now-cinema.start:1e9;if(cinema&&e>=cinema.duration){cinema=null;tell('勝利！感謝兩位訓練家。');dispatchEvent(new Event('finale'))}$('skipCinema').hidden=!cinema;
 if(H>W){const w=H*16/9;ctx.save();ctx.translate((W-w)/2,0);Fields.paint(ctx,w,H,now/1000);ctx.restore()}else Fields.paint(ctx,W,H,now/1000);const on=new Set(state.players.flatMap(p=>[p.active,...p.bench]).filter(Boolean).map(c=>c.id));
 Finale.draw(ctx,W,H,e,now/1000,dpr,{...(window.FinaleRoom?.()||{top:H*.12,bottom:H*.88}),photo:c=>portrait(c,true),cut:c=>window.cut18?.(c,portrait(c,true)),alive:c=>on.has(c.id),turned:facing});
 document.querySelector('.camera').classList.toggle('busy',!!cinema)
}
let acting=null; // what the fighter being drawn is doing: {role,t,flash}

const feet=new WeakMap(),soft=new Map();
function footing(cut){
 let f=feet.get(cut);if(f)return f;
 const w=96,h=Math.max(8,Math.round(w*cut.height/cut.width)),s=document.createElement('canvas');s.width=w;s.height=h;const g=s.getContext('2d',{willReadFrequently:true});g.drawImage(cut,0,0,w,h);
 const row=(from,to)=>{const d=g.getImageData(0,from,w,to-from).data,on=[];for(let x=0;x<w;x++)for(let y=0;y<to-from;y++)if(d[(y*w+x)*4+3]>110){on.push(x);break}return on};
 const low=row(Math.floor(h*.93),h),last=row(h-2,h),span=a=>a.length?[a[0]/w,(a.at(-1)+1)/w]:[.3,.7];
 f={at:span(low),flat:last.length>w*.2?span(last):null};feet.set(cut,f);return f
}
function smudge(ctx,color,x,y,rx,ry,a){
 if(!soft.has(color)){const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,color);r.addColorStop(.45,color+'b0');r.addColorStop(1,color+'00');g.fillStyle=r;g.fillRect(0,0,64,64);soft.set(color,s)}
 ctx.save();ctx.globalAlpha*=a;ctx.drawImage(soft.get(color),x-rx,y-ry,rx*2,ry*2);ctx.restore()
}
const cheered=c=>state?.players?.some(p=>p.cheer==='on'&&p.active&&identity(p.active)===identity(c));
function duelSprite(ctx,c,img,x,y,size,t,mode,pose,right){
 if(!cheered(c)){drawSprite(ctx,c,img,x,y,size,t,mode,pose,right);if(c.grit){sign(ctx,'撐住了！剩 '+Math.max(0,c.hp-c.damage)+' HP',x,y+size*.13,size*.17,'#9dffcb','#063a24');sign(ctx,'家庭版規則',x,y+size*.27,size*.09,'#fff','#063a24')}return}
 const beat=.5+.5*Math.sin(t*5);smudge(ctx,'#ffc21f',x,y-size*.5,size*(1.5+.12*beat),size*(1.45+.12*beat),1);smudge(ctx,'#fff3b0',x,y-size*.45,size*1.05,size*1.1,.7+.3*beat);
 drawSprite(ctx,c,img,x,y,size,t,mode,pose,right);
 for(let i=0;i<9;i++){const q=(t*.55+i*.37)%1;smudge(ctx,'#ffe680',x+size*.62*Math.sin(i*2.4+t*.6),y-size*1.15*q,size*.05,size*.05,1-q)}
 sign(ctx,'加油 ＋'+Rules.CHEER,x,y+size*.13,size*.2,'#ffe066','#5b2c00')
}
function sign(ctx,s,x,y,px,fill,line){ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.font='900 '+px+'px "PingFang TC","Noto Sans CJK TC",sans-serif';ctx.lineWidth=px*.22;ctx.strokeStyle=line;ctx.fillStyle=fill;ctx.strokeText(s,x,y);ctx.fillText(s,x,y);ctx.restore()}
function drawSprite(ctx,c,img,x,y,size,t,mode,pose,right){
const cut=mode==='portrait'&&window.cut18?.(c,img);
if(cut){const body=Motion.get(identity(c),c,cut);
const col=A.palette[c.type]||'#9df6ff',scale=Math.min(size*1.18/cut.height,size*1.48/cut.width),bounce=body?0:Math.sin(t*3.8),hit=animation?.def===c?Math.max(0,1-Math.abs((performance.now()-animation.start)/animation.duration-.6)*10):0;
const foot=footing(cut),turn=facing(c,right)?-1:1,wide=cut.width*scale,spanX=f=>x+turn*((f[0]+f[1])/2-.5)*wide,ground=(acting?.ground??y)-size*.05,lift=A.clamp((ground-(y-size*.05))/size,0,1);
A.drawPortal(ctx,x,y,size*.7,col,t);{const half=Math.max((foot.at[1]-foot.at[0])/2*wide,size*.16);smudge(ctx,'#050814',spanX(foot.at),ground,half*1.25,size*.1,.62*(1-lift));smudge(ctx,'#050814',spanX(foot.at),ground,half*1.9,size*.17,.34*(1-lift))}
ctx.save();ctx.translate(x+hit*size*.07*Math.sin(t*80),y-size*(.05+.035*bounce));ctx.scale(facing(c,right)?-1:1,1);if(body)pose=0;ctx.rotate(.04*bounce+.25*pose-(body?0:.15*hit));ctx.scale(scale*(1-.03*bounce+.12*pose),scale*(1+.04*bounce-(body?0:.1*hit)));ctx.shadowBlur=14;ctx.shadowColor=col;const [mood,q]=body?Motion.mood(c,acting?.t??null,acting?.role,animation):[],show=()=>body?body.draw(ctx,-cut.width/2,-cut.height,cut.width,cut.height,t,mood,q):ctx.drawImage(cut,-cut.width/2,-cut.height);
show();
if(acting?.flash>.05){ctx.shadowBlur=0;ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=Math.min(1,1.4*acting.flash);show()}
ctx.restore();
if(foot.flat){const half=(foot.flat[1]-foot.flat[0])/2*wide,cx=spanX(foot.flat),by=y-size*.06,n=5;for(let i=0;i<n;i++){const k=(i/(n-1)-.5)*2;smudge(ctx,i%2?'#ffffff':col,cx+half*k*.85+size*.02*Math.sin(t*1.1+i*2),by+size*.012*Math.sin(t*1.6+i),half*.42+size*.05,size*.055,i%2?.5:.7)}}
return}
ctx.save();if(mode==='portrait'&&img&&sprites.includes(img)&&facing(c,right)){ctx.translate(2*x,0);ctx.scale(-1,1)}
if(mode==='portrait'&&sprites.includes(img)&&img?.naturalWidth){
let q=animation?(performance.now()-animation.start)/animation.duration:0,hit=animation?.def===c&&animation.damage&&q>.56?Math.exp(-(q-.56)*12):0;
A.drawPortal(ctx,x,y,size*.71,A.palette[c.type]||'#81ffff',t);
puppet(ctx,img,img===sprites[1],x,y,size,t,pose,hit,c.damage>=c.hp*.7,cinema?.kind==='victory')
}else A.hologram(ctx,c,img,x,y,size,t,mode,pose);ctx.restore()}
document.addEventListener('click',event=>{let i=event.target.closest('[data-flip]')?.dataset.flip;if(i==null)return;let c=state.players[i].active;if(!c)return;c.facing=-(c.facing||1);persist();tell(c.name+' 已調整面向')});
function portrait(c,warm=false){if(!warm&&mode==='portrait'&&c&&!c.binderKey){const im=null;if(im?.naturalWidth)return im}if(!c?.photo||!/^data:image\/jpeg;base64,/.test(c.photo))return null;const key=c.photo;if(images.has(key))return images.get(key);const im=new Image();images.set(key,null);im.onload=()=>{if(images.has(key))images.set(key,im)};im.onerror=()=>images.delete(key);im.src=c.photo;return null}
const bars=new Map();
function label(card,pos,W,H){
 if(!card)return;
 const real=Math.max(0,card.hp-card.damage),was=bars.get(identity(card))??real,hp=Math.abs(was-real)<1?real:was+(real-was)*.09,k=A.clamp(H/800,1,3),w=Math.min(W*.3,Math.max(148,pos.size*1.2),320*k),x=A.clamp(pos.x,w/2+3,W-w/2-3),own=window.DuelMine?.()===card,y=Math.max(3,(window.PlateTop?.(pos.x>W/2)||0)*H,pos.y-pos.size*1.36-53*k-(window.Entrance&&state.family?Entrance.coin(k,w,H)+5*k:window.Entrance?37*k:0));
 ctx.save();ctx.fillStyle='rgba(5,19,36,.92)';ctx.strokeStyle=A.palette[card.type]||'#9ed3ec';ctx.beginPath();ctx.roundRect(x-w/2,y,w,49*k,10);ctx.fill();ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold '+17*k+'px "PingFang TC",sans-serif';ctx.fillText(card.name,x,y+13*k,w-14);
 ctx.font='bold '+14*k+'px sans-serif';ctx.fillStyle='#dcf4ff';ctx.fillText('HP  '+Math.round(hp)+' / '+card.hp+(card.status?.length?'　'+card.status.join('・'):''),x,y+30*k,w-12);
 if(own){const r=15*k,bx=x-w/2+r+2*k,by=y+49*k+r*.75;ctx.fillStyle='#ffd65e';ctx.strokeStyle='#5b2c00';ctx.beginPath();ctx.arc(bx,by,r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#3a1c00';ctx.font='900 '+18*k+'px "PingFang TC",sans-serif';ctx.fillText('你',bx,by+k)}
 bars.set(identity(card),hp);ctx.fillStyle='#34506a';ctx.fillRect(x-w*.44,y+40*k,w*.88,5*k);ctx.fillStyle=hp<=card.hp*.3?'#ff6060':'#55e8b7';ctx.fillRect(x-w*.44,y+40*k,w*.88*A.clamp(hp/card.hp,0,1),5*k);if(window.Entrance&&state.family)Entrance.energy(ctx,identity(card),card.energy?.length||0,x,y+53*k,k,w,W,H);ctx.restore()
}
function outline(pos,color){if(!pos.anchored||!pos.box)return;const r=pos.box;ctx.save();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.strokeRect(r.x,r.y,r.w,r.h);ctx.restore()}
function grid(W,H,t){const horizon=H*.40;ctx.save();ctx.strokeStyle='rgba(86,176,210,.13)';ctx.lineWidth=1;for(let i=-8;i<=8;i++){ctx.beginPath();ctx.moveTo(W/2+i*W*.024,horizon);ctx.lineTo(W/2+i*W*.19,H);ctx.stroke()}for(let i=0;i<11;i++){let p=(i/11)**2,y=horizon+(H-horizon)*p;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.restore();ctx.textAlign='center';ctx.font='bold 12px "PingFang TC", "Noto Sans CJK TC", sans-serif';ctx.fillStyle='rgba(190,233,248,.32)';ctx.fillText('實境戰鬥場',W*.5,H*.92)}
function setStatus(){const count=anchors.filter((a,i)=>tracked(i)).length;const text=source?(count===2?'雙卡已定位':count===1?'定位 1 / 2':'尚未定位'):'等待桌面視圖';if(text===lastStatus)return;lastStatus=text;$('trackingState').textContent=text;$('arenaBadge').textContent=source?(source.startsWith('desk')?'Desk View 相機':'相機')+' · '+text:'戰鬥預覽';if(anchors.some(a=>a&&a.miss>=2))tell('卡片追蹤暫停，請移開遮擋或重新定位。')}
const LEVELS=[1,.75,.5];let level=0,fixedDetail=0,seen=0,late=0,lastDraw=0,quiet=0,wait=60000,raisedAt=-1e9;
function pace(now){
 const d=now-lastDraw;lastDraw=now;if(d<=0||d>400||fixedDetail)return;seen++;if(d>25)late++;if(seen<150||animation||cinema)return;
 const share=late/seen;seen=late=0;
 if(share>.06){quiet=now;if(level<LEVELS.length-1){level++;if(now-raisedAt<20000)wait=Math.min(wait*2,960000)}}
 else if(level&&now-quiet>wait){level--;quiet=raisedAt=now}
}
const detail=(W,dpr)=>fixedDetail||Math.min(1,Math.max(LEVELS[level],1600/(W*dpr)));
function render(now){if(!ready)return;pace(now);requestAnimationFrame(render);const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;const full=Math.min(2,window.devicePixelRatio||1),dpr=full*detail(W,full);if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);const t=now/1000;updateTracking(now);setStatus();if(ending())return endingDraw(now,W,H,dpr);const scenic=Fields.world(source,selection||!!autoTimer,!!animation);if(staging()&&source&&!selection&&!animation&&!cinema){$('arenaBadge').textContent=source.startsWith('desk')?'Desk View 俯視相機':'一般相機';$('arenaNotice').textContent=window.SetupUI?.cameraReady()?(window.SetupUI?.groupMode()?'四張卡並排對準綠框，一次拍照':'卡片對準綠框，按拍照'):'請確認實體桌面俯視畫面';return}$('arenaBadge').textContent=scenic?Fields.name:($('trackingState').textContent);
 let cards=state.players.map(p=>p.active),p=[position(0,W,H,scenic),position(1,W,H,scenic)];let a=animation,q=0,from=-1,to=-1;if(a){if(now<a.hold)a.start=now;q=(now-a.start)/a.duration;if(q>=.56&&!a.landed){a.landed=true;Fields.hit(A.palette[a.kind],p[1-a.side].x/W,p[1-a.side].y/H,a.damage);a.impact?.()}if(q>=1){animation=null;a.finish?.();if(pendingFinale){pendingFinale=false;startCinema('victory')}if(a.demo)tell('試播完畢，不影響對戰紀錄。');else tell('戰鬥結算完成，請依裁判指示繼續。');a=null}else{from=a.side;to=1-from;cards[from]=a.a;cards[to]=a.def;p=(scenic||a.virtual)?[position(0,W,H,true),position(1,W,H,true)]:a.pos.map(z=>({...z,x:z.rx*W,y:z.ry*H,size:z.rs*Math.min(W,H)}));if(a.bench){p[to].anchored=false}}}
 const still=p.map(z=>({...z})),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(a&&!calm)Strike.pose(a,p,from,to);
 ctx.save();
let cam={zoom:1,x:0,y:0};if(a&&!calm){cam=Strike.camera(a,still,from,to,W,H);ctx.translate(cam.x,cam.y);ctx.scale(cam.zoom,cam.zoom)}
if(scenic)Fields.paint(ctx,W,H,t);else if(!source)grid(W,H,t);
 const ap=a&&{x:still[from].x,y:still[from].y-still[from].size*.6},bp=a&&{x:still[to].x,y:still[to].y-still[to].size*.58},reach=Math.min(W,H)*.28,blast=a&&!selection&&Strike.draw(ctx,a,ap,bp,reach,W,H);
 for(let i=0;i<2;i++){let c=cards[i];if(!c)continue;let pos=p[i];outline(pos,A.palette[c.type]||'#b8d7e8');if(selection)continue;if(a){ctx.save();if(pos.fade!==undefined)ctx.globalAlpha=pos.fade;if(pos.tilt){const cy=pos.y-pos.size*.12;ctx.translate(pos.x,cy);ctx.rotate(pos.tilt);ctx.translate(-pos.x,-cy)}acting={ground:still[i].y,role:i===from?'from':'to',t:Strike.seconds(a),flash:pos.flash||0}}const come=!a&&window.Entrance?.at(i,identity(c));if(come){const photo=portrait(c),cut=mode==='portrait'&&window.cut18?.(c,photo);Entrance.draw(ctx,come,c,photo,cut,pos,i===0,W,(x,y,size,alpha,flash)=>{ctx.save();ctx.globalAlpha=alpha;acting={ground:y,role:null,t:null,flash};duelSprite(ctx,c,photo,x,y,size,t,mode,0,p[i].x<p[1-i].x);acting=null;ctx.restore()});if(come.q>.85)label(c,pos,W,H)}else if(!a&&summons.has(identity(c))){let elapsed=(now-summons.get(identity(c)))/1250;if(elapsed<1){let z=A.ease(elapsed),sz=pos.size*(.16+.84*z);A.drawPortal(ctx,pos.x,pos.y,pos.size*(.66+.16*Math.sin(elapsed*Math.PI)),A.palette[c.type]||'#a9eaff',t,1);ctx.save();ctx.globalAlpha=.24+.76*z;duelSprite(ctx,c,portrait(c),pos.x,pos.y+pos.size*.12*(1-z),sz,t,mode,0,p[i].x<p[1-i].x);ctx.restore();if(elapsed>.65)label(c,pos,W,H)}else{summons.delete(identity(c));duelSprite(ctx,c,portrait(c),pos.x,pos.y,pos.size,t,mode,0,p[i].x<p[1-i].x);label(c,pos,W,H)}}else{duelSprite(ctx,c,portrait(c),pos.x,pos.y,pos.size,t,mode,a&&i===from?Math.sin(q*Math.PI)*.8:0,still[i].x<still[1-i].x);if(!a)label(c,pos,W,H)}if(a)ctx.restore();acting=null}
 if(blast)blast.top();else if(a&&!selection)typeStrike(ctx,ap,bp,q,a.kind,a.family,a.seed,reach);
 ctx.restore();
 if(a&&!selection){for(let i=0;i<2;i++)if(cards[i])label(cards[i],still[i],W,H);Strike.words(ctx,a,W,H,{x:bp.x*cam.zoom+cam.x,y:bp.y*cam.zoom+cam.y})}
 document.querySelector(".camera").classList.toggle("busy",!!(animation||cinema)); if(selection){const rv=rectOfVideo();ctx.fillStyle='rgba(3,12,20,.26)';ctx.fillRect(rv.x,rv.y,rv.w,rv.h);if(drag){let r=rectFromPoints(drag.a,drag.b),x=rv.x+r.x*rv.w,y=rv.y+r.y*rv.h,w=r.w*rv.w,h=r.h*rv.h;ctx.clearRect(x,y,w,h);ctx.strokeStyle='#72ffce';ctx.lineWidth=3;ctx.setLineDash([7,5]);ctx.strokeRect(x,y,w,h);ctx.setLineDash([]);ctx.fillStyle='rgba(114,255,206,.14)';ctx.fillRect(x,y,w,h)}}cinemaDraw(now,W,H)}
function startCinema(kind,demo=false){Strike.warm();if(kind==='opening'&&!demo)Fields.random();cinema={kind,demo,start:performance.now(),duration:kind==='opening'?(window.Entrance&&!demo?2700:4800):6500,players:state.players.map(p=>({name:p.name,prizes:p.prizes,turns:p.turns,active:p.active})),winner:state.winner||(demo?state.players[0].name:null)};const teams=kind==='victory'&&!demo&&window.Teams?.();if(teams&&window.Finale){const w=Math.max(0,state.players.findIndex(p=>p.name===state.winner));cinema.duration=Finale.start(teams,w,fielded[w])}$('skipCinema').hidden=false;if(kind==='opening'&&!window.Entrance)window.Sfx?.play('summon',1.6);tell(kind==='opening'?'雙方訓練家登場！':'冠軍誕生！')}
function cinemaDraw(now,W,H){if(!cinema){$('skipCinema').hidden=true;return}const z=cinema,p=(now-z.start)/z.duration;if(p>=1){cinema=null;$('skipCinema').hidden=true;tell(z.demo?'演出預覽結束，不影響本場紀錄。':z.kind==='opening'?'對戰開始，請依裁判指示行動！':'勝利！感謝兩位訓練家。');return}const t=now/1000,open=z.kind==='opening';ctx.save();let fade=Math.min(1,p*9,(1-p)*8);ctx.globalAlpha=fade;const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,open?'#102a4b':'#1c2237');g.addColorStop(.5,'#071224');g.addColorStop(1,open?'#351a44':'#503619');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
if(Fields.world(source,false,true)){ctx.save();ctx.globalAlpha=fade*.65;Fields.paint(ctx,W,H,t);ctx.restore()}const cx=W/2,cy=H*.52;for(let i=0;i<72;i++){let a=i*Math.PI*2/72+(open?.4:-.08),rad=Math.min(W,H)*(.1+(i%10)*.018),out=Math.max(W,H)*.85,pulse=.10+.19*Math.abs(Math.sin(p*9+i*3));ctx.strokeStyle=open?'rgba(132,222,255,'+pulse+')':'rgba(255,216,122,'+pulse+')';ctx.lineWidth=i%7===0?3:1;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad);ctx.lineTo(cx+Math.cos(a)*out,cy+Math.sin(a)*out);ctx.stroke()}
if(open){let slide=A.ease(Math.min(p*4,1)),size=Math.min(H*.31,W*.19);for(let i=0;i<2;i++){let pl=z.players[i],x=W*(i===0?.23:.77)+(i===0?-1:1)*(1-slide)*W*.3,y=H*.73,card=pl.active||{name:'訓練家',type:i?'水':'雷',hp:100,damage:0};const face=window.Entrance&&portrait(card);if(face){const fh=size*1.25,fw=fh*face.width/face.height;ctx.drawImage(face,x-fw/2,y-size*.1-fh,fw,fh)}else duelSprite(ctx,card,portrait(card),x,y,size,t,mode,0,i===0);const plate=ctx.createLinearGradient(x-W*.19,0,x+W*.19,0);plate.addColorStop(0,'rgba(9,15,27,.88)');plate.addColorStop(.5,i?'#61396c':'#225576');plate.addColorStop(1,'rgba(9,15,27,.88)');ctx.fillStyle=plate;ctx.beginPath();ctx.moveTo(x-W*.19,H*.78);ctx.lineTo(x+W*.16,H*.78);ctx.lineTo(x+W*.19,H*.87);ctx.lineTo(x-W*.16,H*.87);ctx.closePath();ctx.fill();ctx.fillStyle='#f8fbff';ctx.textAlign='center';ctx.font='bold '+Math.min(33,W*.045)+'px "PingFang TC", "Noto Sans CJK TC", sans-serif';ctx.fillText(pl.name,x,H*.845,W*.33);ctx.fillStyle='#bde4f7';ctx.font='bold '+Math.min(18,W*.025)+'px "PingFang TC", "Noto Sans CJK TC", sans-serif';ctx.fillText(card.name,x,H*.91,W*.33)}
ctx.save();let scale=.6+.4*A.ease(Math.min(p*3,1));ctx.translate(cx,H*.42);ctx.scale(scale,scale);ctx.fillStyle='#fff6d2';ctx.strokeStyle='#172338';ctx.lineWidth=11;ctx.textAlign='center';ctx.font='bold '+Math.min(115,W*.14)+'px "PingFang TC", "Noto Sans CJK TC", sans-serif';ctx.strokeText('VS',0,0);ctx.fillText('VS',0,0);ctx.restore();
if(p>.5){ctx.textAlign='center';ctx.font='bold '+Math.min(W*.10,H*.13)+'px "PingFang TC", "Noto Sans CJK TC", sans-serif';ctx.strokeStyle='#071222';ctx.lineWidth=9;ctx.strokeText('對戰開始！',cx,H*.20);ctx.fillStyle='#ffffff';ctx.fillText('對戰開始！',cx,H*.20)}
else {ctx.textAlign='center';ctx.font='bold '+Math.min(W*.06,H*.095)+'px "PingFang TC", "Noto Sans CJK TC", sans-serif';ctx.fillStyle='#e5f7ff';ctx.fillText('訓練家登場',cx,H*.18)}const place=window.FieldNote?.();if(place){const f=Math.min(W*.034,H*.052);ctx.textAlign='center';ctx.font='bold '+f+'px "PingFang TC", "Noto Sans CJK TC", sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#071222';ctx.fillStyle='#ffe99a';place.forEach((x,i)=>{const y=H*.42+Math.min(115,W*.14)*.3+f*(1.1+i*1.25);ctx.strokeText(x,cx,y,W*.36);ctx.fillText(x,cx,y,W*.36)})}
}else{let win=z.players.find(pl=>pl.name===z.winner)||z.players[0],card=win.active||{name:'冠軍元素',type:'雷',hp:100,damage:0};for(let i=0;i<64;i++){let x=(Math.sin(i*73.123)*.5+.5)*W,y=((p*(.6+i%8*.07)+i*.173)%1)*H,angle=i*1.9+p*8;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=['#fff1b4','#e3b64a','#75f4e1','#d5baff'][i%4];ctx.fillRect(-3,-6,6,12);ctx.restore()}let size=Math.min(H*.28,W*.24),y=H*.66;if(mode==='portrait'&&card.binderKey&&cut18(card,portrait(card))){acting={role:'win',t:null,flash:0};duelSprite(ctx,card,portrait(card),cx,y,size,t,mode,0,true);acting=null}else A.hologram(ctx,card,portrait(card),cx,y,size,t,mode);ctx.textAlign='center';ctx.fillStyle='#fff2ae';ctx.font='bold '+Math.min(W*.085,H*.13)+'px "PingFang TC", "Noto Sans CJK TC", sans-serif';ctx.strokeStyle='#1b1927';ctx.lineWidth=8;ctx.strokeText('冠軍誕生！',cx,H*.20);ctx.fillText('冠軍誕生！',cx,H*.20);ctx.fillStyle='#ffffff';ctx.font='bold '+Math.min(W*.064,H*.092)+'px "PingFang TC", "Noto Sans CJK TC", sans-serif';ctx.fillText(win.name,cx,H*.79,W*.88);ctx.fillStyle='#ffe9b0';ctx.font='bold '+Math.min(23,W*.032)+'px "PingFang TC", "Noto Sans CJK TC", sans-serif';ctx.fillText((state.family?'擊倒 '+(6-win.prizes)+' 隻':'已獲得 '+(6-win.prizes)+' 張獎賞卡')+'　·　完成 '+win.turns+' 回合',cx,H*.88,W*.9)}
ctx.fillStyle='#050a14';ctx.fillRect(0,0,W,H*.055);ctx.fillRect(0,H*.945,W,H*.055);ctx.restore()}
$('skipCinema').onclick=()=>{cinema=null;window.Entrance?.clear();$('skipCinema').hidden=true;if(state.winner)dispatchEvent(new Event('finale'));tell(state.winner?'對戰已結束。':'請依裁判指示繼續。')};
function replayFinale(){if(state.winner){animation=null;startCinema('victory')}}
function attack(data){if(!ready)return false;let W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return false;const virtual=data.demo||data.bench||!(tracked(0)&&tracked(1)),p=[position(0,W,H,virtual),position(1,W,H,virtual)];const e=data.preset;animation={...data,virtual,kind:e[1],family:A.effectFamily(e[0],e[1],e[2]),start:performance.now(),duration:data.knockout?4900:data.damage===0?2400:e[2]==="slash"?3000:3900,pos:p.map(z=>({rx:z.x/W,ry:z.y/H,rs:z.size/Math.min(W,H),anchored:z.anchored}))};animation.hold=animation.start+Math.max(0,(data.lead||0)*1000-animation.duration*.56);tell((virtual?'螢幕戰鬥':'桌面 AR 戰鬥')+' · '+data.a.name+' 發動 '+data.move.name);return true}
function sound(){window.Sfx?.attack(animation)}
function preview(){if(animation||cinema)return;let set=window.refereeEffects(),presets=[0,18,9,14,36,41,54,57,62,67,68];let k=$('previewMove').value===''?Math.floor(Math.random()*set.length):+$('previewMove').value,e=set[k],a={name:'閃耀元素',hp:100,damage:0,type:e[1]},def={name:'守護元素',hp:100,damage:30,type:'鋼'};if(attack({a,def,move:{name:e[0]},damage:30,preset:e,seed:k+1,side:0,demo:true})){sound(e[1],k);window.refereeSay('精彩對決！'+a.name+' 發動 '+e[0]+'！強力命中！',false)}}
$('anchor0').onclick=()=>select('anchor',0);$('anchor1').onclick=()=>select('anchor',1);$('previewMove').innerHTML='<option value="">隨機招式</option>'+window.refereeEffects().map((e,i)=>'<option value="'+i+'">'+e[1]+' · '+e[0]+'</option>').join('');$('preview').onclick=preview;$('previewIntro').onclick=()=>{if(!animation&&!cinema)startCinema('opening',true)};$('previewWin').onclick=()=>{if(!animation&&!cinema)startCinema('victory',true)};$('avatarMode').onchange=()=>{mode=$('avatarMode').value};
$('fullScreen').onclick=()=>{const el=document.querySelector('.camera');el.classList.add('stageLive');if(el.requestFullscreen)el.requestFullscreen().catch(()=>{})};
const leave=()=>{document.querySelector('.camera').classList.remove('stageLive','fullFallback');if(document.fullscreenElement)document.exitFullscreen()};
$('stageExit').onclick=leave;$('toStage').onclick=()=>{document.querySelector('.camera').classList.add('stageLive');scrollTo(0,0)};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))leave()});
document.addEventListener('click',e=>{if((animation||cinema)&&e.target.closest('button')&&!e.target.closest('#stageExit,#toStage,#stageVoice,#stageMusic,#stageSound,#soundPanel button,#musicSwitch,#voice,#skipCinema')){e.preventDefault();e.stopImmediatePropagation()}},true);
window.battleHUD(state);
window.CardArena={pace,detail:n=>{if(n!==undefined)fixedDetail=n;return detail(canvas.clientWidth,Math.min(2,window.devicePixelRatio||1))},cutout:c=>cut18(c,portrait(c)),cancelSelection,scene:()=>cinema?.kind,sceneTime:()=>cinema?performance.now()-cinema.start:0,sync,select,registered,cancelPending:()=>{pending=null},sourceChanged,attack,sound,replayFinale,isBusy:()=>!!animation||!!cinema||!!window.Entrance?.busy()};if(state.setup>=6)document.querySelector('.camera').classList.add('stageLive');sync(state);requestAnimationFrame(render);
})();
