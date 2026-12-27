function drawBossIntro(entry,t){
  var time=entry.t,beats=BOSS_ENTRY,boss=entry.sprite,middle=W/2;
  var width=Math.min(W*.56,H*.94,520);
  var lock=bossBeat(time/.32),fade=1-bossBeat((time-beats.roar)/.6);
  bossPosition(boss);
  cx.save();
  cx.fillStyle="rgba(13,8,31,"+(.63*lock*fade)+")";cx.fillRect(0,0,W,H);
  // Arena wards close toward the play area while the camera stays anchored.
  cx.globalAlpha=fade;
  cx.strokeStyle="#ffba77";cx.lineWidth=3;
  var ward=width*(entry.reduced?.58:.78-.20*lock);
  [-1,1].forEach(function(side){
    var x=middle+side*ward;
    cx.beginPath();cx.moveTo(x,H*.26);cx.lineTo(x,H*.66);
    cx.lineTo(x-side*width*.09,H*.76);cx.stroke();
  });
  var ground=boss.y+boss.r*1.45;
  var glow=cx.createRadialGradient(middle,boss.y,0,middle,boss.y,boss.r*2.8);
  glow.addColorStop(0,"rgba(255,122,72,"+(.33*lock)+")");
  glow.addColorStop(1,"rgba(255,122,72,0)");
  cx.fillStyle=glow;cx.fillRect(middle-boss.r*2.8,0,boss.r*5.6,H);
  if(!entry.reduced){
    for(var i=0;i<18;i++){
      var lift=(time*.75+i*.173)%1;
      cx.globalAlpha=fade*lock*(1-lift)*.62;
      cx.fillStyle=i%2?"#ffb685":"#ffe4af";
      cx.fillRect(middle+Math.sin(i*2.4)*width*.46,ground-lift*H*.34,2+i%3,2+i%3);
    }
  }
  if(time>=beats.reveal){
    var rise=bossBeat((time-beats.reveal)/(beats.impact-beats.reveal));
    var impact=bossBeat((time-beats.impact)/.35);
    var roaring=time>=beats.roar;
    var roar=bossBeat((time-beats.roar)/.42);
    cx.globalAlpha=entry.reduced?1:bossBeat(rise*1.8);
    cx.translate(boss.x,boss.y);
    var scale=entry.reduced?1:1+.20*Math.sin(rise*Math.PI*.5)*(1-roar);
    var jolt=entry.reduced||time<beats.impact?0:Math.sin(impact*21)*(1-impact)*boss.r*.07;
    cx.translate(jolt,entry.reduced?0:boss.r*.66*(1-rise)*(1-rise));
    cx.scale(scale,scale);cx.translate(-boss.x,-boss.y);
    if(!entry.reduced)cx.filter="brightness("+(.26+.74*rise)+")";
    boss.st=roaring?"atk":"idle";
    boss.stT=entry.reduced?0:.55*(1-roar);
    drawCrystalMarks(boss,entry.reduced?0:t);
    oni(boss,entry.reduced?0:t);
  }
  cx.restore();
  if(time>=beats.impact&&!entry.reduced&&time<beats.impact+.45){
    var shock=(time-beats.impact)/.45;
    cx.save();cx.globalAlpha=(1-shock)*.7;cx.strokeStyle="#ffce94";cx.lineWidth=3;
    cx.beginPath();cx.ellipse(middle,ground,width*(.10+shock*.42),6+shock*12,0,0,2*Math.PI);cx.stroke();cx.restore();
  }
  var title=time>=beats.title;
  var size=Math.max(15,Math.min(36,width*.063));
  var labelY=title?Math.min(H*.64,ground+size*.5):H*.7;
  cx.save();
  cx.textAlign="center";cx.textBaseline="middle";
  cx.fillStyle="#fff0d1";cx.strokeStyle="#1b0b23";cx.lineWidth=5;cx.lineJoin="round";
  cx.font="900 "+size+"px system-ui";
  var label=title?(S.bt.solo?"雷雲魔王 · Thunder King":boss.crystalBoss?CRYSTAL_BOSS[boss.crystalBoss-1]:"角焰魔王 · Hornflame King"):(entry.form===2?"進化中 · Evolving":"結界封鎖 · Arena sealed");
  cx.strokeText(label,middle,labelY,width);cx.fillText(label,middle,labelY,width);
  if(time>=beats.bar)drawBossBar(bossBeat((time-beats.bar)/.72),labelY+size*.7,width);
  cx.restore();
}
// Cosmetic effects use the battle clock. Casts and damage still use their original timing.
function spellEffect(kind,x,y,duration,extra){
  var B=S.bt;
  if(!B.visuals)B.visuals=[];
  B.visuals.push(Object.assign({kind:kind,x:x,y:y,end:B.t+duration,duration:duration},extra));
}
function effectEllipse(x,y,rx,ry){
  cx.beginPath();cx.ellipse(x,y,rx,ry,0,0,Math.PI*2);cx.stroke();
}
function spellArc(x,y,r,progress,color){
  var start=-Math.PI/2;
  cx.save();cx.lineCap="round";cx.lineWidth=10;
  cx.strokeStyle="rgba(13,25,34,.72)";effectEllipse(x,y,r,r);
  cx.strokeStyle=color;cx.lineWidth=7;cx.beginPath();
  cx.arc(x,y,r,start,start+Math.PI*2*Math.min(1,progress));cx.stroke();
  cx.restore();
}
function electricLine(x,y,tx,ty,seed){
  var dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy)||1;
  cx.beginPath();cx.moveTo(x,y);
  for(var i=1;i<8;i++){
    var offset=Math.sin(i*12.3+seed)*Math.min(24,len*.14);
    cx.lineTo(x+dx*i/8-dy/len*offset,y+dy*i/8+dx/len*offset);
  }
  cx.lineTo(tx,ty);cx.stroke();
}
function drawSpellEffects(B,ground){
  if(!B.visuals)return;
  var size=Math.min(W,H);
  B.visuals.forEach(function(v){
    var onGround=v.kind==="seal"||v.kind==="quake"||v.kind==="embers";
    if(ground!==onGround)return;
    var p=Math.max(0,Math.min(1,1-(v.end-B.t)/v.duration));
    var fade=1-p, x=v.x,y=v.y,r;
    cx.save();cx.globalAlpha=Math.min(1,fade*2.5);cx.lineCap="round";cx.lineJoin="round";
    if(v.kind==="seal"){
      r=size*(.05+.065*Math.min(1,p*6));
      cx.strokeStyle="#ffce76";cx.lineWidth=4;effectEllipse(x,y,r,r*.31);effectEllipse(x,y,r*.77,r*.22);
      for(var i=0;i<8;i++){
        var a=i*Math.PI/4+p*.8;
        cx.beginPath();cx.moveTo(x+Math.cos(a)*r*.84,y+Math.sin(a)*r*.25);
        cx.lineTo(x+Math.cos(a)*r*1.02,y+Math.sin(a)*r*.31);cx.stroke();
      }
    }else if(v.kind==="quake"){
      var spread=Math.min(1,p*3),len=Math.hypot(v.tx-x,v.ty-y);
      if(len>1){
        cx.translate(x,y);cx.rotate(Math.atan2(v.ty-y,v.tx-x));
        cx.beginPath();cx.moveTo(0,0);
        for(var j=1;j<=12;j++)cx.lineTo(len*spread*j/12,j===12?0:Math.sin(j*16)*size*.025);
        cx.strokeStyle="#23131c";cx.lineWidth=12;cx.stroke();
        cx.strokeStyle="#ffbd7b";cx.lineWidth=4;cx.stroke();
      }
    }else if(v.kind==="embers"){
      r=size*(.035+.24*p);
      cx.strokeStyle="#ffa55a";cx.lineWidth=7*fade+1;
      effectEllipse(x,y,r,r*.36);
      cx.strokeStyle="#ffdf9b";cx.lineWidth=3;effectEllipse(x,y,r*.76,r*.26);
      cx.fillStyle="#ffc274";
      for(var j=0;j<12;j++){
        var a=j*2.4;
        cx.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r*.4-size*.14*Math.sin(p*Math.PI),3,3);
      }
    }else if(v.kind==="claw"){
      cx.strokeStyle="#e1c2ff";cx.lineWidth=7;
      var r=v.radius*(.65+.65*p);
      [-1,1].forEach(function(side){cx.beginPath();cx.arc(x+side*r*.28,y,r,side===1?-.82:Math.PI-.82,side===1?.82:Math.PI+.82);cx.stroke();});
    }else if(v.kind==="crystalStrike"){
      r=v.radius;var peak=1-Math.abs(p*2-1);
      cx.strokeStyle=v.dragon?"#f4c2ff":"#b1f5ff";cx.fillStyle=v.dragon?"#df9dff":"#90deff";
      cx.lineWidth=5*fade+1;effectEllipse(x,y,r*(.4+p*.9),r*(.15+p*.24));
      for(var j=0;j<7;j++){
        var dx=(j-3)*r*.22,shard=r*(.20+peak)*(.5+(j%3)*.14);
        cx.beginPath();cx.moveTo(x+dx-r*.09,y+6);cx.lineTo(x+dx,y-shard);
        cx.lineTo(x+dx+r*.09,y+6);cx.closePath();cx.fill();
      }
    }else if(v.kind==="dragon"){
      var r=Math.min(size*.19,Math.max(39,v.radius*1.35)),lift=Math.sin(p*Math.PI);
      cx.translate(x,y-r*p*.56);
      cx.fillStyle="#f36b30";
      for(var side=-1;side<=1;side+=2){
        cx.beginPath();cx.moveTo(0,0);
        cx.quadraticCurveTo(side*r*.48,-r*(.9+lift*.33),side*r,-r*.38);
        cx.lineTo(side*r*.57,-r*.13);cx.lineTo(side*r*.48,r*.17);
        cx.lineTo(side*r*.23,-r*.12);cx.closePath();cx.fill();
      }
      cx.fillStyle="#ffc66d";cx.beginPath();
      cx.moveTo(-r*.27,r*.16);cx.lineTo(-r*.14,-r*.50);cx.lineTo(0,-r*.30);
      cx.lineTo(r*.20,-r*.52);cx.lineTo(r*.27,-r*.22);cx.lineTo(r*.50,-r*.04);
      cx.lineTo(r*.27,r*.02);cx.lineTo(r*.48,r*.12+lift*r*.15);
      cx.lineTo(r*.07,r*.27);cx.closePath();cx.fill();
      cx.fillStyle="#7c222c";cx.fillRect(r*.19,-r*.14,Math.max(3,r*.07),Math.max(3,r*.07));
    }else{
      var reviveGlow=v.kind==="revive";
      var s=v.slot;
      if(s){x=s.x||x;y=s.y||y;}
      r=Math.max(29,Math.min(size*.15,s&&s.sw?s.sw*.78:size*.08));
      var color=reviveGlow?"#ffe4a1":"#a7ffcb";
      cx.strokeStyle=color;cx.lineWidth=5;
      effectEllipse(x,y-r*.6*p,r*(.7+.75*p),r*(.44+.25*p));
      if(reviveGlow){
        cx.lineWidth=3;effectEllipse(x,y-r*1.4*p,r*(.62+.36*p),r*.42);
      }
      cx.fillStyle=color;
      for(var j=0;j<7;j++){
        var a=j*2.4+p*2;
        var sx=x+Math.cos(a)*r*(.7+p),sy=y+Math.sin(a)*r*.55-r*p;
        cx.beginPath();cx.moveTo(sx,sy-5);cx.lineTo(sx+3,sy);
        cx.lineTo(sx,sy+5);cx.lineTo(sx-3,sy);cx.closePath();cx.fill();
      }
    }
    cx.restore();
  });
}

function drawSanctumCreature(B,e,t){
  var ram=e.type==="ram",r=e.r,x=e.x,y=e.y;
  if(ram&&e.charge){
    var target=B.sl[e.charge.target],q=1-e.charge.left/e.charge.length;
    if(target&&q>.70){var leap=(q-.70)/.30;x+=(target.x-x)*leap;y+=(target.y-y)*leap;}
  }else y+=Math.sin(t*5+e.ph)*r*.17;
  cx.save();cx.translate(x,y);cx.shadowColor=e.crystal.color;cx.shadowBlur=12;
  cx.fillStyle=e.flash>0?"#fff":ram?"#ae6055":"#347bbd";
  cx.beginPath();cx.ellipse(0,0,r,r*.83,0,0,Math.PI*2);cx.fill();
  cx.shadowBlur=0;cx.fillStyle=ram?"#ffd398":"#bcf4ff";
  [-1,1].forEach(function(side){
    cx.beginPath();cx.moveTo(side*r*.44,-r*.28);cx.lineTo(side*r*1.18,-r*.93);
    cx.lineTo(side*r*.76,r*.23);cx.closePath();cx.fill();
  });
  cx.fillStyle="#ebfcff";cx.beginPath();
  cx.moveTo(0,-r*.9);cx.lineTo(r*.39,-r*.29);cx.lineTo(0,r*.25);cx.lineTo(-r*.39,-r*.29);cx.closePath();cx.fill();
  cx.fillStyle="#142344";
  [-1,1].forEach(function(side){cx.beginPath();cx.arc(side*r*.31,r*.23,r*.11,0,Math.PI*2);cx.fill();});
  cx.restore();
}
function drawBT(t){
  var B=S.bt,fs=Math.max(16,Math.min(26,Math.min(W,H)*.045)),i;
  if(B.ph==="bossintro"){drawBossIntro(B.bossEntry,t);return;}
  if(B.level===2&&(B.ph==="wave"||B.ph==="boss")){
    cx.save();cx.globalAlpha=.4;
    [-1,1].forEach(function(side){
      var x=W/2+side*Math.min(W*.28,H*.51),y=H*.76,r=Math.min(W,H)*.065;
      cx.fillStyle="#395cb5";cx.strokeStyle="#96edff";cx.lineWidth=2;
      cx.beginPath();cx.moveTo(x,y-r*1.5);cx.lineTo(x+r*.46,y-r*.45);
      cx.lineTo(x+r*.34,y+r*.45);cx.lineTo(x-r*.4,y+r*.5);cx.lineTo(x-r*.5,y-r*.45);
      cx.closePath();cx.fill();cx.stroke();
    });
    cx.restore();
  }
  drawSpellEffects(B,true);
  if(B.ph==="stand")drawStand(t);
  drawFrameMsg();
  if(B.blast&&B.blast.kind==="lane"){
    var grid=dragonLaneGeometry(),left=grid.x+grid.width*B.blast.lane;
    var progress=Math.min(1,B.blast.t/B.blast.T),floor=H*.88,top=H*.25;
    cx.save();cx.fillStyle="rgba(212,83,153,"+(.12+progress*.20)+")";
    cx.fillRect(left,top,grid.width,floor-top);
    cx.strokeStyle="#ffb4cc";cx.lineWidth=3;cx.strokeRect(left+2,top,grid.width-4,floor-top);
    cx.fillStyle="#ffd7e4";cx.fillRect(left+4,floor-8,(grid.width-8)*progress,5);
    cx.beginPath();
    for(var z=0;z<9;z++){
      var px=left+grid.width*(.16+z*.082),py=floor-H*(.05+Math.abs(Math.sin(z*2.9))*.09);
      if(z===0)cx.moveTo(px,py);else cx.lineTo(px,py);
    }
    cx.stroke();
    if(B.boss){
      var beamX=left+grid.width/2,beamY=floor-H*.04,halo=grid.width*(.04+.25*progress);
      cx.strokeStyle="rgba(240,168,255,"+(.2+.55*progress)+")";cx.lineWidth=2+8*progress;
      cx.beginPath();cx.moveTo(B.boss.x,B.boss.y);cx.quadraticCurveTo(beamX,top,beamX,beamY);cx.stroke();
      cx.strokeStyle="#ffe0ff";cx.lineWidth=3;effectEllipse(beamX,beamY,halo,halo*.25);
    }
    cx.font="900 "+Math.max(13,Math.min(24,grid.width*.13))+"px system-ui";
    cx.textAlign="center";cx.fillText("架盾 · Shield",left+grid.width/2,top+26,grid.width-12);cx.restore();
  }else if(B.blast&&B.blast.kind){
    B.blast.targets.forEach(function(i){
      var slot=B.sl[i];if(slot.ko||!isPres(slot))return;
      var color=B.blast.kind==="slam"?"#75e6ff":"#e2a4ff";
      cx.save();cx.strokeStyle=color;cx.globalAlpha=.58;cx.lineWidth=3;cx.setLineDash([10,8]);
      cx.beginPath();cx.moveTo(B.boss.x,B.boss.y);cx.lineTo(slot.x,slot.y);cx.stroke();cx.restore();
      var progress=B.blast.t/B.blast.T;
      spellArc(slot.x,slot.y,Math.max(28,Math.min(H*.14,slot.sw*.85)),progress,color);
      if(B.blast.kind==="slam"){
        var motion=bossWindup(progress),fist=Math.min(W,H)*(.037+.043*motion.lift);
        var fy=Math.max(46,slot.y-H*(BOSS_REDUCED_MOTION?.22:.23+.17*motion.hover-.23*motion.drop));
        cx.save();cx.translate(slot.x,fy);cx.shadowColor="#6ae6ff";cx.shadowBlur=22;
        cx.fillStyle="#69beee";cx.strokeStyle="#e1faff";cx.lineWidth=3;cx.lineJoin="round";
        cx.beginPath();cx.moveTo(-fist*.7,fist*.52);cx.lineTo(-fist,-fist*.30);
        cx.lineTo(-fist*.6,-fist*.78);cx.lineTo(fist*.48,-fist*.86);
        cx.lineTo(fist,-fist*.28);cx.lineTo(fist*.68,fist*.70);cx.closePath();cx.fill();cx.stroke();cx.restore();
      }
    });
  }else if(B.blast){var bk=B.blast.t/B.blast.T,bs=B.boss;cx.fillStyle="rgba(255,0,0,"+(.1+.16*Math.abs(Math.sin(B.blast.t*10)))+")";cx.fillRect(0,0,W,H);
    if(bs){cx.beginPath();cx.arc(bs.x,bs.y,bs.r*(1.1+bk*3.2),0,6.283);cx.lineWidth=8;cx.strokeStyle="rgba(255,80,80,"+(1-bk*.6)+")";cx.stroke();}}
  // player badges above the head: P1/P2 plus the pose the camera sees right now
  S.players.forEach(function(p,pi){var si=S.slotMap[pi];if(si==null||si<0||!p[0]||p[0].v<.3)return;var s=B.sl[si],sw=s.sw||80,bx=p[0].x,by=Math.max(70,p[0].y-sw*.7);
    if(B.sl.length===3&&!s.pose)return;
    var txt=B.sl.length===3?PEMO[s.pose]:(B.solo?"Milo":"P"+(si+1))+(s.pose?" "+PEMO[s.pose]:"");cx.font="800 "+fs+"px system-ui";var tw=cx.measureText(txt).width+22;
    cx.fillStyle=COLORS[si];cx.beginPath();cx.roundRect(bx-tw/2,by-fs*.8,tw,fs*1.6,fs*.8);cx.fill();cx.fillStyle="#fff";cx.textAlign="center";cx.textBaseline="middle";cx.fillText(txt,bx,by);});
  B.sl.forEach(function(s,si){if(!s.act&&S.camOK)return;if(!isPres(s))return;
    if(s.shield)sart("shield",s.x,s.y,Math.max(80,s.sw*1.9),.8,t*.25);
    if(s.shield){cx.beginPath();cx.arc(s.x,s.y,Math.max(70,s.sw*1.7),0,6.283);cx.fillStyle="rgba(32,201,151,"+(.18+Math.sin(t*6)*.06)+")";cx.shadowColor="#38d9a9";cx.shadowBlur=28;cx.fill();cx.setLineDash([14,10]);cx.lineDashOffset=-t*40;cx.lineWidth=7;cx.strokeStyle="#63e6be";cx.stroke();cx.setLineDash([]);cx.shadowBlur=0;var sr=Math.max(70,s.sw*1.7);for(var so=0;so<6;so++){var sa=t*2+so*1.047;cx.beginPath();cx.arc(s.x+Math.cos(sa)*sr,s.y+Math.sin(sa)*sr,6,0,6.283);cx.fillStyle="#c3fae8";cx.fill();}}
    if(s.fh>0&&!s.ko){cx.beginPath();cx.arc(s.hx,s.hy,34,-1.5708,-1.5708+6.283*Math.min(1,s.fh/1.5));cx.lineWidth=9;cx.strokeStyle=s.fh>=1.5?"#ffe066":"#ff922b";cx.stroke();
      cx.beginPath();cx.arc(s.hx,s.hy,12+s.fh*30,0,6.283);cx.fillStyle="rgba(255,146,43,.7)";cx.fill();}
    if(s.lh>0&&!s.ko){
      var hand=[s.wl,s.wr].filter(Boolean).sort(function(a,b){return a.y-b.y;})[0];
      var lx=hand?hand.x:s.x,ly=hand?hand.y:s.y-s.tor*.9;
      spellArc(lx,ly,33,s.lh/1.5,"#ffd872");
      cx.save();cx.strokeStyle="#fff6d1";cx.lineWidth=2;
      for(var j=0;j<3;j++){
        var a=t*7+j*Math.PI*2/3,r=9+Math.min(15,s.lh*14);
        electricLine(lx,ly,lx+Math.cos(a)*r,ly+Math.sin(a)*r,j+t*3);
      }
      cx.restore();
    }
    if(s.wh>0&&!s.ko){cx.beginPath();cx.arc(s.x,s.y,Math.max(60,s.sw*1.3),-1.5708,-1.5708+6.283*Math.min(1,s.wh/1.5));cx.lineWidth=9;cx.strokeStyle=s.wh>=1.5?"#d0ebff":"#74c0fc";cx.stroke();}
    [["ih","#74c0fc"],["mp","#ff922b"],["qh","#c08457"]].forEach(function(r){if(s[r[0]]>0&&!s.ko){cx.beginPath();cx.arc(s.x,s.y,Math.max(50,s.sw*1.1),-1.5708,-1.5708+6.283*Math.min(1,s[r[0]]/(r[0]==="hh"?HEAL_HOLD:1.5)));cx.lineWidth=9;cx.strokeStyle=r[1];cx.stroke();}});
    if(s.hh>0&&!s.ko)spellArc(s.x,s.y,Math.max(43,s.sw*.96),s.hh/HEAL_HOLD,"#a7ffcb");
    if(s.ko){cx.font=(fs*1.6)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#fff";cx.fillText("💤",s.x,s.y-s.tor*.9);}});
  B.sl.forEach(function(q,qi){
    var o=B.sl[q.reviveTarget];
    if(!(q.rh>0&&o&&o.ko))return;
    var ey=o.y-o.tor*.9,qy=q.y-q.tor*.7,progress=Math.min(1,q.rh/REVIVE_HOLD);
    cx.save();cx.lineCap="round";cx.lineWidth=5;
    cx.strokeStyle="rgba(255,216,126,"+(.35+progress*.55)+")";
    cx.beginPath();cx.moveTo(q.x,qy);
    cx.quadraticCurveTo((q.x+o.x)/2,Math.min(qy,ey)-Math.min(H*.12,60),o.x,ey);cx.stroke();
    cx.restore();
    spellArc(q.headX||q.x,q.ny||qy,Math.max(34,Math.min(65,q.sw*.7)),progress,"#ffe4a1");
  });
  if(B.tm>0&&S.camOK&&B.teamPair){var ta=B.sl[B.teamPair[0]],tb=B.sl[B.teamPair[1]];cx.beginPath();cx.arc((ta.x+tb.x)/2,(ta.y+tb.y)/2-ta.tor*.3,50,-1.5708,-1.5708+6.283*Math.min(1,B.tm/.6));cx.lineWidth=10;cx.strokeStyle="#ffd43b";cx.stroke();}
  B.hearts.forEach(function(h){var bob=Math.sin(t*4)*8;cx.save();cx.shadowColor="#ff6b9d";cx.shadowBlur=30;cx.font=(fs*2.6)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.fillText("❤️",h.x,h.y+bob);cx.restore();cx.font="800 "+(fs*.8)+"px system-ui";cx.fillStyle="#fff";cx.textAlign="center";cx.textBaseline="middle";cx.fillText("🔥 shoot!",h.x,h.y+bob+fs*1.8);});
  B.winds.forEach(function(w){var k=1-w.t/.7;for(var q=0;q<3;q++){var kk=Math.max(0,k-q*.12);if(kk<=0)continue;var rr=60+kk*Math.max(W,H)*.55,a0=t*6+q*2.1;cx.lineCap="round";cx.lineWidth=16-q*4;cx.strokeStyle="rgba("+(q?"190,235,255":"116,192,252")+","+(1-k)*.9+")";cx.beginPath();cx.arc(w.x,w.y,rr,a0,a0+2.6);cx.stroke();cx.beginPath();cx.arc(w.x,w.y,rr*.8,a0+3.1,a0+5.4);cx.stroke();}});
  B.en.forEach(function(e){
    if(e.type==="bonus"){
      cx.save();cx.fillStyle="#ffd97b";cx.textAlign="center";cx.textBaseline="middle";
      cx.font="900 "+Math.round(e.r*2)+"px system-ui";cx.fillText("★",e.x,e.y);cx.restore();return;
    }
    if(e.charge){
      var target=B.sl[e.charge.target];
      if(target&&!target.ko&&isPres(target)){
        cx.save();cx.strokeStyle="#ff9872";cx.lineWidth=4;
        cx.setLineDash([9,7]);cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(target.x,target.y);cx.stroke();
        cx.restore();
        spellArc(target.x,target.y,Math.max(26,Math.min(56,target.sw*.55)),
          1-e.charge.left/e.charge.length,"#ff9872");
      }
    }
    if(e.shoot&&e.sT>0&&e.sT<.9){spellArc(e.x,e.y,e.r*1.16,1-e.sT/.9,e.crystal?e.crystal.color:"#ffb17c");}
    if(e.link&&e.link.until>B.t&&e.link.ally.hp>0&&e.link.ally!==e&&(e.type!=="seed"||hasEnemyBarrier(B,e.link.ally))){
      cx.save();cx.strokeStyle="#91ffd2";cx.lineWidth=4;cx.beginPath();cx.moveTo(e.x,e.y);
      cx.quadraticCurveTo((e.x+e.link.ally.x)/2,Math.min(e.y,e.link.ally.y)-32,e.link.ally.x,e.link.ally.y);cx.stroke();cx.restore();
    }
    drawCrystalMarks(e,t);
    if(e.type==="ram"||e.type==="wisp")drawSanctumCreature(B,e,t);
    else oni(e,t);
    if(e.ward){
      cx.save();cx.strokeStyle="#eab2ff";cx.lineWidth=4;cx.setLineDash([9,5]);
      effectEllipse(e.x,e.y,e.r*1.48,e.r*1.75);cx.restore();
    }
    if(e.crystalBoss&&e.partHP>0){
      var px=e.x+e.r*(e.crystalBoss===1?.96:1.30),py=e.y-e.r*.43;
      var frac=e.partHP/e.partMax,cr=e.r*.22;
      cx.save();cx.lineWidth=3;cx.fillStyle="#99dffa";cx.strokeStyle="#f1dcff";
      cx.beginPath();cx.moveTo(px,py-cr);cx.lineTo(px+cr,py);cx.lineTo(px,py+cr);cx.lineTo(px-cr,py);cx.closePath();cx.fill();cx.stroke();
      if(frac<.7){cx.strokeStyle="#583d90";cx.beginPath();cx.moveTo(px-cr*.65,py);cx.lineTo(px,py-cr*.22);cx.lineTo(px+cr*.22,py+cr*.5);cx.stroke();}
      cx.fillStyle="#32234d";cx.fillRect(px-cr*1.3,py+cr+5,cr*2.6,5);
      cx.fillStyle="#f0cbff";cx.fillRect(px-cr*1.3,py+cr+5,cr*2.6*frac,5);cx.restore();
    }
    if(hasEnemyBarrier(B,e)){cx.save();cx.strokeStyle="#9cffd7";cx.lineWidth=4;effectEllipse(e.x,e.y,e.r*1.15,e.r*1.25);cx.restore();}
    if(e.boss&&B.soloGuard>0){
      cx.save();cx.strokeStyle="#a5d8ff";cx.fillStyle="rgba(45,106,190,.32)";cx.lineWidth=5;
      cx.beginPath();cx.ellipse(e.x,e.y,e.r*1.35,e.r*1.65,0,0,Math.PI*2);cx.fill();cx.stroke();
      cx.textAlign="center";cx.font="900 "+fs+"px system-ui";cx.fillStyle="#e9f7ff";
      cx.fillText("護盾 · Wait",e.x,e.y+e.r*1.8,Math.min(W*.54,300));cx.restore();
    }
    if(e.frozen>0){cx.save();cx.beginPath();cx.arc(e.x,e.y,e.r*1.2,0,6.283);cx.fillStyle="rgba(150,220,255,.4)";cx.fill();cx.lineWidth=5;cx.strokeStyle="rgba(230,248,255,.9)";cx.stroke();cx.font=Math.max(18,e.r*.7)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.fillText("❄️",e.x,e.y-e.r*1.25);cx.restore();}
    if(e.stun>0){cx.font=Math.max(18,e.r*.7)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.fillText("💫",e.x+Math.sin(t*8)*e.r*.3,e.y-e.r*1.25);}
    if(!e.boss){var mx=e.hpMax||1,bw=e.r*1.6;cx.fillStyle="rgba(0,0,0,.65)";cx.fillRect(e.x-bw/2-2,e.y-e.r*1.5-2,bw+4,10);cx.fillStyle="#51cf66";cx.fillRect(e.x-bw/2,e.y-e.r*1.5,bw*Math.max(0,e.hp)/mx,6);}});
  if(!B.solo&&B.ph!=="tut"&&B.ph!=="intro"&&B.ph!=="over"&&B.ph!=="stand"){var wt="★ "+PEMO[B.weak]+" "+SPELLS[B.weak].nm+" ×2  ("+Math.ceil(B.weakT)+")";cx.font="800 "+Math.max(13,fs*.75)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";var ww=cx.measureText(wt).width+24,wy=Math.max(150,H*.2);cx.fillStyle="rgba(0,0,0,.6)";cx.beginPath();cx.roundRect(W/2-ww/2,wy-14,ww,28,14);cx.fill();cx.strokeStyle="#ffd43b";cx.lineWidth=2;cx.stroke();cx.fillStyle="#ffd43b";cx.fillText(wt,W/2,wy);}
  if(B.cloud>0){var ca=Math.min(1,B.cloud*3),q;for(q=0;q<5;q++){var cxp=W*(q+.5)/5,g0=cx.createRadialGradient(cxp,0,8,cxp,0,W*.26);g0.addColorStop(0,"rgba(50,52,96,"+(.9*ca)+")");g0.addColorStop(1,"rgba(50,52,96,0)");cx.fillStyle=g0;cx.fillRect(0,0,W,H*.34);}
    var g1=cx.createLinearGradient(0,0,0,H*.4);g1.addColorStop(0,"rgba(255,236,150,"+(.35*ca)+")");g1.addColorStop(1,"rgba(255,236,150,0)");cx.fillStyle=g1;cx.fillRect(0,0,W,H*.4);}
  B.tor.forEach(function(o){if(o.t<0)return;var k=o.t/o.T,r=34+k*44;sart("wind",o.x,o.y+Math.sin(o.t*30)*4,r,1,Math.sin(o.t*12)*.25);});
  if(B.art)B.art.forEach(function(a){var k=1-a.t/a.T;sart(a.k,a.x,a.y+a.dy*k,a.r0+(a.r1-a.r0)*k,Math.min(1,a.t/a.T*1.6),a.k==="wind"?k*5:0);});
  B.bolts.forEach(function(b){
    cx.save();cx.globalAlpha=Math.min(1,b.t*3);cx.lineJoin="round";
    cx.strokeStyle="#a77cff";cx.lineWidth=12;electricLine(b.x,b.y,b.tx,b.ty,b.seed);
    cx.strokeStyle="#fff6d1";cx.lineWidth=4;electricLine(b.x,b.y,b.tx,b.ty,b.seed);
    cx.lineWidth=2;
    electricLine((b.x+b.tx)/2,(b.y+b.ty)/2,b.tx-32,b.ty-28,b.seed+5);
    cx.restore();
  });
  if(B.santa){var sa=B.santa;if(aok(EN.santa)){var sw=Math.min(W*.42,Math.max(200,H*.5)),sh=sw*EN.santa.naturalHeight/EN.santa.naturalWidth;cx.save();cx.translate(sa.x,sa.y);cx.scale(-1,1);cx.shadowColor="#ffd43b";cx.shadowBlur=24;cx.drawImage(EN.santa,-sw/2,-sh/2,sw,sh);cx.restore();}else{cx.save();cx.font=(fs*3.2)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.shadowColor="#ff6b6b";cx.shadowBlur=24;cx.fillText("🦌🛷",sa.x,sa.y);cx.fillText("🎅",sa.x+fs*1.4,sa.y-fs*1.1);cx.restore();}}
  B.pot.forEach(function(o){cx.save();cx.shadowColor="#51cf66";cx.shadowBlur=26;if(aok(EN.potion)){var ph=fs*2.6,pw=ph*EN.potion.naturalWidth/EN.potion.naturalHeight;cx.translate(o.x,o.y);cx.rotate(Math.sin(o.t*10)*.15);cx.drawImage(EN.potion,-pw/2,-ph/2,pw,ph);}else{cx.font=(fs*2)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.fillText("🧪",o.x,o.y);}cx.restore();});
  if(B.sat>0&&S.camOK&&B.teamPair){var s1=B.sl[B.teamPair[0]],s2=B.sl[B.teamPair[1]];cx.beginPath();cx.arc((s1.x+s2.x)/2,(s1.y+s2.y)/2-s1.tor*.9,50,-1.5708,-1.5708+6.283*Math.min(1,B.sat/1));cx.lineWidth=10;cx.strokeStyle="#ff6b6b";cx.stroke();}
  B.met.forEach(function(m){var dx=m.tx-m.x0,dy=m.ty-m.y0,dl=Math.hypot(dx,dy)||1,ux=dx/dl,uy=dy/dl,pu=.55+.3*Math.sin(t*20);
    cx.save();cx.lineWidth=4;cx.strokeStyle="rgba(255,171,90,"+pu+")";
    var floorY=Math.min(H*.90,m.ty+(m.tg?m.tg.r:30)),rr=Math.max(28,Math.min(W,H)*.11);
    effectEllipse(m.tx,floorY,rr,rr*.34);
    cx.strokeStyle="#ffe0a3";cx.beginPath();cx.ellipse(m.tx,floorY,rr*.81,rr*.27,0,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,m.t/m.T));cx.stroke();
    cx.restore();
    for(var q=1;q<=7;q++){cx.beginPath();cx.arc(m.x-ux*q*28,m.y-uy*q*28,Math.max(6,44-q*5),0,6.283);cx.fillStyle="rgba(255,"+(150-q*12)+",40,"+(.55-q*.065)+")";cx.fill();}
    sart("fire",m.x,m.y,110,1,0);cx.beginPath();cx.arc(m.x,m.y,26,0,6.283);cx.fillStyle="#fff3bf";cx.fill();});
  B.ani.forEach(function(a){
    if(a.d>0)return;
    var im=AN[a.k],h=Math.max(72,Math.min(W,H)*.26),x=a.x,y=a.y,rot=0,scale=1,fade=1;
    if(a.hit){
      var profile=AN_ATTACK[ANN[a.k]],p=Math.min(1,1-a.out/a.attackFor),m=profile.motion(p),ease=Math.min(1,p*10);
      drawAnimalAttack(a,profile,h,p);
      var impact=Math.max(0,1-p/.26),signature=Math.max(0,1-Math.abs(p-profile.soundAt)/.14);
      x+=a.fx*(m[0]*ease+.23*Math.sin(Math.PI*Math.min(1,p/.16)))*h;y+=m[1]*h*ease;rot=m[2]*ease;scale=1+(m[3]-1)*ease+.35*impact+.25*signature;
      fade=Math.min(1,(1-p)*5);
    }
    if(!aok(im)){
      // Keep the chosen animal identifiable if its cached sprite is still loading.
      cx.save();cx.font=Math.max(28,h*.65)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";
      cx.fillText(["🐯","🐺","🐼","🦅","🦊","🦁","🐲","🐻","🦉","🐬"][a.k],x,y);
      cx.restore();return;
    }
    var w=h*im.naturalWidth/im.naturalHeight;
    cx.save();cx.globalAlpha=fade;cx.translate(x,y);cx.rotate(rot);cx.scale(a.fx*scale,scale);
    if(a.hit){cx.shadowColor=profile.color;cx.shadowBlur=Math.min(28,h*.16)*(impact+signature);}
    cx.drawImage(im,-w/2,-h*.5,w,h);cx.restore();
  });
  B.orbs.forEach(function(o){if(o.kind==="prism"||o.kind==="frost"){
    cx.save();cx.translate(o.x,o.y);cx.rotate(t*5);
    cx.fillStyle=o.kind==="frost"?"#e2faff":"#abebff";cx.strokeStyle=o.kind==="frost"?"#4093ef":"#a77aff";cx.lineWidth=3;
    cx.beginPath();cx.moveTo(0,-19);cx.lineTo(11,0);cx.lineTo(0,19);cx.lineTo(-11,0);cx.closePath();cx.fill();cx.stroke();cx.restore();return;
  }if(o.bomb){cx.font=(fs*2.2)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.fillText("💣",o.x,o.y);return;}cx.beginPath();cx.arc(o.x,o.y,18,0,6.283);cx.shadowColor="#ff0000";cx.shadowBlur=22;cx.fillStyle="#e03131";cx.fill();cx.shadowBlur=0;cx.beginPath();cx.arc(o.x,o.y,8,0,6.283);cx.fillStyle="#fff";cx.fill();});
  B.fb.forEach(function(f){sart("fire",f.x,f.y,f.m>1?92:64,1,0);var fl=1+Math.sin(t*40+f.x)*.12,g=cx.createRadialGradient(f.x,f.y,4,f.x,f.y,46*fl);g.addColorStop(0,"rgba(255,243,191,1)");g.addColorStop(.35,"rgba(255,169,77,.9)");g.addColorStop(1,"rgba(255,90,0,0)");cx.fillStyle=g;cx.beginPath();cx.arc(f.x,f.y,46*fl,0,6.283);cx.fill();cx.beginPath();cx.arc(f.x,f.y,15*fl,0,6.283);cx.fillStyle="#fff8dc";cx.fill();});
  drawSpellEffects(B,false);
  if(B.challengeUntil>B.t||B.counterUntil>B.t&&B.ph==="boss"){
    var call=B.challengeUntil>B.t?"擊中三顆星 · Hit 3 stars  "+Math.ceil(B.challengeUntil-B.t)+"s":
      heroReady(B,B.hero)?(B.solo?"Milo":"P"+(B.hero+1))+" 出拳破甲 · Punch to break armor":"反擊 · Counterattack";
    cx.save();cx.font="900 "+Math.max(15,Math.min(27,Math.min(W,H)*.047))+"px system-ui";
    cx.textAlign="center";cx.textBaseline="middle";cx.lineWidth=6;cx.strokeStyle="#15112f";cx.fillStyle="#ffdd9b";
    cx.strokeText(call,W/2,H*.23,W*.64);cx.fillText(call,W/2,H*.23,W*.64);cx.restore();
  }
  if(B.boss&&B.boss.ward){
    cx.save();cx.textAlign="center";cx.font="900 "+Math.max(14,Math.min(26,W*.031))+"px system-ui";
    cx.lineWidth=6;cx.strokeStyle="#1b1130";cx.fillStyle="#f2cdfd";
    var hint=crystalWardHint(B.boss),yy=Math.max(86,H*.13);
    cx.strokeText(hint,W/2,yy,W*.75);cx.fillText(hint,W/2,yy,W*.75);cx.restore();
  }
  if(B.boss&&B.boss.hp>0)drawBossBar(B.boss.hp/B.boss.hpMax,Math.max(56,H*.09),Math.min(W*.6,420));
}
